// The Phone check's Face ID test: makes a real passkey on the real address, then signs in with it. The row is
// deleted once the sign-in works, or after 10 minutes. Plan: §17.4, §2.2 (RP ID is the full host).
import { json, unb64u, randomKey } from '../lib/util.js';

const LIFE = 10 * 60 * 1000;
const sha = async (b) => new Uint8Array(await crypto.subtle.digest('SHA-256', b));
const same = (a, b) => a.length === b.length && a.every((x, i) => x === b[i]);

async function check(row, b, url, type) {
  const client = JSON.parse(new TextDecoder().decode(unb64u(b.clientDataJSON)));
  if (client.type !== type || client.challenge !== row.challenge || client.origin !== url.origin) return null;
  const auth = unb64u(b.authenticatorData);
  // Right host, a person present, and Face ID (or the passcode) checked.
  if (auth.length < 37 || !same(auth.slice(0, 32), await sha(new TextEncoder().encode(url.hostname))) || (auth[32] & 5) !== 5) return null;
  return auth;
}

// ES256 signatures come as DER; WebCrypto wants r and s, 32 bytes each.
export function rawSignature(der) {
  let i = der[1] & 0x80 ? 3 : 2;
  const part = () => { const n = der[i + 1], v = der.slice(i + 2, i + 2 + n); i += 2 + n; const out = new Uint8Array(32), t = v.slice(Math.max(0, v.length - 32)); out.set(t, 32 - t.length); return out; };
  const r = part(), s = part(), out = new Uint8Array(64);
  out.set(r); out.set(s, 32);
  return out;
}

export async function passkey(db, step, b, url) {
  const now = Date.now();
  if (step === 'start') {
    await db.prepare('DELETE FROM proto_passkeys WHERE expires_at < ?1').bind(now).run();
    const id = randomKey(16), challenge = randomKey(32);
    await db.prepare('INSERT INTO proto_passkeys (id, challenge, expires_at) VALUES (?1, ?2, ?3)').bind(id, challenge, now + LIFE).run();
    return json({ id, challenge, rpId: url.hostname });
  }
  const row = await db.prepare('SELECT * FROM proto_passkeys WHERE id = ?1 AND expires_at > ?2').bind(String(b.id || ''), now).first();
  if (!row) return json({ error: 'expired' }, 400);
  try {
    if (step === 'made') {
      if (row.credential || !(await check(row, b, url, 'webauthn.create'))) return json({ error: 'passkey' }, 400);
      await crypto.subtle.importKey('spki', unb64u(b.publicKey), { name: 'ECDSA', namedCurve: 'P-256' }, false, ['verify']);
      const challenge = randomKey(32);
      await db.prepare('UPDATE proto_passkeys SET credential = ?1, public_key = ?2, challenge = ?3 WHERE id = ?4').bind(String(b.credential).slice(0, 600), b.publicKey, challenge, row.id).run();
      return json({ challenge });
    }
    if (step === 'sign-in') {
      const auth = row.credential && row.credential === b.credential && (await check(row, b, url, 'webauthn.get'));
      if (!auth) return json({ error: 'passkey' }, 400);
      const key = await crypto.subtle.importKey('spki', unb64u(row.public_key), { name: 'ECDSA', namedCurve: 'P-256' }, false, ['verify']);
      const hash = await sha(unb64u(b.clientDataJSON)), data = new Uint8Array(auth.length + 32);
      data.set(auth); data.set(hash, auth.length);
      if (!(await crypto.subtle.verify({ name: 'ECDSA', hash: 'SHA-256' }, key, rawSignature(unb64u(b.signature)), data))) return json({ error: 'passkey' }, 400);
      await db.prepare('DELETE FROM proto_passkeys WHERE id = ?1').bind(row.id).run();
      return json({ ok: true });
    }
  } catch { return json({ error: 'passkey' }, 400); }
  return json({ error: 'not_found' }, 404);
}
