// Lookups and rules on the sample data: balances from the ledger, the time estimate, and the
// calendar checks for a new or moved appointment, and Checkout's payment methods.
// Plan: §5.1 (estimate), §5.4 (checks), §11.1 (balance), §26.4 (methods).
import { state } from './state.js';
import { money, monDay, time, length, shortDate, fromKey, addDays } from './fmt.js';
import { esc } from './ui.js';

const D = () => state.data;
export const client = (id) => D().clients.find((c) => c.id === id);
export const service = (id) => D().services.find((s) => s.id === id);
// A deleted location stays in oldLocations, so past visits keep its name (decision 53).
export const loc = (id) => D().locations.find((l) => l.id === id) || (D().oldLocations || []).find((l) => l.id === id);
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

// The size × length grid cell (+minutes, +price, full number of packs) for a combination; no packs number ('')
// when none is chosen or she left it blank (decision 68).
export function cell(s, size = '', len = '') {
  const g = s.grid || {};
  return g[`${size}|${len}`] || g[`${size}|`] || g[`|${len}`] || [0, 0, ''];
}
export const packText = (n) => (n ? `${n} pack${+n === 1 ? '' : 's'}` : '');
export const hairLine = (n) => (n ? `Hair (${packText(n)})` : 'Hair');

// §5.1, for one service with its options and add-ons. New clients add the consult buffer.
export const CONSULT_BUFFER = 15;
export function estimate({ serviceId, size, len, addons = [], isNew = false }) {
  const s = service(serviceId);
  if (!s) return { minutes: 0, price: 0, packs: '' };
  const [gm, gp, gh] = cell(s, size, len);
  const ad = s.addons.filter((o) => addons.includes(o[0]));
  const minutes = s.minutes + gm + ad.reduce((t, o) => t + o[2], 0) + (isNew ? CONSULT_BUFFER : 0);
  const price = s.price + gp + ad.reduce((t, o) => t + o[3], 0);
  const packs = s.hair === 'none' ? '' : (Object.keys(s.grid || {}).length ? gh : s.packs) || '';
  return { minutes, price, packs };
}

// §5.4 checks for her own entries. Returns warnings she may override with a reason.
export function checks({ day, start, minutes, locId, ignoreId, ignoreHold }) {
  const out = [];
  const L = loc(locId);
  const end = start + minutes;
  const dow = new Date(day + 'T12:00').getDay();
  if (L) {
    const h = L.hours[dow];
    if (!h) out.push(`${L.name} is closed that day`);
    else if (start < h[0] || end > h[1]) out.push(`Outside ${L.name} hours (${time(h[0])} – ${time(h[1])})`);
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
    if (b.every ? !(b.days || []).includes(dow) || (b.loc && b.loc !== locId) : b.day !== day) continue;
    if (start < b.start + b.minutes && end > b.start) out.push(`Overlaps ${b.label}, ${time(b.start)} – ${time(b.start + b.minutes)}`);
  }
  for (const h of D().holds) {
    if (h.day !== day || h.request === ignoreHold) continue;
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
// Hair sources she can choose: "I provide it" only while her setting is on, or on a visit that already has it.
export const providesHair = () => !!D().settings.providesHair;
export const hairSources = (keep = '') => Object.entries(HAIR_SOURCE).filter(([k]) => k !== 'stylist' || providesHair() || keep === 'stylist');
export const HAIR_SHORT = { own: 'Natural', client: 'Bringing', stylist: 'Provided', none: 'None' };

// ---- Counts on Today and the Requests tab (§2.4, §6, §9.3) ----
export function counts() {
  const d = D();
  return {
    requests: d.requests.filter((r) => r.status === 'requested').length,
    toSend: d.outbox.filter((o) => o.status === 'waiting' || o.status === 'opened').length,
    notSent: d.drafts.length,
  };
}

// ---- Client summary (§8.2) ----
const isVisit = (a) => a.status === 'done';
export const visitsOf = (c) => D().appointments.filter((a) => a.client === c.id && isVisit(a)).sort((a, b) => (a.day < b.day ? 1 : -1));
export const nextOf = (c) => D().appointments.filter((a) => a.client === c.id && a.status === 'confirmed' && a.day >= D().today).sort((a, b) => (a.day + a.start > b.day + b.start ? 1 : -1))[0];
export const lastOf = (c) => visitsOf(c)[0];
export function spentBy(c) {
  return D().payments.filter((t) => t.status === 'recorded' && t.client === c.id && t.type !== 'write_off')
    .reduce((s, t) => s + (t.type === 'refund' ? -t.amount : t.type === 'deposit_forfeit' ? 0 : t.amount), 0);
}
export function typicalReturn(c) {
  const v = visitsOf(c).map((a) => +fromKey(a.day));
  if (v.length < 2) return null;
  const gaps = v.slice(1).map((t, i) => (v[i] - t) / 864e5);
  return Math.round(gaps.reduce((s, g) => s + g, 0) / gaps.length / 7);
}
export const clientBalance = (c) => Math.round(visitsOf(c).reduce((s, a) => s + balance(a), 0) * 100) / 100;
export function family(c) {
  if (c.minor) {
    const gs = (c.guardians || []).map(client).filter(Boolean);
    return { guardians: gs, children: [] };
  }
  return { guardians: [], children: (c.children || []).map(client).filter((k) => k && !k.pending) };
}
// Everyone whose balance counts toward this person's family balance.
export function familyOf(c) {
  const g = c.minor ? guardianOf(c) : c;
  if (!g) return [c];
  return [g, ...(g.children || []).map(client).filter(Boolean)];
}
export const familyBalance = (c) => familyOf(c).reduce((s, x) => s + clientBalance(x), 0);
export function overdue(c) {
  const last = lastOf(c);
  if (!last || nextOf(c)) return false;
  const s = service(last.service);
  return s && fromKey(last.day) < fromKey(addDays(D().today, -s.rebook));
}
export const STATUS_WORD = { new: 'New', regular: 'Regular', blocked: 'Blocked', closed: 'Closed' };
export const initials = (name) => name.split(/\s+/).map((w) => w[0] || '').join('').slice(0, 2).toUpperCase();

// ---- Built-in consultation forms (§4 FormTemplate). The questions are samples. ----
export const FORMS = {
  new: { name: 'New client', q: ['What are your hair goals?', 'Any scalp conditions?', 'Medications that affect your hair or scalp?', 'How do you style day to day?'] },
  chemical: { name: 'Chemical', q: ['Last chemical service, and when', 'Any reaction to color, relaxer or perm?', 'Allergies or sensitivities', 'Agree to a patch test first?'] },
  install: { name: 'Install', q: ['Hair you are bringing (brand, length, packs)', 'Leave-out?', 'Sensitive to tension?', 'How long do you keep an install in?'] },
  braiding: { name: 'Braiding', q: ['Size and length you want', 'Tender-headed?', 'Any thinning or traction areas?', 'How long do you keep braids in?'] },
  big: { name: 'Big change', q: ['What change are you after?', 'Okay with a cut to get there?', 'Anything you never want again?', 'Photos of what you want?'] },
  minor: { name: 'Minor', q: ['Guardian name', 'Guardian at the visit?', 'Allergies or sensitivities', 'Okay to take photos for records?'] },
};
export const formsOf = (c) => D().forms.filter((f) => f.client === c.id).sort((a, b) => (a.day < b.day ? 1 : -1));

// ---- Requests (§5.3, §6) ----
// Someone new from a booking is `pending`, and out of her Clients, until she confirms (§3.9).
export const request = (id) => D().requests.find((r) => r.id === id);
export const holdOf = (r) => D().holds.find((h) => h.id === r.hold);
export function requestEstimate(r) {
  const parts = r.people.map((p) => {
    const c = client(p.client);
    const e = estimate({ serviceId: p.service, size: p.size, len: p.len, addons: p.addons, isNew: c?.status === 'new' });
    const hair = p.hair === 'stylist' ? p.packs * PACK_PRICE : 0;
    return { ...e, hair, price: e.price + hair };
  });
  const minutes = parts.reduce((s, x) => s + x.minutes, 0) + (r.addMinutes || 0);
  const price = r.price ?? parts.reduce((s, x) => s + x.price, 0);
  // The range rounds up to the next $5 above 10% more (a sample rule until Tiff answers §22 #11).
  return { parts, minutes, price, high: Math.ceil((price * 1.1) / 5) * 5 };
}
export const PACK_PRICE = 12; // Sample

// ---- Payment methods written out (§26.2, §26.3) ----
export function methodText(m, amount) {
  const a = amount ? String(amount) : '';
  switch (m.kind) {
    case 'cash_app': return `Cash App: https://cash.app/${encodeURIComponent(m.handle)}${a ? `/${a}` : ''}`;
    case 'venmo': return `Venmo: https://venmo.com/${encodeURIComponent(m.handle)}${a ? `?txn=pay&amount=${a}` : ''}`;
    case 'paypal': return `PayPal: https://paypal.me/${encodeURIComponent(m.handle)}${a ? `/${a}` : ''}`;
    case 'zelle': return `Zelle: ${m.handle}`;
    case 'apple_cash': return `Apple Cash: ${m.handle}`;
    default: return `${m.label}${m.instructions ? ` (${m.instructions})` : ''}`;
  }
}
export function methodsText(forDeposit, amount) {
  return (D().payMethods || []).filter((m) => m.on && (forDeposit ? m.deposits : m.visit)).map((m) => methodText(m, amount)).join('; ');
}
// Each kind's handle rule (§26.2). Returns an error to show, or ''.
export function checkHandle(kind, h) {
  const v = String(h || '').trim();
  if (kind === 'cash' || kind === 'other') return '';
  if (!v) return 'Enter your details for this method.';
  if (kind === 'cash_app') return /^\$[A-Za-z][A-Za-z0-9_-]{0,19}$/.test(v) ? '' : 'A cashtag starts with $, then letters or numbers, like $YourName.';
  if (kind === 'venmo') return /^[A-Za-z0-9_-]{5,30}$/.test(v) ? '' : 'A Venmo username has no spaces or @, like Your-Name.';
  if (kind === 'paypal') return /^[A-Za-z0-9]{1,20}$/.test(v) ? '' : 'A PayPal.Me name is letters and numbers, like YourName.';
  return /^(\+?[\d ()-]{10,})$|^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v) ? '' : 'Enter the phone number or email this method uses.';
}
export const KIND_LABEL = { cash: 'Cash', cash_app: 'Cash App', venmo: 'Venmo', zelle: 'Zelle', apple_cash: 'Apple Cash', paypal: 'PayPal', other: 'Other' };

// ---- Message templates (§9.2) ----
export const TEMPLATE_KINDS = [
  ['confirm', 'Confirmation'], ['depositAsk', 'Deposit request'], ['deposit', 'Deposit received'], ['photos', 'Photos of your hair, please'],
  ['remind48', '48-hour reminder'], ['late', 'Running late'], ['moved', 'Rescheduled'], ['cancelled', 'Cancelled'],
  ['aftercare', 'Aftercare'], ['rebook', 'Rebook nudge'], ['opening', 'A slot opened'],
];
export const PLACEHOLDERS = ['first_name', 'for_name', 'date', 'time', 'length', 'location', 'deposit', 'prep', 'hair_needed', 'aftercare', 'payment_methods'];
// Where the address may show (§7.1): before release, only the area.
export function locationText(L, a) {
  if (!L) return '';
  if (L.release === 'public') return `${L.name}, ${L.address}`;
  const dep = a && depositRow(a);
  const confirmed = a && a.status === 'confirmed';
  let open = false;
  if (L.release === 'on_confirm') open = !!confirmed;
  else if (L.release === 'on_deposit') open = !!(confirmed && dep);
  else if (L.release === 'hours_before' && confirmed) {
    const startMs = +fromKey(a.day) + a.start * 6e4;
    open = startMs - Date.now() <= L.releaseHours * 36e5;
  }
  return open ? `${L.name}, ${L.address}` : `${L.name} (${L.area})`;
}
export function fill(text, { to, about, a, kind } = {}) {
  const d = D();
  const forClient = about || to;
  const s = a ? service(a.service) : null;
  const dep = s?.deposit || 0;
  const map = {
    first_name: (to?.name || '').split(' ')[0],
    for_name: forClient ? forClient.name.split(' ')[0] : '',
    date: a ? shortDate(a.day) : '',
    time: a ? time(a.start) : '',
    length: a ? length(a.minutes) : '',
    location: a ? locationText(loc(a.loc), a) : '',
    deposit: dep ? money(dep) : 'none',
    prep: s ? s.prep.join(', ') : '',
    hair_needed: a ? (HAIR_SOURCE[a.hairSource] || '') : '',
    aftercare: s?.aftercare || '',
    // Nothing to pay before the visit when the service takes no deposit.
    payment_methods: kind !== 'visit' && !dep ? '' : methodsText(kind !== 'visit', dep || ''),
  };
  return text.replace(/\{(\w+)\}/g, (m, k) => (k in map ? map[k] : m));
}

// The nearest times that pass every check (§5.3 Adjust time, §6.4): the same location, 30-minute steps,
// from tomorrow up to two weeks after the asked-for day, closest to the asked-for time first.
export function nearestTimes({ day, start, minutes, locId, ignoreHold, n = 3 }) {
  const L = loc(locId);
  const want = +fromKey(day) + start * 6e4;
  const out = [];
  for (let k = 1; k <= 30; k++) {
    const dk = addDays(D().today, k);
    const h = L.hours[fromKey(dk).getDay()];
    if (!h) continue;
    for (let t = h[0]; t + minutes <= h[1]; t += 30) {
      if (!checks({ day: dk, start: t, minutes, locId, ignoreHold }).length) out.push([dk, t, Math.abs(+fromKey(dk) + t * 6e4 - want)]);
    }
  }
  return out.sort((a, b) => a[2] - b[2]).slice(0, n).sort((a, b) => (a[0] + String(a[1]).padStart(4, '0') > b[0] + String(b[1]).padStart(4, '0') ? 1 : -1));
}

// What no longer fits a booked visit or a waiting request after she changes her menu, hours or blocks
// (decision 57): a size/length or add-on gone, the service no longer at that location, outside hours, a block.
function fitNotes({ serviceId, size, len, addons = [], locId, day, start, minutes, ignoreId }) {
  const out = [];
  const s = service(serviceId), L = loc(locId);
  if (s) {
    if (Object.keys(s.grid || {}).length && (size || len) && !s.grid[`${size || ''}|${len || ''}`]) out.push(`${[size, len].filter(Boolean).join(' ')} is no longer on your menu`);
    addons.filter((id) => !(s.addons || []).some((o) => o[0] === id)).forEach(() => out.push('An add-on is no longer on your menu'));
    if (s.locs && L && !s.locs.includes(L.id)) out.push(`${s.name} is no longer offered at ${L.name}`);
  }
  if (day != null) out.push(...checks({ day, start, minutes, locId, ignoreId, ignoreHold: '§' }).filter((t) => !t.startsWith('Overlaps a hold') && !t.startsWith('Over the') && !/^Overlaps .*, with setup and cleanup$/.test(t)));
  return out;
}
export const apptNotes = (a) => fitNotes({ serviceId: a.service, size: a.size, len: a.length, addons: a.addons, locId: a.loc, day: a.day, start: a.start, minutes: a.minutes, ignoreId: a.id });
export function requestNotes(r) {
  const e = requestEstimate(r);
  return [...new Set([...r.people.flatMap((x) => fitNotes({ serviceId: x.service, size: x.size, len: x.len, addons: x.addons, locId: r.loc })),
    ...(r.times.length ? fitNotes({ locId: r.loc, day: r.times[0][0], start: r.times[0][1], minutes: e.minutes }) : [])])];
}
// Booked visits and waiting requests that gained a note between two snapshots: notesNow() before, then after.
export function notesNow() {
  const d = D(), m = {};
  d.appointments.filter((a) => a.status === 'confirmed' && a.day >= d.today).forEach((a) => { m[a.id] = apptNotes(a).join('|'); });
  d.requests.filter((r) => r.status === 'requested').forEach((r) => { m[r.id] = requestNotes(r).join('|'); });
  return m;
}
export function newlyAffected(before) {
  const after = notesNow(), d = D();
  const grew = (id) => after[id] && after[id] !== (before[id] || '');
  return { appts: d.appointments.filter((a) => grew(a.id)), reqs: d.requests.filter((r) => grew(r.id)) };
}
