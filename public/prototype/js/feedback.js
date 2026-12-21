// The feedback store's phone side: the key from Tiff's link, her name, comments with their replies, and her
// answers and phone-check results (kept on this phone and sent when online). The claude.ai review copy has
// no Worker, so there nothing is sent. Plan: §17.5, §18.5.
import { VERSION } from './version.js';

export const ONLINE = location.pathname.startsWith('/prototype/');
const API = '/api/proto/';
const get = (k, d) => { try { return JSON.parse(localStorage.getItem(`proto:${k}`)) ?? d; } catch { return d; } };
const put = (k, v) => { try { localStorage.setItem(`proto:${k}`, JSON.stringify(v)); } catch { /* storage may be full or off */ } };
export const newId = () => (crypto.randomUUID ? crypto.randomUUID() : `${Date.now()}-${Math.random().toString(36).slice(2, 10)}`);

// Tiff's link carries ?k=…: remembered, then taken off the address so a screenshot doesn't show it.
const fromLink = new URLSearchParams(location.search).get('k');
if (ONLINE && fromLink) {
  put('key', fromLink);
  history.replaceState(null, '', location.pathname + location.hash);
}
const key = get('key', '');
export const canSend = ONLINE && !!key;
// A Home Screen copy has its own storage on iPhone, so its start address carries the key too.
if (canSend) document.querySelector('link[rel=manifest]').href = `${API}manifest?k=${encodeURIComponent(key)}`;

const phone = get('phone', '') || newId().slice(0, 8);
put('phone', phone);
export const author = () => get('author', '');
export const setAuthor = (n) => put('author', n.trim().slice(0, 40));

export async function api(path, { method = 'GET', body, raw } = {}) {
  const res = await fetch(API + path, { method, headers: { 'x-proto-key': key, ...(raw ? { 'content-type': 'image/jpeg' } : body ? { 'content-type': 'application/json' } : {}) }, body: raw || (body && JSON.stringify(body)) });
  if (!res.ok) { const e = new Error('api'); e.status = res.status; e.code = (await res.json().catch(() => ({}))).error; throw e; }
  return res;
}
export const why = (e) => ({ 401: 'This link no longer works. Ask Jen for a new one.', 429: 'Too many at once. Try again in an hour.', 507: 'No room for more pictures. Send it without one.' }[e.status] || 'Not sent. Check your signal and try again.');

// ---- Comments ----
let items = [];
export const comments = () => items.filter((c) => c.kind === 'comment');
export async function load() {
  if (!canSend) return;
  items = (await (await api('feedback')).json()).items;
  document.dispatchEvent(new CustomEvent('proto:comments'));
}
const common = () => ({ version: VERSION, viewport: `${innerWidth}x${innerHeight}`, device: navigator.userAgent, author: author() });
export async function sendComment(c) {
  await api('feedback', { method: 'POST', body: { kind: 'comment', ...common(), ...c } });
  await load().catch(() => {});
}
export async function sendReply(id, text, replyId) {
  await api(`feedback/${id}/reply`, { method: 'POST', body: { id: replyId, text, author: author() } });
  await load().catch(() => {});
}
export async function pictureUrl(id) { return URL.createObjectURL(await (await api(`photo/${id}`)).blob()); }

// ---- Answers and phone-check results: one per question or check, per phone ----
// Each is { value, text, at, sent }. `text` is what the store keeps.
export const saved = (kind) => get(kind, {});
export async function keep(kind, id, value, text) {
  const all = saved(kind);
  all[id] = { value, text, at: Date.now(), sent: false };
  put(kind, all);
  await sendWaiting().catch(() => {});
  return saved(kind)[id].sent;
}
let sending = null;
export function sendWaiting() {
  if (!canSend) return Promise.resolve();
  sending ||= (async () => {
    for (const [kind, one, screen] of [['answers', 'answer', 'questions'], ['checks', 'check', 'phone-check']]) {
      for (const [id, a] of Object.entries(saved(kind))) {
        if (a.sent) continue;
        await api('feedback', { method: 'POST', body: { kind: one, id: `${one}.${id}.${phone}`, screen, target: `${screen}.${id}`, text: a.text, ...common() } });
        const now = saved(kind);
        if (now[id]?.at === a.at) { now[id].sent = true; put(kind, now); }
      }
    }
  })().finally(() => { sending = null; });
  return sending;
}
if (canSend) { load().catch(() => {}); sendWaiting().catch(() => {}); addEventListener('online', () => sendWaiting().catch(() => {})); }
