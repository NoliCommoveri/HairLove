// /ops: Jen's page for running HairLove, signed in with the OPS_TOKEN secret. Database updates with Apply
// pending, what's set up, counts, and the prototype's two keys. Until the secret is set it stays closed.
// Counts and times only: never anyone's records, names or comments. Plan: CLAUDE.md §1, §17.5.
import { applyPending, migrationStatus } from './migrate.js';
import { schemaReady } from './gate.js';
import { timingSafeEqual, esc } from './lib/util.js';
import { linkKey, claudeKey, allowed } from './proto/keys.js';

const COOKIE = 'ops_session';
const SESSION_SECONDS = 12 * 3600;
const DB_LIMIT = 500 * 1024 * 1024; // D1 free tier, one database
const enc = new TextEncoder();

// ---- copied from Lifehack, kept the same in both (tests/worker-copies.test.mjs) ----
async function hmacHex(secret, message) {
  const key = await crypto.subtle.importKey('raw', enc.encode(secret), { name: 'HMAC', hash: 'SHA-256' }, false, ['sign']);
  return Array.from(new Uint8Array(await crypto.subtle.sign('HMAC', key, enc.encode(message))), (b) => b.toString(16).padStart(2, '0')).join('');
}
function readCookie(request, name) {
  for (const part of (request.headers.get('Cookie') ?? '').split(';')) {
    const [k, ...rest] = part.trim().split('=');
    if (k === name) return rest.join('=');
  }
  return null;
}
async function mintCookie(secret) {
  const expires = Math.floor(Date.now() / 1000) + SESSION_SECONDS;
  return `${expires}.${await hmacHex(secret, `ops:${expires}`)}`;
}
async function cookieValid(secret, value) {
  if (!value) return false;
  const [expiresRaw, sig] = value.split('.');
  const expires = Number(expiresRaw);
  if (!Number.isFinite(expires) || expires * 1000 < Date.now()) return false;
  return timingSafeEqual(sig ?? '', await hmacHex(secret, `ops:${expires}`));
}

// ---- end of the copy ----

// Times are stored in UTC and shown in the time zone of the device reading them.
const when = (t) => (t ? `<time datetime="${esc(new Date(t).toISOString())}">${esc(new Date(t).toISOString().slice(0, 16).replace('T', ' '))} UTC</time>` : '');
const LOCAL = "for(const t of document.querySelectorAll('time'))t.textContent=new Date(t.dateTime).toLocaleString([],{dateStyle:'medium',timeStyle:'short'})";

function page(title, body, status = 200) {
  const nonce = crypto.randomUUID();
  return new Response(`<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><meta name="robots" content="noindex">
<title>${esc(title)} · HairLove ops</title><style>
:root{color-scheme:light dark}body{font:17px/1.45 system-ui,sans-serif;margin:0 auto;padding:20px 16px;max-width:44rem}h1{font-size:1.4rem}h2{font-size:1.1rem;margin:2rem 0 .5rem;border-bottom:1px solid #8886;padding-bottom:4px}
table{border-collapse:collapse;width:100%}td,th{text-align:left;padding:6px 8px 6px 0;vertical-align:top}button,input{font:inherit;padding:10px 14px;min-height:44px;border-radius:10px;border:1px solid #8888}button{background:#4b1a72;color:#fff}button:disabled{opacity:.5}
input{width:100%;box-sizing:border-box;margin:6px 0 12px}code,pre{overflow-wrap:anywhere;white-space:pre-wrap}.ok{color:light-dark(#1f7a37,#86d89a)}.bad{color:light-dark(#b3243a,#f39aa7)}
</style></head><body>${body}<script nonce="${nonce}">${LOCAL}</script></body></html>`, { status, headers: { 'content-type': 'text/html; charset=utf-8', 'cache-control': 'no-store', 'referrer-policy': 'no-referrer', 'x-frame-options': 'DENY',
    'content-security-policy': `default-src 'none'; script-src 'nonce-${nonce}'; style-src 'unsafe-inline'; form-action 'self'; frame-ancestors 'none'; base-uri 'none'` } });
}
const login = (err) => page('Sign in', `<h1>HairLove ops</h1>${err ? `<p class="bad" role="alert">${esc(err)}</p>` : ''}<form method="post" action="/ops/login"><label>OPS_TOKEN<input type="password" name="token" autocomplete="current-password" required></label><button>Sign in</button></form>`, err ? 401 : 200);
const yes = (v) => (v ? '<span class="ok">yes</span>' : '<span class="bad">no</span>');

async function dashboard(env, url, flash = '') {
  if (!env.DB) return page('Ops', '<h1>HairLove ops</h1><p class="bad">The database isn’t connected. Tell Claude.</p>');
  const ready = await schemaReady(env.DB), rows = await migrationStatus(env.DB);
  const pending = rows.filter((r) => r.state === 'pending').length;
  const mig = rows.map((r) => `<tr><td>${esc(r.id)}</td><td>${esc(r.name)}</td><td class="${r.state === 'applied' ? 'ok' : 'bad'}">${esc(r.state)}</td><td>${when(r.applied_at)}</td></tr>`).join('');
  let proto = '', links = '';
  if (ready) {
    const n = await env.DB.prepare(`SELECT (SELECT COUNT(*) FROM proto_feedback WHERE kind = 'comment') AS comments, (SELECT COUNT(*) FROM proto_feedback WHERE kind = 'comment' AND status = 'open') AS open,
      (SELECT COUNT(*) FROM proto_feedback WHERE kind = 'answer') AS answers, (SELECT COUNT(*) FROM proto_feedback WHERE kind = 'check') AS checks, (SELECT COUNT(*) FROM proto_photos) AS photos,
      (SELECT COALESCE(SUM(LENGTH(jpeg)), 0) FROM proto_photos) AS bytes, (SELECT MAX(updated_at) FROM proto_feedback) AS last`).first();
    proto = `<h2>Prototype feedback</h2><table><tr><td>Comments / open</td><td>${n.comments} / ${n.open}</td></tr><tr><td>Answers</td><td>${n.answers}</td></tr><tr><td>Phone check results</td><td>${n.checks}</td></tr>
      <tr><td>Pictures</td><td>${n.photos} of 500, ${(n.bytes / 1048576).toFixed(1)} MB of ${DB_LIMIT / 1048576} MB</td></tr><tr><td>Last one</td><td>${when(n.last) || 'none yet'}</td></tr></table>`;
    const link = `${url.origin}/prototype/?k=${await linkKey(env.DB)}`;
    links = `<h2>Tiff’s link</h2><p><a href="${esc(link)}">Open the prototype</a></p><p><code>${esc(link)}</code></p>
      <h2>Claude’s key</h2><details><summary>Show</summary><p><code>${esc(await claudeKey(env.DB))}</code></p></details>`;
  }
  return page('Ops', `<h1>HairLove ops</h1><form method="post" action="/ops/logout"><button>Sign out</button></form>${flash}
    <p class="${ready ? 'ok' : 'bad'}"><b>${ready ? 'Database is up to date.' : 'The database needs attention: see below.'}</b></p>${links}${proto}
    <h2>Database updates</h2><table><tr><th>No.</th><th>Name</th><th>State</th><th>Applied</th></tr>${mig}</table>
    <form method="post" action="/ops/migrate"><button ${pending ? '' : 'disabled'}>Apply pending (${pending})</button></form>
    ${rows.some((r) => r.state === 'drifted') ? '<p class="bad">An update no longer matches what was applied. Tell Claude.</p>' : ''}${rows.some((r) => r.state === 'orphaned') ? '<p class="bad">An update was applied that this version doesn’t include. Tell Claude.</p>' : ''}
    <h2>Set up</h2><table><tr><td>Database connected</td><td>${yes(true)}</td></tr><tr><td>OPS_TOKEN set</td><td>${yes(env.OPS_TOKEN)}</td></tr></table>`);
}

export async function ops(request, env, url) {
  if (!env.OPS_TOKEN) return page('Not set up', '<h1>HairLove ops</h1><p>OPS_TOKEN isn’t set. In the Cloudflare dashboard: <b>Workers &amp; Pages</b> → <b>hairlove</b> → <b>Settings</b> → <b>Variables and Secrets</b> → <b>Add</b>. Type <b>Secret</b>, name <code>OPS_TOKEN</code>.</p>', 503);
  const path = url.pathname, post = request.method === 'POST', gone = (cookie) => new Response(null, { status: 303, headers: { location: '/ops', 'set-cookie': `${COOKIE}=${cookie}; Path=/ops; HttpOnly; Secure; SameSite=Strict` } });
  if (path === '/ops/login' && post) {
    if (env.DB && (await schemaReady(env.DB)) && !(await allowed(env.DB, request, 'ops', 20))) return page('Wait', '<h1>Too many tries</h1><p>Try again in an hour.</p>', 429);
    const token = String((await request.formData()).get('token') ?? '').trim();
    return timingSafeEqual(token, env.OPS_TOKEN) ? gone(`${await mintCookie(env.OPS_TOKEN)}; Max-Age=${SESSION_SECONDS}`) : login('That password didn’t match.');
  }
  if (!(await cookieValid(env.OPS_TOKEN, readCookie(request, COOKIE)))) return login('');
  if (path === '/ops/logout' && post) return gone('; Max-Age=0');
  if (path === '/ops/migrate' && post && env.DB) {
    const { log } = await applyPending(env.DB);
    return dashboard(env, url, log.map((e) => (e.ok ? `<p class="ok">Applied ${esc(e.id)} ${esc(e.name)}.</p>` : `<p class="bad">${esc(e.id)} ${esc(e.name)} failed; nothing from it was applied. Send Claude this:</p><pre>${esc(e.error)}</pre>`)).join('') || '<p>Nothing pending.</p>');
  }
  return path === '/ops' ? dashboard(env, url) : page('Not found', '<h1>Not found</h1><p><a href="/ops">Back to ops</a></p>', 404);
}
