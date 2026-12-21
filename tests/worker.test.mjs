// The Worker: migrations apply themselves, the feedback store's two keys, comments, pictures, replies and the
// markdown list, rate limits, the photo and alert checks, /ops, and the addresses. Plan: §17.4, §17.5, CLAUDE.md §1, §6.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { makeEnv } from './helpers/site.mjs';
import worker from '../worker/src/index.js';
import { linkKey, claudeKey } from '../worker/src/proto/keys.js';
import { readsGps } from '../worker/src/proto/photo.js';
import { testPush } from '../worker/src/proto/push-test.js';
import { b64u } from '../worker/src/lib/util.js';

const O = 'https://hairlove.immotus.app';
const JPEG = 'data:image/jpeg;base64,/9j/2Q==';
async function setup() {
  const env = makeEnv(), ip = { 'cf-connecting-ip': '1.2.3.4' };
  const call = (path, { method = 'GET', body, headers = {} } = {}) => worker.fetch(new Request(O + path, { method, headers: { ...ip, ...headers }, body: body && (typeof body === 'string' || body instanceof Uint8Array ? body : JSON.stringify(body)) }), env);
  await call('/api/proto/feedback'); // the first request builds the tables
  const link = { 'x-proto-key': await linkKey(env.DB) }, claude = { 'x-proto-admin': await claudeKey(env.DB) };
  const post = (path, body, headers = link) => call(path, { method: 'POST', body, headers });
  const items = async (q = '') => (await (await call(`/api/proto/feedback${q}`, { headers: link })).json()).items;
  return { env, call, post, items, link, claude };
}
const comment = (x = {}) => ({ id: 'comment-1', kind: 'comment', version: '0.1', screen: 'menu', hat: 'stylist', target: 'menu.s1', label: 'Knotless Braids', x: 20, y: 50, text: 'My price is higher', author: 'Tiff', ...x });

test('feedback needs the key from the link; neither key opens the other’s door', async () => {
  const { call, post, link, claude } = await setup();
  assert.equal((await call('/api/proto/feedback')).status, 401);
  assert.equal((await post('/api/proto/feedback', comment(), {})).status, 401);
  assert.equal((await call('/api/proto/feedback', { headers: { 'x-proto-key': claude['x-proto-admin'] } })).status, 401);
  assert.equal((await call('/api/proto/feedback?format=md', { headers: link })).status, 401);
  assert.equal((await post('/api/proto/feedback/comment-1', { status: 'fixed' })).status, 401);
});

test('a comment with a picture: saved once, listed, shown only with the key', async () => {
  const { call, post, items, link } = await setup();
  assert.equal((await post('/api/proto/feedback', comment({ photo: JPEG }))).status, 200);
  assert.equal((await post('/api/proto/feedback', comment({ text: 'again' }))).status, 200);
  const L = await items();
  assert.equal(L.length, 1);
  assert.deepEqual([L[0].text, L[0].photo, L[0].status, L[0].x], ['My price is higher', true, 'open', 20]);
  assert.equal((await call('/api/proto/photo/comment-1')).status, 401);
  const pic = await call('/api/proto/photo/comment-1', { headers: link });
  assert.equal(pic.headers.get('content-type'), 'image/jpeg');
  assert.equal((await pic.arrayBuffer()).byteLength, 4);
  assert.equal((await post('/api/proto/feedback', comment({ id: 'comment-2', photo: 'data:text/html;base64,PHA+' }))).status, 400);
  assert.equal((await post('/api/proto/feedback', comment({ id: 'comment-3', text: ' ' }))).status, 400);
  assert.equal((await post('/api/proto/feedback', 'x'.repeat(1600000))).status, 400);
});

test('answers replace the one before; an answer can’t overwrite a comment', async () => {
  const { post, items } = await setup();
  await post('/api/proto/feedback', comment());
  const a = { id: 'answer.q5.phone1', kind: 'answer', version: '0.1', screen: 'questions', text: 'Yes' };
  await post('/api/proto/feedback', a);
  await post('/api/proto/feedback', { ...a, text: 'Appointments only' });
  await post('/api/proto/feedback', { ...a, id: 'comment-1', text: 'overwritten' });
  const L = await items();
  assert.equal(L.find((x) => x.kind === 'answer').text, 'Appointments only');
  assert.equal(L.find((x) => x.id === 'comment-1').text, 'My price is higher');
});

test('Claude answers with a status and a reply; her reply opens it again', async () => {
  const { call, post, items, claude } = await setup();
  await post('/api/proto/feedback', comment());
  assert.equal((await post('/api/proto/feedback/comment-1', { status: 'fixed', reply: 'Changed', fixed_in: '0.2' }, claude)).status, 200);
  assert.deepEqual([(await items())[0].status, (await items())[0].fixedIn, (await items())[0].replies[0].author], ['fixed', '0.2', 'HairLove']);
  assert.equal((await (await call('/api/proto/feedback?status=open&format=md', { headers: claude })).text()).includes('My price'), false);
  assert.equal((await post('/api/proto/feedback/comment-1/reply', { id: 'reply-1', text: 'Still low\n# not a heading', author: 'Tiff' })).status, 200);
  assert.equal((await items())[0].status, 'open');
  const md = await (await call('/api/proto/feedback?status=open&format=md', { headers: claude })).text();
  assert.match(md, /## menu[\s\S]*### menu\.s1[\s\S]*> My price is higher/);
  assert.match(md, /^> # not a heading$/m);
  assert.equal((await post('/api/proto/feedback/nothing/reply', { id: 'reply-2', text: 'x' })).status, 404);
});

test('wrong keys and floods are stopped', async () => {
  const { call, post } = await setup();
  let last;
  for (let i = 0; i < 32; i++) last = await call('/api/proto/feedback', { headers: { 'x-proto-key': 'nope' } });
  assert.equal(last.status, 429);
  for (let i = 0; i < 301; i++) last = await post('/api/proto/feedback', comment());
  assert.equal(last.status, 429);
});

test('nothing people type, and no key, reaches the logs', async () => {
  const { env, post, link } = await setup();
  const said = [], old = console.error, log = console.log;
  console.error = (...a) => said.push(a.join(' ')); console.log = (...a) => said.push(a.join(' '));
  env.DB.batch = async () => { throw new Error('secret words from a comment'); };
  try { assert.equal((await post('/api/proto/feedback', comment({ text: 'secret words' }))).status, 500); } finally { console.error = old; console.log = log; }
  assert.ok(said.length && !said.join(' ').includes('secret') && !said.join(' ').includes(link['x-proto-key']));
});

// A JPEG whose Exif header holds one entry.
function exif(tag, le) {
  const n16 = (v) => (le ? [v & 255, v >> 8] : [v >> 8, v & 255]), n32 = (v) => (le ? [v, 0, 0, 0] : [0, 0, 0, v]);
  const tiff = [...(le ? [0x49, 0x49] : [0x4d, 0x4d]), ...n16(42), ...n32(8), ...n16(1), ...n16(tag), ...n16(4), ...n32(1), ...n32(26)];
  const app = [0x45, 0x78, 0x69, 0x66, 0, 0, ...tiff], len = app.length + 2;
  return new Uint8Array([0xff, 0xd8, 0xff, 0xe1, len >> 8, len & 255, ...app, 0xff, 0xd9, 0, 0]);
}
test('the photo check finds a location left in a photo', async () => {
  const { call, link } = await setup();
  for (const le of [true, false]) { assert.equal(readsGps(exif(0x8825, le)), true); assert.equal(readsGps(exif(0x0112, le)), false); }
  const r = await (await call('/api/proto/photo-check', { method: 'POST', headers: link, body: exif(0x8825, true) })).json();
  assert.equal(r.gps, true);
});

test('the test alert goes only to a phone maker’s service, encrypted for that phone', async () => {
  const { env } = await setup();
  const pair = await crypto.subtle.generateKey({ name: 'ECDH', namedCurve: 'P-256' }, true, ['deriveBits']), auth = crypto.getRandomValues(new Uint8Array(16));
  const pub = new Uint8Array(await crypto.subtle.exportKey('raw', pair.publicKey)), keys = { p256dh: b64u(pub), auth: b64u(auth) };
  const sent = [], net = async (u, o) => { sent.push([u, o]); return new Response('', { status: 201 }); };
  assert.equal((await testPush(env.DB, { endpoint: 'https://example.com/x', keys }, new URL(O), net)).status, 400);
  assert.equal(sent.length, 0);
  const r = await (await testPush(env.DB, { endpoint: 'https://web.push.apple.com/abc', keys }, new URL(O), net)).json();
  assert.equal(r.ok, true);
  // Opened the way the phone does (RFC 8291).
  const b = new Uint8Array(sent[0][1].body), salt = b.slice(0, 16), as = b.slice(21, 86), ct = b.slice(86), te = new TextEncoder();
  const hkdf = async (s, ikm, info, n) => new Uint8Array(await crypto.subtle.deriveBits({ name: 'HKDF', hash: 'SHA-256', salt: s, info }, await crypto.subtle.importKey('raw', ikm, 'HKDF', false, ['deriveBits']), n * 8));
  const shared = await crypto.subtle.deriveBits({ name: 'ECDH', public: await crypto.subtle.importKey('raw', as, { name: 'ECDH', namedCurve: 'P-256' }, false, []) }, pair.privateKey, 256);
  const ikm = await hkdf(auth, shared, new Uint8Array([...te.encode('WebPush: info\0'), ...pub, ...as]), 32);
  const key = await crypto.subtle.importKey('raw', await hkdf(salt, ikm, te.encode('Content-Encoding: aes128gcm\0'), 16), 'AES-GCM', false, ['decrypt']);
  const open = new Uint8Array(await crypto.subtle.decrypt({ name: 'AES-GCM', iv: await hkdf(salt, ikm, te.encode('Content-Encoding: nonce\0'), 12) }, key, ct));
  assert.deepEqual(JSON.parse(new TextDecoder().decode(open.slice(0, -1))), { title: 'HairLove', body: 'Test alert' });
});

test('/ops: closed without its password, shows the link, never a comment', async () => {
  const { env, call, post, link } = await setup();
  await post('/api/proto/feedback', comment({ text: 'private words', author: 'Somebody' }));
  assert.equal((await worker.fetch(new Request(`${O}/ops`), { ...env, OPS_TOKEN: undefined })).status, 503);
  const closed = await (await call('/ops')).text();
  assert.ok(!closed.includes(link['x-proto-key']));
  const enter = (token) => call('/ops/login', { method: 'POST', body: `token=${token}`, headers: { 'content-type': 'application/x-www-form-urlencoded' } });
  assert.equal((await enter('wrong')).status, 401);
  const inn = await enter(env.OPS_TOKEN);
  assert.equal(inn.status, 303);
  assert.match(inn.headers.get('set-cookie'), /Max-Age=43200; Path=\/ops; HttpOnly; Secure; SameSite=Strict/);
  const cookie = inn.headers.get('set-cookie').split(';')[0], html = await (await call('/ops', { headers: { cookie } })).text();
  assert.ok(html.includes(`${O}/prototype/?k=${link['x-proto-key']}`));
  assert.match(html, /Database is up to date/);
  assert.match(html, /0001<\/td><td>proto<\/td><td class="ok">applied/);
  assert.ok(!html.includes('private words') && !html.includes('Somebody'));
  assert.equal((await call('/ops/migrate', { method: 'POST' })).status, 200);
  for (let i = 0; i < 20; i++) await enter('wrong');
  assert.equal((await enter(env.OPS_TOKEN)).status, 429);
});

test('a failed database update answers maintenance, and nothing half-lands', async () => {
  const env = makeEnv(), batch = env.DB.batch;
  env.DB.batch = async () => { throw new Error('no'); };
  const old = console.error; console.error = () => {};
  const ask = () => worker.fetch(new Request(`${O}/api/proto/feedback`), env);
  try { assert.equal((await ask()).status, 503); } finally { console.error = old; }
  assert.equal((await env.DB.prepare("SELECT COUNT(*) AS n FROM sqlite_master WHERE name LIKE 'proto%'").first()).n, 0);
  env.DB.batch = batch;
});

test('addresses: other casings of /prototype go to it, the manifest carries the key, the rest is not found', async () => {
  const { call } = await setup();
  for (const [from, to] of [['/Prototype', '/prototype/'], ['/prototype', '/prototype/'], ['/PROTOTYPE/?k=abc', '/prototype/?k=abc']]) assert.equal((await call(from)).headers.get('location'), O + to);
  assert.equal((await call('/prototype/nothing.js')).status, 404);
  assert.equal((await call('/janedoe')).status, 404);
  assert.equal((await call('/api/clients')).status, 404);
  assert.match((await (await call('/api/proto/version')).json()).version, /^\d+\.\d+$/);
  const m = await (await call('/api/proto/manifest?k=abcdefghijkl')).json();
  assert.equal(m.start_url, '/prototype/?k=abcdefghijkl');
  assert.equal(m.icons[0].src, '/prototype/img/icon-192.png');
  assert.equal((await (await call('/api/proto/manifest?k="><script>')).json()).start_url, '/prototype/');
});
