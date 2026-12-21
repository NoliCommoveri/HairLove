// The prototype's endpoints, under /api/proto/ only. Reading or writing feedback needs the key from Tiff's
// link; status, replies as HairLove and the markdown list need Claude's key. Plan: §17.4, §17.5.
import { json } from '../lib/util.js';
import { whoIs, allowed } from './keys.js';
import { list, asMarkdown, add, reply, answer, picture } from './feedback.js';
import { passkey } from './passkey.js';
import { pushKey, testPush } from './push-test.js';
import { photoReport } from './photo.js';

const MAX_BODY = 1500000;

async function body(request) {
  if (+(request.headers.get('content-length') || 0) > MAX_BODY) return null;
  const text = await request.text();
  if (text.length > MAX_BODY) return null;
  try { const v = JSON.parse(text); return v && typeof v === 'object' ? v : null; } catch { return null; }
}

export async function protoApi(request, env, url) {
  const db = env.DB, parts = url.pathname.slice('/api/proto/'.length).split('/').filter(Boolean), [what, id, more] = parts;
  const get = request.method === 'GET', post = request.method === 'POST';
  // The Home Screen copy opens with the same key, since iPhone gives it its own storage.
  if (get && what === 'manifest') return manifest(env, url);
  const who = await whoIs(request, db);
  if (who instanceof Response) return who;
  if (get && what === 'feedback' && !id) {
    const rows = await list(db, url.searchParams.get('status') || '');
    if (url.searchParams.get('format') !== 'md') return json({ items: rows });
    if (who !== 'claude') return json({ error: 'key' }, 401);
    return new Response(asMarkdown(rows, url.origin), { headers: { 'content-type': 'text/markdown; charset=utf-8', 'cache-control': 'no-store' } });
  }
  if (get && what === 'photo' && id) return picture(db, id);
  if (get && what === 'push') return json({ key: await pushKey(db) });
  if (!post) return json({ error: 'not_found' }, 404);
  if (!(await allowed(db, request, 'post', 300))) return json({ error: 'too_many' }, 429);
  if (what === 'photo-check') return photoReport(request);
  const b = await body(request);
  if (!b) return json({ error: 'bad' }, 400);
  if (what === 'feedback' && !id) return add(db, b);
  if (what === 'feedback' && more === 'reply') return reply(db, id, b, who);
  if (what === 'feedback' && !more) return who === 'claude' ? answer(db, id, b) : json({ error: 'key' }, 401);
  if (what === 'passkey') return passkey(db, id, b, url);
  if (what === 'push') return testPush(db, b, url);
  return json({ error: 'not_found' }, 404);
}

async function manifest(env, url) {
  const res = await env.ASSETS.fetch(new Request(`${url.origin}/prototype/manifest.webmanifest`));
  const m = await res.json(), k = url.searchParams.get('k') || '';
  if (/^[\w-]{10,80}$/.test(k)) m.start_url = `/prototype/?k=${k}`;
  for (const i of m.icons || []) i.src = new URL(i.src, `${url.origin}/prototype/`).pathname;
  return new Response(JSON.stringify(m), { headers: { 'content-type': 'application/manifest+json', 'cache-control': 'no-store' } });
}
