// Lookups and rules on the sample data: balances from the ledger, the time estimate, and the
// calendar checks for a new or moved appointment, and Checkout's payment methods.
// Plan: §5.1 (estimate), §5.4 (checks), §11.1 (balance), §26.4 (methods).
import { state } from './state.js';
import { money, monDay, time, length } from './fmt.js';
import { esc } from './ui.js';

const D = () => state.data;
export const client = (id) => D().clients.find((c) => c.id === id);
export const service = (id) => D().services.find((s) => s.id === id);
export const loc = (id) => D().locations.find((l) => l.id === id);
export const appt = (id) => D().appointments.find((a) => a.id === id);

export function guardianOf(c) {
  return c?.guardians?.length ? client(c.guardians[0]) : null;
}

export const charges = (a) => a.items.reduce((s, [, p]) => s + p, 0);
export const tipOf = (a) => D().tips[a.id] || 0;
export const paymentsFor = (a) => D().payments.filter((t) => t.appt === a.id && t.status === 'recorded');
export function paid(a) {
  return paymentsFor(a).reduce((s, t) => s + (t.type === 'refund' ? -t.amount : t.type === 'deposit_forfeit' ? 0 : t.amount), 0);
}
export const depositRow = (a) => paymentsFor(a).find((t) => t.type === 'deposit');
export const isCancelled = (a) => a.status.startsWith('cancel');
// A cancelled visit owes nothing: a kept deposit is earned, a refunded one is returned.
export const balance = (a) => (isCancelled(a) ? 0 : Math.round((charges(a) + tipOf(a) - paid(a)) * 100) / 100);

// The money sentence under the amount rows (§11.1).
export function moneySentence(a) {
  const dep = depositRow(a);
  const bal = balance(a);
  const parts = [];
  if (isCancelled(a)) {
    const rows = paymentsFor(a);
    if (!dep) return 'Cancelled; nothing recorded.';
    if (rows.some((t) => t.type === 'refund')) return `Cancelled; ${money(dep.amount)} deposit refunded.`;
    return `Cancelled; ${money(dep.amount)} deposit kept.`;
  }
  if (dep) parts.push(`${money(dep.amount)} deposit recorded ${monDay(dep.day)}, applied to this visit`);
  else parts.push('No deposit recorded');
  if (bal > 0) parts.push(`${money(bal)} still owed`);
  else if (bal < 0) parts.push(`${money(-bal)} overpaid`);
  else parts.push('nothing owed');
  return parts.join('; ') + '.';
}

// §5.1, for one service with its options and add-ons. New clients add the consult buffer.
export const CONSULT_BUFFER = 15;
export function estimate({ serviceId, size, len, addons = [], isNew = false }) {
  const s = service(serviceId);
  if (!s) return { minutes: 0, price: 0, packs: 0 };
  const sz = s.sizes.find((o) => o[0] === size) || [, 0, 0, 0];
  const ln = s.lengths.find((o) => o[0] === len) || [, 0, 0, 0];
  const ad = s.addons.filter((o) => addons.includes(o[0]));
  const minutes = s.minutes + sz[1] + ln[1] + ad.reduce((t, o) => t + o[2], 0) + (isNew ? CONSULT_BUFFER : 0);
  const price = s.price + sz[2] + ln[2] + ad.reduce((t, o) => t + o[3], 0);
  const packs = s.hair === 'none' ? 0 : 1 + sz[3] + ln[3];
  return { minutes, price, packs };
}

// §5.4 checks for her own entries. Returns warnings she may override with a reason.
export function checks({ day, start, minutes, locId, ignoreId }) {
  const out = [];
  const L = loc(locId);
  const end = start + minutes;
  const dow = new Date(day + 'T12:00').getDay();
  if (L) {
    if (!L.days.includes(dow)) out.push(`${L.name} is closed that day`);
    else if (start < L.open[0] || end > L.open[1]) out.push(`Outside ${L.name} hours (${time(L.open[0])} – ${time(L.open[1])})`);
  }
  for (const a of D().appointments) {
    if (a.id === ignoreId || a.day !== day || a.status.startsWith('cancel')) continue;
    const L2 = loc(a.loc);
    const pad = L2 ? L2.cleanup : 0;
    const padBefore = L ? L.setup : 0;
    if (start - padBefore < a.start + a.minutes + pad && end > a.start) {
      out.push(`Overlaps ${client(a.client).name}, ${time(a.start)} – ${time(a.start + a.minutes)}, with setup and cleanup`);
    }
  }
  for (const b of D().blocks) {
    if (!b.every && b.day !== day) continue;
    if (start < b.start + b.minutes && end > b.start) out.push(`Overlaps ${b.label}, ${time(b.start)} – ${time(b.start + b.minutes)}`);
  }
  for (const h of D().holds) {
    if (h.day !== day) continue;
    if (start < h.start + h.minutes && end > h.start) out.push(`Overlaps a hold for ${client(h.client).name}'s request`);
  }
  if (minutes > 8 * 60) out.push(`Over the 8-hour limit (Sample): ${length(minutes)}`);
  return out;
}

export function runningLate(a, todayKey, nowMin) {
  return a.day === todayKey && a.status === 'confirmed' && !a.actualStart && nowMin > a.start + 10;
}

// Checkout's method choices (§26.4): her methods that are on, in her order, then gift card;
// her methods that are off under "Other methods", so an old way of paying can still be recorded.
// `keep` adds a method a row already has (a voided row re-entered) if it's no longer listed.
export function methodOptions(selected = '', keep = '') {
  const list = D().payMethods || [];
  const on = [...list.filter((m) => m.on).map((m) => m.label), 'Gift card'];
  const off = list.filter((m) => !m.on).map((m) => m.label);
  if (keep && !on.includes(keep) && !off.includes(keep)) off.push(keep);
  const opt = (m) => `<option ${m === selected ? 'selected' : ''}>${esc(m)}</option>`;
  return on.map(opt).join('') + (off.length ? `<optgroup label="Other methods">${off.map(opt).join('')}</optgroup>` : '');
}
export const firstMethod = () => (D().payMethods || []).find((m) => m.on)?.label || 'Gift card';

export const HAIR_SOURCE = { own: "Client's own hair", client: 'Client bringing hair', stylist: 'I provide it', none: 'No hair needed' };
export const HAIR_SHORT = { own: 'Natural', client: 'Bringing', stylist: 'Provided', none: 'None' };
