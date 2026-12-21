// Booking's rules, apart from its screens: the draft a client fills in, what she can choose at each
// location, the running estimate, the times that fit, and Send, which turns the draft into a request
// with its hold in the stylist's Requests.
// Plan: §6.2 (steps), §6.4 (holds), §5.1 (estimate), §5.4 (checks), §3.9 (families), decisions 60–66.
import { state } from './state.js';
import { addDays, fromKey, nowMinutes } from './fmt.js';
import { service, client, estimate, checks, requestEstimate, providesHair, FORMS, PACK_PRICE } from './model.js';

export const AGES = ['Under 5', '5–12', '13–17', '18 or over'];
export const ADULT = AGES[3];
export const SLOTS = [['front', 'Front'], ['back', 'Back'], ['sides', 'Sides'], ['edges', 'Edges']];
export const DAYS_AHEAD = 28;
const UNKNOWN_HOLDS = 3; // §6.4: holds from people who aren't clients yet

// ---- What can be booked ----
export const publicServices = (locId = '') => state.data.services.filter((s) => s.public && s.active && !s.archived
  && state.data.locations.some((l) => s.locs.includes(l.id) && (!locId || l.id === locId)));
export const bookLocs = () => state.data.locations.filter((l) => publicServices(l.id).length);

// ---- The draft ----
export function newPerson(who = 'other', name = '', age = '') {
  return { id: `p${Math.random().toString(36).slice(2, 9)}`, who, name, age, service: '', size: '', len: '', addons: [], hair: '', link: '', pics: {}, bring: '', inspo: [], answers: {} };
}
function newDraft() {
  const v = { hat: state.hat, loc: '', been: '', whoFor: '', people: [], sets: {}, at: 0, day: '', start: null, week: 0, name: '', phone: '', email: '', agree: false, errs: {}, sent: '' };
  if (state.hat === 'parent') {
    Object.assign(v, { been: 'yes', whoFor: 'several', name: 'Jasmine Carter', phone: '(555) 010-0141', email: 'jasmine@example.com',
      people: [newPerson('me'), newPerson('other', 'Alicia', '5–12'), newPerson('other', 'Daniel', '5–12')] });
  }
  return v;
}
// The draft being filled in, kept true to her menu and locations as they are now.
export function draft() {
  if (!state.book || state.book.hat !== state.hat) state.book = newDraft();
  const v = state.book, locs = bookLocs();
  if (v.sent) return v;
  if (!locs.some((l) => l.id === v.loc)) v.loc = locs.length === 1 ? locs[0].id : '';
  for (const p of v.people) {
    const s = service(p.service);
    if (!s || !publicServices(v.loc).includes(s)) { if (p.service) Object.assign(p, { service: '', size: '', len: '', addons: [], hair: '' }); continue; }
    if (p.size && !s.sizes.some((x) => x[0] === p.size)) p.size = '';
    if (p.len && !lengthsFor(s, p.size).some((x) => x[0] === p.len)) p.len = '';
    p.addons = p.addons.filter((id) => s.addons.some((a) => a[0] === id));
    if (s.hair === 'none') p.hair = 'own';
    else if (s.hair === 'required' && !providesHair()) p.hair = 'client'; // nothing to choose
    else if ((s.hair === 'required' && p.hair === 'own') || (p.hair === 'stylist' && !providesHair())) p.hair = '';
  }
  v.at = Math.min(v.at, Math.max(0, v.people.length - 1));
  if (!v.sent && v.start != null && !slotsOn(v, v.day).includes(v.start)) v.start = null;
  return v;
}
export const clearDraft = () => { state.book = null; };
// Book tapped on a service (or on the page): the draft starts with it filled in.
export function startWith(serviceId = '') {
  if (state.book?.sent) clearDraft();
  const v = draft(), s = service(serviceId);
  if (!s) return;
  if (!s.locs.includes(v.loc)) { const fits = bookLocs().filter((l) => s.locs.includes(l.id)); v.loc = fits.length === 1 ? fits[0].id : ''; }
  if (!v.people.length) { v.whoFor = 'me'; v.people = [newPerson('me')]; }
  if (v.people[v.at].service !== s.id) Object.assign(v.people[v.at], { service: s.id, size: '', len: '', addons: [], hair: '' });
}

export const personName = (v, p, i) => (p.who === 'me' ? 'Me' : p.name.trim() || (v.whoFor === 'child' ? 'My child' : `Person ${i + 1}`));
export const isChild = (p) => p.who !== 'me' && p.age !== ADULT;
// Lengths she still offers for the chosen size (she can take single combinations off the grid).
export const lengthsFor = (s, size) => s.lengths.filter((l) => !s.sizes.length || !size || s.grid[`${size}|${l[0]}`]);
const isNew = (v, p) => p.isNew ?? v.been === 'no';
export const consultFirst = (v, p) => { const c = service(p.service)?.consult; return c === 'always' || (c === 'new_client' && isNew(v, p)); };

// ---- The running estimate (§5.1), as ranges ----
export function personEst(v, p) {
  const e = estimate({ serviceId: p.service, size: p.size, len: p.len, addons: p.addons, isNew: isNew(v, p) });
  const hair = p.hair === 'stylist' ? e.packs * PACK_PRICE : 0;
  return { ...e, hair, price: e.price + hair };
}
export function total(v) {
  const parts = v.people.filter((p) => p.service).map((p) => personEst(v, p));
  const minutes = parts.reduce((t, x) => t + x.minutes, 0), price = parts.reduce((t, x) => t + x.price, 0);
  return { minutes, price, high: Math.ceil((price * 1.1) / 5) * 5, most: Math.max(minutes + 15, Math.ceil((minutes * 1.1) / 30) * 30) };
}
export const depositOf = (people) => people.reduce((t, p) => t + (service(p.service)?.deposit || 0), 0);

// ---- Times that fit, from tomorrow ----
export function slotsOn(v, day) {
  const L = state.data.locations.find((l) => l.id === v.loc);
  const h = L && day && L.hours[fromKey(day).getDay()], { minutes } = total(v);
  if (!h || !minutes || day <= state.data.today) return [];
  const out = [];
  // A new request replaces this visitor's earlier hold, so that hold doesn't block her own times.
  const mine = visitorHold(v);
  for (let t = h[0]; t + minutes <= h[1]; t += 30) if (!checks({ day, start: t, minutes, locId: v.loc, ignoreHold: mine?.request }).length) out.push(t);
  return out;
}
export const bookDays = () => Array.from({ length: DAYS_AHEAD }, (_, i) => addDays(state.data.today, i + 1));

// ---- Forms she may answer (decision 63: offered to everyone, never required) ----
export function formsFor(v, p) {
  const s = service(p.service), out = [];
  if (isChild(p)) out.push('minor');
  else if (isNew(v, p)) out.push('new');
  if (s?.chemical) out.push('chemical');
  else if (s?.category === 'Braids') out.push('braiding');
  else if (s?.category === 'Installs') out.push('install');
  return out.length ? out : ['big'];
}

// ---- What's missing on each step: { key: message }, person keys as key:index ----
export function missing1(v) {
  const e = {};
  if (!v.loc) e.loc = 'Choose a location.';
  if (!v.been) e.been = 'Choose Yes or No.';
  if (!v.whoFor) e.who = 'Choose who it’s for.';
  if (v.whoFor === 'several' && !v.people.some((p) => p.who !== 'me')) e.who = 'Add another person.';
  v.people.forEach((p, i) => {
    if (p.who !== 'me') { if (!p.name.trim()) e[`name:${i}`] = 'Enter a name.'; if (!p.age) e[`age:${i}`] = 'Choose an age.'; }
    const s = service(p.service);
    if (!s) e[`service:${i}`] = 'Choose a service.';
    else {
      if (s.sizes.length && !p.size) e[`size:${i}`] = 'Choose a size.';
      if (s.lengths.length && !p.len) e[`len:${i}`] = 'Choose a length.';
    }
  });
  return e;
}
export function missing2(v) {
  const e = {};
  v.people.forEach((p, i) => { if (!p.hair) e[`hair:${i}`] = 'Choose where the hair comes from.'; });
  return e;
}
export function missing3(v) {
  const e = {};
  if (v.start == null) e.time = 'Choose a time.';
  if (!v.name.trim()) e.name = 'Enter your name.';
  if (digits(v.phone).length !== 10) e.phone = 'Enter a 10-digit phone number, like (555) 010-0123.';
  if (v.email.trim() && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v.email.trim())) e.email = 'Enter an email like name@example.com, or leave it blank.';
  if (policies().length && !v.agree) e.agree = 'Agree to the policies to send your request.';
  return e;
}
export const policies = () => state.data.stylist.page.policies.split('\n').map((x) => x.trim()).filter(Boolean);

// ---- Send (§6.2, §6.4) ----
const digits = (s) => String(s || '').replace(/\D/g, '').replace(/^1(?=\d{10}$)/, '');
const known = (phone) => (digits(phone).length === 10 ? state.data.clients.find((c) => !c.minor && digits(c.phone) === digits(phone)) : null);
const visitorHold = (v) => { const c = known(v.phone); return c && state.data.holds.find((h) => h.client === c.id); };

// Returns {} once sent, or what to show: a blocked number (decision 65), or a time that no longer fits.
export function send(v) {
  if (state.data.clients.some((c) => (c.blockedNumber || c.status === 'blocked') && digits(c.phone) === digits(v.phone))) return { send: `${state.data.stylist.business} can’t take this request online.` };
  const D = state.data, stamp = Date.now();
  const before = JSON.stringify([D.clients, D.forms, D.requests, D.holds]);
  let n = 0;
  // Someone new joins her Clients only when she confirms (§3.9), so they're `pending` until then.
  const add = (o) => { const c = { id: `c${stamp}${n++}`, photo: '', phone: '', email: '', status: 'new', since: new Date().getFullYear(), contactBy: 'text', marketingOk: false, pronouns: '', birthday: '', referredBy: '', tags: [], notes: '', hair: null, minor: false, pending: true, ...o }; D.clients.push(c); return c; };
  const me = known(v.phone) || add({ name: v.name.trim(), phone: v.phone.trim(), email: v.email.trim() });
  const who = v.people.map((p) => {
    if (p.who === 'me') return me;
    const name = p.name.trim(), low = name.toLowerCase();
    const kid = isChild(p) && (me.children || []).map(client).find((c) => c && [c.name.toLowerCase(), c.name.toLowerCase().split(' ')[0]].includes(low));
    if (kid) return kid;
    if (!isChild(p)) return add({ name });
    const c = add({ name, minor: true, age: p.age, guardians: [me.id], primary: me.id });
    me.children = [...(me.children || []), c.id];
    return c;
  });
  const forms = [];
  v.people.forEach((p, i) => formsFor(v, p).forEach((t) => {
    const a = (p.answers[t] || []).map((x) => x.trim());
    if (!a.some(Boolean)) return;
    const f = { id: `f${stamp}${forms.length}`, client: who[i].id, template: t, day: D.today, by: me.id, answers: FORMS[t].q.map((_, k) => a[k] || ''), followUp: '' };
    D.forms.push(f);
    forms.push(f.id);
  }));
  const r = { id: `r${stamp}`, status: 'requested', from: me.id, kind: me.status === 'new' ? 'new' : 'returning', sent: [D.today, nowMinutes()], loc: v.loc, cameFrom: 'Her page', hold: '',
    people: v.people.map((p, i) => ({ client: who[i].id, service: p.service, size: p.size, len: p.len, addons: [...p.addons], hair: p.hair, packs: p.hair === 'own' ? '' : personEst(v, p).packs })),
    times: [[v.day, v.start]],
    photos: { current: v.people.flatMap((p) => SLOTS.map(([k]) => p.pics[k]).filter(Boolean)), bring: v.people.filter((p) => p.hair === 'client').map((p) => p.bring).filter(Boolean), inspo: v.people.flatMap((p) => p.inspo) },
    hairLink: v.people.filter((p) => p.hair === 'client').map((p) => p.link.trim()).filter(Boolean).join(' '),
    form: forms[0] || '', forms, note: '',
    needsConsult: v.people.some((p, i) => { const c = service(p.service).consult; return c === 'always' || (c === 'new_client' && who[i].status === 'new'); }) };
  // Her records decide who's new, so the length can differ from what was shown: check the time again.
  const { minutes } = requestEstimate(r), mine = D.holds.find((h) => h.client === me.id);
  if (checks({ day: v.day, start: v.start, minutes, locId: v.loc, ignoreHold: mine?.request }).length) {
    v.people.forEach((p, i) => { p.isNew = who[i].status === 'new'; });
    [D.clients, D.forms, D.requests, D.holds] = JSON.parse(before);
    v.start = null;
    return { time: 'That time isn’t available anymore. Choose another.' };
  }
  // One hold per visitor: the new one replaces the earlier one.
  D.holds = D.holds.filter((h) => h.client !== me.id);
  D.requests.filter((x) => x.from === me.id).forEach((x) => { x.hold = ''; });
  const strangers = D.holds.filter((h) => client(h.client)?.status === 'new').length;
  if (me.status !== 'new' || strangers < UNKNOWN_HOLDS) {
    r.hold = `h${stamp}`;
    D.holds.push({ id: r.hold, request: r.id, client: me.id, service: r.people[0].service, loc: v.loc, day: v.day, start: v.start, minutes, expiresDay: addDays(D.today, 1), expiresAt: nowMinutes() });
  }
  D.requests.unshift(r);
  v.sent = r.id;
  return {};
}
