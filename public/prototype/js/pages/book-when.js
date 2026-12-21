// S30 Book 3, when: times that fit at the chosen location, name and phone (email optional), policies
// and Send request; then "Request sent" with what was asked for, her deposit and the methods she takes
// deposits by, as details only (no Pay buttons before she confirms).
// Plan: §18.3 S30, §6.2, §6.4, §26.3, decisions 41, 42.
import { icon, esc, toast, SAMPLE } from '../ui.js';
import { go, redraw } from '../main.js';
import { state } from '../state.js';
import { addDays, dow, fromKey, longDate, monDay, money, range, shortDate, time } from '../fmt.js';
import { loc, request, requestEstimate, client, locationText } from '../model.js';
import { draft, total, slotsOn, bookDays, policies, depositOf, missing1, missing2, missing3, send, clearDraft, DAYS_AHEAD } from '../booking.js';
import { personLine } from './requests.js';
import { heroTop } from './public.js';
import { frame, sec, err, again, advance } from './book-parts.js';

function timesBody(v) {
  const days = bookDays(), open = days.filter((d) => slotsOn(v, d).length), who = esc(state.data.stylist.name);
  if (!open.length) return `<p>No times in the next four weeks</p><button class="btn o sm" data-act="text" data-fb="book.text">${icon('phone')}Text ${who}</button>`;
  if (!open.includes(v.day)) { v.day = open[0]; v.week = Math.floor(days.indexOf(v.day) / 7); }
  const wk = days.slice(v.week * 7, v.week * 7 + 7);
  const slots = slotsOn(v, v.day);
  return `<div class="dstrip" data-fb="book.days"><button class="dstrip-a" data-wk="-1" ${v.week ? '' : 'disabled'} aria-label="Earlier days" data-fb="book.days.back">${icon('left')}</button>
      <div class="dstrip-days">${wk.map((d) => `<button class="dstrip-d" data-day="${d}" aria-pressed="${d === v.day}" ${open.includes(d) ? '' : 'disabled'} aria-label="${esc(longDate(d))}" data-fb="book.day.${d}"><b>${dow(d)}</b>${fromKey(d).getDate()}</button>`).join('')}</div>
      <button class="dstrip-a" data-wk="1" ${(v.week + 1) * 7 < DAYS_AHEAD ? '' : 'disabled'} aria-label="Later days" data-fb="book.days.next">${icon('right')}</button></div>
    <p class="muted">${esc(monDay(wk[0]))} – ${esc(monDay(wk[6]))}</p>
    <h3>${esc(shortDate(v.day))}</h3>
    <div class="bk-times" role="group" aria-label="Times" data-fb="book.times">${slots.map((t) => `<button class="choice sm" aria-pressed="${v.start === t}" data-time="${t}" data-fb="book.time.${t}">${time(t)}</button>`).join('')}</div>
    ${v.start != null ? `<p class="est">${icon('clock')}${range(v.start, total(v).minutes)}</p>` : ''}`;
}

const text = (v, k, label, attrs, opt = '') => `<label class="field"><span>${label}${opt}</span><input id="bk-${k}" value="${esc(v[k])}" ${attrs} data-fb="book.${k}">${err(v, k)}</label>`;

// What a client gets to pay a deposit with, before she confirms: the method's name and details (§26.3).
const depositMethods = () => state.data.payMethods.filter((m) => m.on && m.deposits)
  .map((m) => `<div class="bk-pay" data-fb="book.sent.method.${esc(m.id)}"><b>${esc(m.label)}</b><span>${esc(m.handle)}</span>${m.instructions ? `<i class="small">${esc(m.instructions)}</i>` : ''}</div>`).join('');

function sentView(v) {
  const r = request(v.sent), B = state.data.stylist, back = `<button class="btn o block" data-act="done" data-fb="book.sent.done">Back to ${esc(B.name)}’s page</button>`;
  if (!r) return `${heroTop({ small: true })}<main class="page pub">${back}</main>`;
  const e = requestEstimate(r), dep = depositOf(r.people), methods = depositMethods(), [d, t] = r.times[0];
  return `${heroTop({ small: true })}<main class="page pub no-bar">
    <section class="card bk-sent" role="status" data-fb="book.sent">${icon('checkCircle', 'big')}<h1>Request sent; ${esc(B.name)} will text you</h1></section>
    <section class="panel" data-fb="book.sent.summary"><h2 class="ph">${icon('calendar')}<span class="grow">Your request</span></h2><div class="pb">
      <div class="kv"><b>${esc(longDate(d))}</b><span>${range(t, e.minutes)}</span></div><p>${icon(loc(r.loc).kind === 'home' ? 'home' : 'pin')} ${esc(locationText(loc(r.loc)))}</p><hr>
      ${r.people.map((x) => `<div class="kv">${r.people.length > 1 || x.client !== r.from ? `<b>${esc(client(x.client).name.split(' ')[0])}</b>` : ''}<span>${esc(personLine(x))}</span></div>`).join('')}
      ${r.needsConsult ? '<span class="pill">Consult first</span>' : ''}<hr><p>${money(e.price)} – ${money(e.high)} ${SAMPLE}</p></div></section>
    ${dep ? `<section class="panel" data-fb="book.sent.deposit"><h2 class="ph">${icon('wallet')}<span class="grow">Deposit: ${money(dep)}</span></h2><div class="pb">${methods}<p>${SAMPLE}</p></div></section>` : ''}
    ${back}</main><img class="brand-foot" src="img/hero-foot.jpg" alt="" width="780" height="140">`;
}

function render() {
  const v = draft();
  if (v.sent) return sentView(v);
  const pol = policies(), L = loc(v.loc);
  return frame(v, 3, `
    ${sec(1, `Time${L ? ` <span class="muted small">${esc(L.name)}</span>` : ''}`, err(v, 'time') + timesBody(v), 'when')}
    ${sec(2, 'Your details', `${text(v, 'name', 'Name', 'autocomplete="name" maxlength="80"')}${text(v, 'phone', 'Phone', 'type="tel" inputmode="tel" autocomplete="tel" maxlength="20"')}${text(v, 'email', 'Email', 'type="email" inputmode="email" autocomplete="email" maxlength="120"', ' <span class="muted small">(Optional)</span>')}`, 'details')}
    ${pol.length ? sec(3, `Policies ${SAMPLE}`, `<ul class="pub-pol">${pol.map((x) => `<li>${esc(x)}</li>`).join('')}</ul><label class="check"><input type="checkbox" id="bk-agree" ${v.agree ? 'checked' : ''} data-fb="book.agree">I agree to the policies</label>${err(v, 'agree')}`, 'policies') : ''}
    ${v.errs.send ? `<section class="card warn-card" data-fb="book.blocked">${err(v, 'send')}</section>` : ''}`,
  `<button class="btn p" data-act="send" data-fb="book.send">${icon('send')}Send request</button>`);
}

function mount(root) {
  const v = draft(), on = (s, f) => root.querySelector(s)?.addEventListener('click', f);
  if (v.sent) { on('[data-act=done]', () => { clearDraft(); go('public'); }); return; }
  if (Object.keys(missing1(v)).length) { go('book'); return; }
  if (Object.keys(missing2(v)).length) { go('book-hair'); return; }
  root.querySelectorAll('[data-wk]').forEach((b) => b.addEventListener('click', () => {
    v.week += +b.dataset.wk;
    const first = addDays(state.data.today, v.week * 7 + 1);
    const d = bookDays().slice(v.week * 7, v.week * 7 + 7).find((x) => slotsOn(v, x).length);
    if (d && (v.day < first || v.day > addDays(first, 6))) { v.day = d; v.start = null; }
    again(root, `[data-wk="${b.dataset.wk}"]`);
  }));
  root.querySelectorAll('[data-day]').forEach((b) => b.addEventListener('click', () => { if (v.day !== b.dataset.day) v.start = null; v.day = b.dataset.day; again(root, `[data-day="${v.day}"]`); }));
  root.querySelectorAll('[data-time]').forEach((b) => b.addEventListener('click', () => { v.start = +b.dataset.time; delete v.errs.time; again(root, `[data-time="${v.start}"]`); }));
  for (const k of ['name', 'phone', 'email']) root.querySelector(`#bk-${k}`).addEventListener('input', (e) => { v[k] = e.target.value; delete v.errs[k]; });
  root.querySelector('#bk-agree')?.addEventListener('change', (e) => { v.agree = e.target.checked; delete v.errs.agree; redraw(); });
  on('[data-act=text]', () => toast(`Simulated: opens a text to ${state.data.stylist.name}`));
  on('[data-act=send]', () => {
    let e = missing3(v);
    if (!Object.keys(e).length) e = send(v);
    // Sent draws this address again, from the top, as the Request sent page.
    advance(root, v, e, 'book-when');
  });
}

export const bookWhen = { title: 'Book: when', render, mount };
