// The prototype's two keys, made by the Worker the first time they're needed and shown only on /ops: the one
// in Tiff's link (needed to read or write feedback) and the one a Claude session reads with. Also the rate
// counts. Plan: §17.5 (feedback store).
import { json, randomKey, timingSafeEqual } from '../lib/util.js';

export async function config(db, k, make) {
  const row = await db.prepare('SELECT v FROM proto_config WHERE k = ?1').bind(k).first();
  if (row) return row.v;
  await db.prepare('INSERT OR IGNORE INTO proto_config (k, v) VALUES (?1, ?2)').bind(k, await make()).run();
  return (await db.prepare('SELECT v FROM proto_config WHERE k = ?1').bind(k).first()).v;
}
export const linkKey = (db) => config(db, 'link_key', () => randomKey());
export const claudeKey = (db) => config(db, 'claude_key', () => randomKey(32));

// One more in this hour for this address; false once it's over the limit.
export async function allowed(db, request, what, max) {
  const now = Date.now(), hour = Math.floor(now / 3600000);
  const k = `${what}:${request.headers.get('cf-connecting-ip') || 'local'}:${hour}`;
  const row = await db.prepare('INSERT INTO proto_hits (k, n, expires_at) VALUES (?1, 1, ?2) ON CONFLICT (k) DO UPDATE SET n = n + 1 RETURNING n').bind(k, (hour + 2) * 3600000).first();
  if (row.n === 1) await db.prepare('DELETE FROM proto_hits WHERE expires_at < ?1').bind(now).run();
  return row.n <= max;
}

// 'claude', 'link', or a Response that refuses.
export async function whoIs(request, db) {
  const claude = request.headers.get('x-proto-admin'), link = request.headers.get('x-proto-key');
  if (claude && timingSafeEqual(claude, await claudeKey(db))) return 'claude';
  if (link && timingSafeEqual(link, await linkKey(db))) return 'link';
  if (!(await allowed(db, request, 'bad', 30))) return json({ error: 'too_many' }, 429);
  return json({ error: 'key' }, 401);
}
