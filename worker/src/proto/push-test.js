// The Phone check's test alert: sent once to the phone that asked; its address isn't kept. Plan: §17.4.
import { json, b64u } from '../lib/util.js';
import { config } from './keys.js';
import { sendPush, allowedEndpoint } from '../lib/push.js';

const keys = async (db) => JSON.parse(await config(db, 'vapid', async () => {
  const pair = await crypto.subtle.generateKey({ name: 'ECDSA', namedCurve: 'P-256' }, true, ['sign', 'verify']);
  return JSON.stringify({ publicKey: b64u(await crypto.subtle.exportKey('raw', pair.publicKey)), privateJwk: await crypto.subtle.exportKey('jwk', pair.privateKey) });
}));
export const pushKey = async (db) => (await keys(db)).publicKey;

export async function testPush(db, b, url, fetchFn = fetch) {
  const sub = { endpoint: b.endpoint, p256dh: b.keys?.p256dh, auth: b.keys?.auth };
  if (!allowedEndpoint(sub.endpoint) || !sub.p256dh || !sub.auth) return json({ error: 'bad' }, 400);
  const status = await sendPush(sub, { title: 'HairLove', body: 'Test alert' }, await keys(db), url.origin, { ttl: 60, fetchFn });
  return json({ ok: status >= 200 && status < 300, status });
}
