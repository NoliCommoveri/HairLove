// S08 New appointment, also used filled in for Reschedule: client picker, date and time with the
// estimated length (end time follows, still editable), location (only hers), preset, service, size and
// length, add-ons, hair source, the deposit as recorded, notes, and the calendar checks with Override.
// Plan: §18.3 S08, §5.1, §5.4, §11.2, docs/design/mockup-notes.md (S08).
import { header, nav, icon, esc, photo, face, sheet, toast, SAMPLE } from '../ui.js';
import { state } from '../state.js';
import { go, redraw } from '../main.js';
import { time, length, money, longDate } from '../fmt.js';
import { client, service, appt, estimate, checks, depositRow, cell, PACK_PRICE, hairSources, hairLine } from '../model.js';
import { paymentSheet } from './payment-sheet.js';

const STEP = 15;

function blank(p) {
  const D = state.data;
  return { client: p.client || '', day: p.day || D.today, start: 10 * 60, endEdited: null, loc: D.locations[0].id, preset: '', service: '', size: '', len: '', addons: [], hair: 'own', packs: null, notes: '', deposit: null, override: false, reason: '', errs: {} };
}
function fromAppt(a) {
  return { client: a.client, day: a.day, start: a.start, endEdited: a.start + a.minutes, loc: a.loc, preset: '', service: a.service, size: a.size || '', len: a.length || '', addons: a.addons || [], hair: a.hairSource, packs: a.hairPacks ?? '', notes: a.notes, deposit: null, override: false, reason: '', errs: {} };
}

function est(v) {
  const c = client(v.client);
  return estimate({ serviceId: v.service, size: v.size, len: v.len, addons: v.addons, isNew: c?.status === 'new' });
}
// The service's own number until she types one, like the end time.
const packsOf = (v) => v.packs ?? est(v).packs;
const endOf = (v) => v.endEdited ?? v.start + (est(v).minutes || 60);

function timeOptions(sel, from, to) {
  let s = '';
  for (let m = from; m <= to; m += STEP) s += `<option value="${m}" ${m === sel ? 'selected' : ''}>${time(m)}</option>`;
  return s;
}
const sec = (n, title, body, fb, extra = '') => `<section class="sec" data-fb="form.${fb}"><div class="sec-h"><span class="n">${n}</span>${title}${extra}</div>${body}</section>`;
const err = (v, k) => (v.errs[k] ? `<p class="bad-t" role="alert">${esc(v.errs[k])}</p>` : '');

function render(p) {
  const D = state.data;
  const editing = p.id && appt(p.id);
  p.form ||= editing ? fromAppt(editing) : blank(p);
  const v = p.form;
  const c = client(v.client), s = service(v.service);
  const e = est(v);
  const end = endOf(v);
  const minutes = end - v.start;

  const who = c ? `<div class="who">${face(c, 72, 'ph-sq')}<div><h2>${esc(c.name)}</h2><p class="muted"><i>${c.status === 'new' ? 'New client' : `Client since ${c.since}`}</i></p></div></div>`
    : `<button class="btn o block" data-act="pick" data-fb="form.choose-client">${icon('search')}Choose Client</button>`;

  const locs = D.locations.length === 1
    ? `<p>${icon(D.locations[0].kind === 'home' ? 'home' : 'store')} ${esc(D.locations[0].name)}</p>`
    : `<div class="choices">${D.locations.map((L) => `<button class="choice" aria-pressed="${v.loc === L.id}" data-loc="${L.id}" data-fb="form.loc.${L.id}">${icon(L.kind === 'home' ? 'home' : 'store')}${esc(L.name)}${v.loc === L.id ? icon('checkCircle') : ''}</button>`).join('')}</div>`;

  const opt = (label, id, list, val) => list.length ? `<label class="field box"><span>${label}</span><select id="${id}" data-fb="form.${id}">
      <option value="">Choose</option>${list.map(([n, m, pr]) => `<option value="${esc(n)}" ${n === val ? 'selected' : ''}>${esc(n)}</option>`).join('')}</select></label>` : '';
  const serviceBody = `
    <label class="field box"><span>Preset</span><select id="f-preset" data-fb="form.preset"><option value="">None</option>${D.presets.filter((x) => { const s = D.services.find((y) => y.id === x.service); return s && s.active && !s.archived; }).map((x) => `<option value="${x.id}" ${x.id === v.preset ? 'selected' : ''}>${esc(x.name)}</option>`).join('')}</select></label>
    <label class="field box ic">${icon('scissors', 'fi')}<span>Service</span><select id="f-service" data-fb="form.service"><option value="">Choose a service</option>${D.services.filter((x) => (x.active && !x.archived) || x.id === v.service).map((x) => `<option value="${x.id}" ${x.id === v.service ? 'selected' : ''}>${esc(x.name)}</option>`).join('')}</select></label>
    ${err(v, 'service')}
    ${s ? `<div class="grid2">${opt('Size', 'f-size', s.sizes, v.size)}${opt('Length', 'f-len', s.lengths, v.len)}</div>
      ${s.addons.length ? `<div class="field" data-fb="form.addons"><span>Add-ons</span><div class="addon-chips">${s.addons.map(([id, n, m, pr]) => `<button class="choice sm" aria-pressed="${v.addons.includes(id)}" data-addon="${id}" data-fb="form.addon.${id}">${v.addons.includes(id) ? icon('check') : icon('plus')}${esc(n)} <span class="small">+${m}m +${money(pr)}</span></button>`).join('')}</div></div>` : ''}
      <p class="est">${icon('dollar')}Price: ${money(e.price)} ${SAMPLE}</p>` : ''}`;

  const hairBody = `<div class="hair-row"><label class="field box ic">${icon('box', 'fi')}<span>Hair Source</span><select id="f-hair" data-fb="form.hair">${hairSources(v.hair).map(([k, w]) => `<option value="${k}" ${k === v.hair ? 'selected' : ''}>${w}</option>`).join('')}</select></label>
    ${v.hair === 'client' || v.hair === 'stylist' ? `<label class="field packs"><span class="vh">Packs</span><input id="f-packs" type="number" inputmode="numeric" min="1" max="12" value="${packsOf(v)}" aria-label="Packs" data-fb="form.packs"><span class="small muted">packs</span></label>` : ''}</div>`;

  const dep = v.deposit || (editing && depositRow(editing));
  const depBody = dep
    ? `<p class="ok-t">${icon('shield')}Deposit: Recorded · ${money(dep.amount)} ${esc(dep.method)}</p>`
    : `<div class="dep-row"><span class="warn-t">${icon('clock')}None recorded</span>${s?.deposit ? `<span class="muted small">Deposit: ${money(s.deposit)} ${SAMPLE}</span>` : ''}
       <button class="btn o sm" data-act="deposit" data-fb="form.record-deposit" ${c ? '' : 'disabled'}>${icon('wallet')}Record deposit</button></div>`;

  const warns = s && c ? checks({ day: v.day, start: v.start, minutes, locId: v.loc, ignoreId: editing?.id }) : [];
  const warnCard = warns.length ? `<section class="card warn-card" data-fb="form.conflict" role="alert">
      <p class="warn-t"><b>${icon('triangle')}Check the calendar</b></p>
      <ul>${warns.map((w) => `<li>${esc(w)}</li>`).join('')}</ul>
      <label class="check"><input type="checkbox" id="f-override" ${v.override ? 'checked' : ''} data-fb="form.override">Override</label>
      ${v.override ? `<label class="field"><span>Reason</span><input id="f-reason" value="${esc(v.reason)}" data-fb="form.override-reason"></label>${err(v, 'reason')}` : ''}
    </section>` : '';

  const back = p.from === 'calendar' ? ['Calendar', 'calendar'] : p.from === 'appointment' || editing ? ['Appointment', 'appointment'] : ['Today', 'today'];
  const title = editing ? 'Reschedule' : 'Add Appointment';
  const bp = editing ? { id: editing.id, from: p.from || 'today' } : {};
  return `${header({ back: back[0], backTo: back[1], backParams: bp })}<main class="page form">
    <div class="card title-card" data-fb="form.title"><button class="round-back" data-go="${back[1]}" data-params='${editing ? `{"id":"${editing.id}","from":"${esc(p.from || 'today')}"}` : '{}'}' data-fb="form.back" aria-label="Back">${icon('back')}</button><h1>${title}</h1></div>
    ${sec(1, 'Client', who + err(v, 'client'), 'client', c ? `<button class="btn l sm sec-btn" data-act="pick" data-fb="form.change-client">Change Client${icon('next')}</button>` : '')}
    ${sec(2, 'Date &amp; Time', `
      <label class="field box ic date">${icon('calendar', 'fi')}<span>Appointment Date</span><b aria-hidden="true">${longDate(v.day)}</b><input id="f-day" type="date" value="${v.day}" data-fb="form.date"></label>
      <div class="grid2">
        <label class="field box ic">${icon('clock', 'fi')}<span>Start Time</span><select id="f-start" data-fb="form.start">${timeOptions(v.start, 6 * 60, 21 * 60)}</select></label>
        <label class="field box ic">${icon('clock', 'fi')}<span>End Time</span><select id="f-end" data-fb="form.end">${timeOptions(end, v.start + STEP, 23 * 60 + 45)}</select></label></div>
      <p class="est">${icon('hourglass')}Duration: ${length(minutes)}${s ? ` · Estimate: ${length(e.minutes)}` : ''}${v.endEdited != null && s && v.endEdited !== v.start + e.minutes ? ` <button class="link-btn" data-act="use-est" data-fb="form.use-estimate">Use estimate</button>` : ''}</p>`, 'when')}
    ${sec(3, 'Location', locs, 'location')}
    ${sec(4, 'Service', serviceBody, 'service')}
    ${sec(5, 'Hair Source', hairBody, 'hair-source')}
    ${sec(6, 'Deposit', depBody, 'deposit')}
    ${sec(7, 'Notes <span class="muted small">(Optional)</span>', `<textarea id="f-notes" class="input notes-1" rows="1" placeholder="Add special notes for this appointment..." aria-label="Notes" data-fb="form.notes">${esc(v.notes)}</textarea>`, 'notes')}
    ${warnCard}
    <div class="btn-row">
      <button class="btn o" data-go="${back[1]}" data-params='${editing ? `{"id":"${editing.id}","from":"${esc(p.from || 'today')}"}` : '{}'}' data-fb="form.cancel">${icon('x')}Cancel</button>
      <button class="btn p" data-act="save" data-fb="form.save">${icon('calendarPlus')}${editing ? 'Save Changes' : 'Save Appointment'}</button></div>
  </main>${nav(p.from === 'calendar' ? 'calendar' : 'today')}`;
}

function pickClient(v) {
  const list = (q) => state.data.clients.filter((c) => !c.archived && !c.pending && c.name.toLowerCase().includes(q.toLowerCase()))
    .map((c) => `<button class="pick-row" data-cid="${c.id}" data-fb="picker.client.${c.id}">${face(c, 44)}<span>${esc(c.name)}${c.minor ? ' <span class="muted small">(child)</span>' : ''}</span>${icon('next')}</button>`).join('') || '<p class="empty">No clients match</p>';
  const { el, close } = sheet('Choose Client', `<label class="field"><span class="vh">Search clients</span><input id="pick-q" type="search" placeholder="Search clients" data-fb="picker.search"></label><div class="pick-list">${list('')}</div>`, { fb: 'picker' });
  const box = el.querySelector('.pick-list');
  const bind = () => box.querySelectorAll('[data-cid]').forEach((b) => b.addEventListener('click', () => { v.client = b.dataset.cid; v.errs.client = ''; close(); redraw(); }));
  el.querySelector('#pick-q').addEventListener('input', (e) => { box.innerHTML = list(e.target.value); bind(); });
  bind();
  el.querySelector('#pick-q').focus();
}

function mount(root, p) {
  const v = p.form;
  const $ = (id) => root.querySelector(`#${id}`);
  const on = (id, ev, f) => $(id)?.addEventListener(ev, f);
  on('f-day', 'change', (e) => { v.day = e.target.value || v.day; redraw(); });
  on('f-start', 'change', (e) => { const len = endOf(v) - v.start; v.start = +e.target.value; if (v.endEdited != null) v.endEdited = v.start + len; redraw(); });
  on('f-end', 'change', (e) => { v.endEdited = +e.target.value; redraw(); });
  on('f-preset', 'change', (e) => {
    v.preset = e.target.value;
    const x = state.data.presets.find((q) => q.id === v.preset);
    if (x) Object.assign(v, { service: x.service, size: x.size, len: x.length, addons: [...x.addons], hair: hairSources().some(([k]) => k === x.hairSource) ? x.hairSource : 'client', endEdited: null, packs: null });
    redraw();
  });
  on('f-service', 'change', (e) => { Object.assign(v, { service: e.target.value, size: '', len: '', addons: [], preset: '', endEdited: null, packs: null }); v.errs.service = ''; redraw(); });
  on('f-size', 'change', (e) => { v.size = e.target.value; v.endEdited = v.packs = null; redraw(); });
  on('f-len', 'change', (e) => { v.len = e.target.value; v.endEdited = v.packs = null; redraw(); });
  on('f-hair', 'change', (e) => { v.hair = e.target.value; redraw(); });
  on('f-packs', 'change', (e) => { v.packs = Math.max(0, Math.round(+e.target.value)) || ''; e.target.value = v.packs; });
  on('f-notes', 'input', (e) => { v.notes = e.target.value; });
  on('f-override', 'change', (e) => { v.override = e.target.checked; redraw(); });
  on('f-reason', 'input', (e) => { v.reason = e.target.value; });
  root.querySelectorAll('[data-addon]').forEach((b) => b.addEventListener('click', () => {
    const on = !v.addons.includes(b.dataset.addon);
    v.addons = on ? [...v.addons, b.dataset.addon] : v.addons.filter((x) => x !== b.dataset.addon);
    v.endEdited = null;
    redraw();
  }));
  root.querySelectorAll('[data-loc]').forEach((b) => b.addEventListener('click', () => { v.loc = b.dataset.loc; redraw(); }));
  root.querySelectorAll('[data-act=pick]').forEach((b) => b.addEventListener('click', () => pickClient(v)));
  root.querySelector('[data-act=use-est]')?.addEventListener('click', () => { v.endEdited = null; redraw(); });
  root.querySelector('[data-act=deposit]')?.addEventListener('click', () => paymentSheet({ clientId: v.client, type: 'deposit', onSave: (row) => { v.deposit = row; } }));
  root.querySelector('[data-act=save]').addEventListener('click', () => save(p));
}

function save(p) {
  const D = state.data, v = p.form;
  const s = service(v.service), c = client(v.client);
  v.errs = {};
  if (!c) v.errs.client = 'Choose a client.';
  if (!s) v.errs.service = 'Choose a service.';
  const minutes = endOf(v) - v.start;
  const warns = s && c ? checks({ day: v.day, start: v.start, minutes, locId: v.loc, ignoreId: p.id }) : [];
  if (warns.length && !v.override) v.errs.override = 'x';
  if (warns.length && v.override && !v.reason.trim()) v.errs.reason = 'Add a reason for the override.';
  if (Object.keys(v.errs).length) {
    redraw();
    toast(v.errs.client || v.errs.service || (v.errs.reason ? v.errs.reason : 'Check the calendar warning, or tick Override with a reason.'));
    return;
  }
  const optPrice = cell(s, v.size, v.len)[1];
  const items = [[s.name, s.price]];
  if (v.size || v.len) items.push([[v.size && `Size: ${v.size}`, v.len && `Length: ${v.len}`].filter(Boolean).join(' • '), optPrice]);
  s.addons.filter((o) => v.addons.includes(o[0])).forEach((o) => items.push([o[1], o[3]]));
  if (v.hair === 'stylist') items.push([hairLine(packsOf(v)), packsOf(v) * PACK_PRICE]);
  const fields = { client: v.client, loc: v.loc, day: v.day, start: v.start, minutes, service: v.service, items, size: v.size, length: v.len, addons: v.addons,
    hairSource: v.hair, hairPacks: packsOf(v), notes: v.notes, override: warns.length ? v.reason : undefined };
  let id = p.id;
  if (id) {
    Object.assign(appt(id), fields);
    toast('Appointment updated');
  } else {
    id = `a${Date.now()}`;
    D.appointments.push({ id, status: 'confirmed', checklist: [], ...fields });
    toast('Appointment saved');
  }
  if (v.deposit) D.payments.push({ ...v.deposit, appt: id });
  go('appointment', { id, from: p.from === 'calendar' ? 'calendar' : 'today' });
}

export const newAppointment = { title: 'Add Appointment', render, mount };
export const editAppointment = { title: 'Reschedule', render, mount };
