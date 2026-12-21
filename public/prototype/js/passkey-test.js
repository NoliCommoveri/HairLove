// The Phone check's Face ID test on the phone: makes a passkey named "HairLove prototype test", then signs in
// with it; the Worker checks both. Plan: §17.4.
import { api } from './feedback.js';

const b64u = (b) => btoa(String.fromCharCode(...new Uint8Array(b))).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
const bytes = (t) => Uint8Array.from(atob(t.replace(/-/g, '+').replace(/_/g, '/')), (c) => c.charCodeAt(0));
const post = async (step, body) => (await api(`passkey/${step}`, { method: 'POST', body })).json();

export async function makePasskey() {
  const s = await post('start', {});
  const made = await navigator.credentials.create({ publicKey: {
    challenge: bytes(s.challenge), rp: { id: s.rpId, name: 'HairLove prototype' },
    user: { id: crypto.getRandomValues(new Uint8Array(16)), name: 'HairLove prototype test', displayName: 'HairLove prototype test' },
    pubKeyCredParams: [{ type: 'public-key', alg: -7 }], authenticatorSelection: { residentKey: 'required', userVerification: 'required' }, timeout: 60000 } });
  const { challenge } = await post('made', { id: s.id, credential: made.id, clientDataJSON: b64u(made.response.clientDataJSON), authenticatorData: b64u(made.response.getAuthenticatorData()), publicKey: b64u(made.response.getPublicKey()) });
  return { id: s.id, rpId: s.rpId, challenge };
}
export async function usePasskey(t) {
  const got = await navigator.credentials.get({ publicKey: { challenge: bytes(t.challenge), rpId: t.rpId, userVerification: 'required', timeout: 60000 } });
  await post('sign-in', { id: t.id, credential: got.id, clientDataJSON: b64u(got.response.clientDataJSON), authenticatorData: b64u(got.response.authenticatorData), signature: b64u(got.response.signature) });
}
