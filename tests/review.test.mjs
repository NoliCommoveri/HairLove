// The review tools on the whole site: the link's key, comment mode end to end, answers, the phone check with a
// real passkey, and the owner's screens. Plan: §17.3–§17.5, §14, §18.5.
import { test, before, after } from 'node:test';
import assert from 'node:assert/strict';
import { site } from './helpers/site.mjs';
import { serve } from './helpers/serve.mjs';
import { chromium } from './helpers/browser.mjs';
import { linkKey, claudeKey } from '../worker/src/proto/keys.js';
import { QUESTIONS } from '../public/prototype/js/question-list.js';

let S, copy, browser, key;
before(async () => { S = await site(); copy = await serve(); browser = await chromium.launch(); await fetch(`${S.url}/api/proto/feedback`); key = await linkKey(S.env.DB); });
after(async () => { await browser?.close(); S?.close(); copy?.close(); });

async function start(url = `${S.url}/prototype/?k=${key}`) {
  const ctx = await browser.newContext({ viewport: { width: 390, height: 844 } }), page = await ctx.newPage(), errors = [];
  page.setDefaultTimeout(8000);
  page.on('pageerror', (e) => errors.push(e.message));
  page.on('console', (m) => { if (m.type() === 'error') errors.push(m.text()); });
  await page.goto(url);
  await page.waitForSelector('#app main, #app .signin');
  return { page, errors, done: () => ctx.close() };
}
const open = async (page, route, params = {}) => { await page.evaluate(async ([r, p]) => { const { state } = await import('./js/state.js'); state.signedIn = true; (await import('./js/main.js')).go(r, p); }, [route, params]); await page.waitForTimeout(80); };
const all = async () => (await (await fetch(`${S.url}/api/proto/feedback`, { headers: { 'x-proto-key': key } })).json()).items;

test('comment mode: tap, write, send; the dot opens the thread; Claude’s answer shows', async () => {
  const { page, errors, done } = await start();
  assert.ok(!page.url().includes('k='), 'the key leaves the address');
  assert.match(await page.getAttribute('link[rel=manifest]', 'href'), new RegExp(key));
  await open(page, 'menu', { from: 'more' });
  await page.click('.cm-btn');
  assert.match(await page.textContent('.cm-strip'), /Comment mode: tap anything/);
  const at = page.url();
  await page.click('.list-row, [data-go=service]');
  assert.equal(page.url(), at, 'a tap doesn’t navigate');
  await page.click('[data-cm=send]');
  assert.equal(await page.textContent('#cm-err'), 'Enter your name.');
  await page.fill('#cm-name', 'Tiff');
  await page.fill('#cm-text', 'Mine is <b>$220</b>');
  await page.setInputFiles('.sheet input[type=file]', new URL('../public/prototype/img/hair-braids.jpg', import.meta.url).pathname);
  await page.waitForSelector('.cm-pic img');
  await page.click('[data-cm=send]');
  await page.waitForSelector('.cm-dot');
  const c = (await all()).find((x) => x.kind === 'comment');
  assert.deepEqual([c.screen, c.author, c.text, c.photo, c.hat], ['menu', 'Tiff', 'Mine is <b>$220</b>', true, 'stylist']);
  assert.ok(c.target.startsWith('menu') && c.path);
  await fetch(`${S.url}/api/proto/feedback/${c.id}`, { method: 'POST', headers: { 'x-proto-admin': await claudeKey(S.env.DB) }, body: JSON.stringify({ status: 'fixed', fixed_in: '0.2', reply: 'Changed to $220' }) });
  await page.click('[data-cm=list]');
  await page.waitForFunction(() => /Fixed in 0\.2/.test(document.body.innerText));
  assert.equal(await page.locator('#cm-list b >> text=$220').count(), 0, 'typed text stays text');
  await page.click('[data-thread]');
  await page.waitForSelector('.cm-big');
  assert.match(await page.textContent('.sheet'), /Changed to \$220/);
  await page.fill('#th-text', 'Thanks');
  await page.click('[data-cm=reply]');
  await page.waitForFunction(() => !document.querySelector('.sheet'));
  await page.click('[data-show]');
  await page.click('.cm-dot');
  assert.match(await page.textContent('.sheet'), /Thanks/);
  await page.click('.sheet [data-close]');
  // A field doesn't take the tap either, and Done gives the screen back.
  await open(page, 'settings');
  await page.click('#st-hair');
  assert.equal(await page.isChecked('#st-hair'), false);
  await page.check('#cm-whole');
  await page.fill('#cm-text', 'All good');
  await page.click('[data-cm=send]');
  await page.waitForFunction(() => !document.querySelector('.sheet'));
  assert.equal((await all()).find((x) => x.text === 'All good').target, '');
  await page.click('[data-cm=done]');
  await page.click('#st-hair');
  assert.equal(await page.isChecked('#st-hair'), true);
  assert.deepEqual(errors, []);
  await done();
});

test('a comment that can’t be sent stays on the screen, and sends once', async () => {
  const { page, done } = await start();
  await open(page, 'more');
  await page.evaluate(() => localStorage.setItem('proto:author', '"Tiff"'));
  await page.click('.cm-btn');
  await page.click('h1');
  await page.fill('#cm-text', 'No signal here');
  await page.route('**/api/proto/feedback', (r) => r.abort());
  await page.click('[data-cm=send]');
  await page.waitForFunction(() => document.querySelector('#cm-err').textContent.startsWith('Not sent'));
  assert.equal(await page.inputValue('#cm-text'), 'No signal here');
  await page.unroute('**/api/proto/feedback');
  await page.click('[data-cm=send]');
  await page.waitForFunction(() => !document.querySelector('.sheet'));
  assert.equal((await all()).filter((x) => x.text === 'No signal here').length, 1);
  await done();
});

test('questions: answers are kept while she goes, sent, and still there after a reload', async () => {
  const { page, errors, done } = await start();
  await open(page, 'questions', { at: 2 });
  await page.click('[data-pick="4"]');
  await page.click('[data-pick="1"]');
  await page.fill('#q-text', 'Zelle too, for deposits');
  await page.click('[data-by="1"]');
  assert.match(await page.textContent('#q-count'), new RegExp(`1 of ${QUESTIONS.length} answered`));
  await page.click('[data-by="-1"]');
  assert.equal(await page.getAttribute('[data-pick="4"]', 'aria-pressed'), 'true');
  await page.waitForTimeout(300);
  const a = (await all()).filter((x) => x.kind === 'answer');
  assert.equal(a.length, 1);
  assert.equal(a[0].text, 'Which ways do you take payment?\nApple Cash\nCash App\nZelle too, for deposits');
  await page.reload();
  await open(page, 'questions');
  assert.match(await page.textContent('#q-h'), /set your prices/, 'opens on the first one not answered');
  assert.equal(new Set(QUESTIONS.map((q) => q.id)).size, 25);
  assert.deepEqual(errors, []);
  await done();
});

test('phone check: a real passkey is made and signs in; photo, keyboard, pickers and answers are kept', async () => {
  const { page, errors, done } = await start();
  const cdp = await page.context().newCDPSession(page);
  await cdp.send('WebAuthn.enable');
  await cdp.send('WebAuthn.addVirtualAuthenticator', { options: { protocol: 'ctap2', transport: 'internal', hasResidentKey: true, hasUserVerification: true, isUserVerified: true, automaticPresenceSimulation: true } });
  await open(page, 'phone-check');
  const works = (id) => page.waitForFunction((x) => document.querySelector(`[data-fb="phone-check.${x}"] .pc-top`).innerText.includes('Works'), id);
  await page.click('#pc-faceid');
  await page.waitForFunction(() => document.querySelector('#pc-faceid')?.textContent === 'Sign in with it');
  await page.click('#pc-faceid');
  await works('faceid');
  assert.equal((await S.env.DB.prepare('SELECT COUNT(*) AS n FROM proto_passkeys').first()).n, 0, 'the test passkey isn’t kept');
  await page.setInputFiles('#pc-photo', new URL('../public/prototype/img/hair-braids.jpg', import.meta.url).pathname);
  await works('photo');
  await page.click('#pc-n-edges');
  await page.locator('#pc-keys').pressSequentially('abc');
  await page.fill('#pc-date', '2026-12-24');
  await page.fill('#pc-time', '10:30');
  await works('pickers');
  await works('keyboard');
  await page.click('#pc-home');
  assert.match(await page.textContent('[data-fb="phone-check.home"]'), /open in the browser/);
  await page.waitForTimeout(300);
  const got = Object.fromEntries((await all()).filter((x) => x.kind === 'check').map((x) => [x.target.split('.')[1], x.text]));
  assert.equal(got.faceid, 'Works');
  assert.match(got.edges, /^Doesn’t work · top /);
  assert.deepEqual(Object.keys(got).sort(), ['edges', 'faceid', 'home', 'keyboard', 'photo', 'pickers']);
  assert.deepEqual(errors, []);
  await done();
});

test('a passkey answer from elsewhere, or for another challenge, is refused', async () => {
  const post = async (step, b) => { const r = await fetch(`${S.url}/api/proto/passkey/${step}`, { method: 'POST', headers: { 'x-proto-key': key }, body: JSON.stringify(b) }); return [r.status, await r.json()]; };
  const [, s] = await post('start', {});
  const say = (o) => Buffer.from(JSON.stringify(o)).toString('base64url');
  for (const c of [{ type: 'webauthn.create', challenge: s.challenge, origin: 'https://evil.example' }, { type: 'webauthn.create', challenge: 'x', origin: S.url }]) {
    assert.equal((await post('made', { id: s.id, credential: 'c', clientDataJSON: say(c), authenticatorData: 'AAAA', publicKey: 'AAAA' }))[0], 400);
  }
  assert.equal((await post('sign-in', { id: s.id, credential: '', clientDataJSON: say({}), authenticatorData: '', signature: '' }))[0], 400);
});

test('without the key, and in the claude.ai review copy, nothing is sent and it says why', async () => {
  for (const [url, says] of [[`${S.url}/prototype/`, /Open the link Jen sent you/], [copy.url, /Review copy: use the artifact’s comments/]]) {
    const { page, errors, done } = await start(url), calls = [];
    page.on('request', (r) => { if (r.url().includes('/api/proto/') && !r.url().endsWith('/version')) calls.push(r.url()); });
    await open(page, 'more');
    await page.click('.cm-btn');
    await page.click('h1');
    await page.fill('#cm-text', 'hello');
    await page.click('[data-cm=send]');
    assert.match(await page.textContent('#cm-err'), says);
    await page.click('.sheet [data-close]');
    await page.click('[data-cm=done]');
    await open(page, 'questions', { at: 4 });
    await page.click('[data-pick="0"]');
    await open(page, 'questions', { at: 4 });
    assert.equal(await page.getAttribute('[data-pick="0"]', 'aria-pressed'), 'true');
    assert.deepEqual(calls, []);
    assert.deepEqual(errors, []);
    await done();
  }
});

test('an open copy that’s old gets Update now', async () => {
  const { page, done } = await start();
  await page.route('**/api/proto/version', (r) => r.fulfill({ json: { version: '9.9' } }));
  await page.evaluate(() => document.dispatchEvent(new Event('visibilitychange')));
  await page.waitForSelector('[data-fb="update.now"]');
  await page.unroute('**/api/proto/version');
  await Promise.all([page.waitForEvent('load'), page.click('[data-fb="update.now"]')]);
  await page.waitForSelector('#app main, #app .signin');
  assert.equal(await page.locator('.blocker').count(), 0);
  await done();
});

test('owner: statuses, email budget, reset link, phone, and suspend with its way back', async () => {
  const { page, errors, done } = await start();
  await open(page, 'you-are');
  await page.click('[data-act=owner]');
  assert.match(await page.textContent('[data-fb="owner.email"]'), /23 of 80 today[\s\S]*Shared by all stylists/);
  assert.equal(await page.locator('.own-bars li').count(), 7);
  await page.click('[data-span="30"]');
  assert.equal(await page.locator('.own-bars li').count(), 30);
  await page.click('[data-fb="owner.stylist.st1"]');
  assert.equal(await page.locator('[data-do], [data-act=reset]').count(), 0, 'her own account can’t be shut off here');
  await open(page, 'owner-stylist', { id: 'st2' });
  assert.doesNotMatch(await page.textContent('#app main'), /client(?!s’ links)|appointment|\$/i);
  await page.click('[data-act=reset]');
  assert.match(await page.textContent('.sheet'), /Works once\. Expires in 24 hours\./);
  await page.click('.sheet [data-close]');
  for (const [k, word, back] of [['suspend', 'Suspended', 'Lift suspension'], ['pause', 'Paused', 'Resume'], ['close', 'Closing', 'Reopen']]) {
    await page.click(`[data-do=${k}]`);
    await page.click('.sheet [data-act=yes]');
    assert.match(await page.textContent('.own-top'), new RegExp(word));
    assert.equal((await page.textContent('[data-back]')).trim(), back);
    await page.click('[data-back]');
    assert.match(await page.textContent('.own-top'), /Active/);
  }
  await open(page, 'more');
  assert.equal(await page.locator('[data-fb="more.owner"]').count(), 1);
  await open(page, 'you-are');
  await page.click('[data-start=today]');
  await open(page, 'more');
  assert.equal(await page.locator('[data-fb="more.owner"]').count(), 0, 'Owner shows only for the owner');
  assert.deepEqual(errors, []);
  await done();
});

test('times follow the device, not UTC: late evening is still today, and /ops shows local time', async () => {
  const ctx = await browser.newContext({ viewport: { width: 390, height: 844 }, timezoneId: 'America/Chicago', locale: 'en-US' }), page = await ctx.newPage(), errors = [];
  page.on('console', (m) => { if (m.type() === 'error') errors.push(m.text()); });
  await page.clock.setFixedTime(new Date('2027-01-06T04:30:00Z')); // 10:30 PM on Jan 5 in Chicago
  await page.goto(`${S.url}/prototype/`);
  assert.deepEqual(await page.evaluate(async () => { const f = await import('./js/fmt.js'); return [f.todayKey(), f.time(f.nowMinutes()), (await import('./js/state.js')).state.data.today]; }), ['2027-01-05', '10:30 PM', '2027-01-05']);
  await S.env.DB.prepare("UPDATE _migrations SET applied_at = '2027-01-06T04:30:00.000Z'").run();
  await page.goto(`${S.url}/ops`);
  await page.fill('[name=token]', S.env.OPS_TOKEN);
  await page.click('button');
  await page.waitForSelector('time');
  assert.match(await page.locator('time').last().textContent(), /Jan 5, 2027, 10:30\sPM/);
  assert.doesNotMatch(await page.textContent('body > table >> nth=-2'), /UTC/);
  assert.deepEqual(errors, []);
  await ctx.close();
});
