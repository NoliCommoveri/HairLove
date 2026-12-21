// S04 Request detail: client photos (current hair, hair to bring, inspiration); each person's service,
// hair source and amount; requested times; form answers; the chemical-safety panel when relevant; the
// estimate breakdown (base + options + add-ons + buffers) and price range; her notes; Confirm / Adjust
// time / Adjust price / Needs consult / Decline. S05 Adjust time is the sheet here.
// Plan: §18.3 S04/S05, §5.1, §5.3, §6.4, §8.4, §3.9 (family requests).
import { header, nav, icon, esc, photo, face, panel, sheet, toast, stepper, SAMPLE, SIM } from '../ui.js';
import { state } from '../state.js';
import { go, redraw } from '../main.js';
import { shortDate, time, length, money, range } from '../fmt.js';
import { client, service, loc, request, holdOf, requestEstimate, estimate, checks, nearestTimes, cell, formsOf, FORMS,
  CONSULT_BUFFER, PACK_PRICE, HAIR_SOURCE } from '../model.js';
import { holdLine, personLine } from './requests.js';
import { safetyPanel } from './appointment.js';

const v = (r) => (r.ui ||= { pick: 0, note: r.note || '' });

function breakdown(r) {
  const e = requestEstimate(r);
  const L = loc(r.loc);
  const rows = r.people.flatMap((p, i) => {
    const s = service(p.service), c = client(p.client);
    const [gm, gp] = cell(s, p.size, p.len);
    const out = [[`${r.people.length > 1 ? `${c.name.split(' ')[0]}: ` : ''}${s.name}`, s.minutes, s.price]];
    if (p.size || p.len) out.push([[p.size, p.len].filter(Boolean).join(' • '), gm, gp]);
    s.addons.filter((a) => p.addons.includes(a[0])).forEach((a) => out.push([a[1], a[2], a[3]]));
    if (c.status === 'new') out.push(['New client consult', CONSULT_BUFFER, 0]);
    if (p.hair === 'stylist') out.push([`Hair (${p.packs} pack${p.packs > 1 ? 's' : ''})`, 0, p.packs * PACK_PRICE]);
    return out.map((x) => [...x, i]);
  });
  if (r.addMinutes) rows.push(['Your adjustment', r.addMinutes, 0]);
  return `<div class="rows est-rows">${rows.map(([w, m, pr], k) => `<div><span>${esc(w)}</span><span class="amt">${m ? `${k && rows[k - 1][3] === rows[k][3] ? '+' : ''}${length(m)}` : ''}</span><span class="amt">${pr ? money(pr) : ''}</span></div>`).join('')}
    <div class="total"><span>Estimate</span><span class="amt">${length(e.minutes)}</span><span class="amt">${money(e.price)}</span></div>
    <div class="muted"><span>Setup and cleanup (${esc(L.name)})</span><span class="amt">${length(L.setup + L.cleanup)}</span><span></span></div></div>
    <p class="est">Price range: ${money(e.price)} – ${money(e.high)} ${SAMPLE}${r.priceNote ? ` · ${esc(r.priceNote)}` : ''}</p>`;
}

// Chemical answers sent with this request show in the safety panel when nothing's on record yet.
function withAnswers(c, sent) {
  const f = sent.find((x) => x.client === c.id && x.template === 'chemical');
  return !f || c.safety?.answers ? c : { ...c, safety: { ...c.safety, answers: f.answers.filter(Boolean).join(' • ') } };
}

function render(p) {
  const D = state.data;
  const r = request(p.id) || D.requests[0];
  p.id = r.id;
  const u = v(r);
  const c = client(r.from), L = loc(r.loc), e = requestEstimate(r);
  const chemical = r.people.some((x) => service(x.service).chemical);
  // Answers sent with the request, one form per person and kind; otherwise the latest on record.
  const sent = (r.forms || [r.form]).map((id) => D.forms.find((f) => f.id === id)).filter(Boolean);
  const forms = sent.length ? sent : formsOf(c).slice(0, 1);
  const chem = chemical && r.people.find((x) => service(x.service).chemical).client;
  const closed = !['requested', 'adjusted', 'consult'].includes(r.status);
  const pics = (list, label) => (list.length ? `<div class="pic-group"><b class="small">${label}</b><div class="thumbs">${list.map((src) => photo(src, label, 'ph-sq', 72)).join('')}</div></div>` : '');
  const times = r.times.map(([d, t], i) => {
    const warn = checks({ day: d, start: t, minutes: e.minutes, locId: r.loc, ignoreHold: r.id });
    return `<label class="time-opt ${warn.length ? 'bad' : ''}" data-fb="request.time.${i}"><input type="radio" name="rq-time" value="${i}" ${u.pick === i ? 'checked' : ''} data-fb="request.time.${i}.pick">
      <span class="kv"><b>${esc(shortDate(d))}, ${range(t, e.minutes)}</b><span class="small ${warn.length ? 'bad-t' : 'ok-t'}">${warn.length ? esc(warn[0]) : 'Fits'}</span></span></label>`;
  }).join('');
  const people = r.people.map((x, i) => {
    const pc = client(x.client);
    return `<div class="req-person-card" data-fb="request.person.${i}">${face(pc, 48)}<div class="kv"><b>${esc(pc.name)}${pc.minor ? ` <span class="muted small">Age ${esc(pc.age)}</span>` : ''}</b>
      <span>${esc(personLine(x))}</span><span class="small">${icon('hair')}${esc(HAIR_SOURCE[x.hair] || 'No hair needed')}${x.packs && x.hair !== 'own' ? `, ${x.packs} pack${x.packs > 1 ? 's' : ''}` : ''}</span></div></div>`;
  }).join('');

  return `${header({ back: { calendar: 'Calendar', locations: 'Locations' }[p.from] || 'Requests', backTo: p.from === 'calendar' || p.from === 'locations' ? p.from : 'requests' })}<main class="page">
    <section class="card rq-top" data-fb="request.client">${face(c, 72, 'ph-sq')}
      <div class="kv"><h1>${esc(c.name)}</h1><span><span class="badge-tag ${r.kind}">${r.kind === 'new' ? 'New' : 'Returning'}</span>${c.archived ? ' <span class="badge-tag returning">Archived</span>' : ''} ${esc(c.phone)}</span>
        <span class="small">Sent ${esc(shortDate(r.sent[0]))}, ${time(r.sent[1])} · Came from: ${esc(r.cameFrom)}</span>
        <span class="small">${holdLine(r)}</span>${r.needsConsult || r.status === 'consult' ? `<span><span class="pill warn">${icon('hourglass')}Needs consult</span></span>` : ''}</div>
      <button class="btn l sm rq-prof" data-go="client" data-params='{"id":"${c.id}","from":"request","backParams":{"id":"${r.id}"}}' data-fb="request.profile">Profile${icon('next')}</button>
      <div class="rq-people" data-fb="request.people">${r.people.length > 1 ? `<b class="small">${r.people.length} people, back to back</b>` : ''}${people}<p class="small">${icon(L.kind === 'home' ? 'home' : 'pin')} ${esc(L.name)}</p></div>
      <div class="rq-pics pics" data-fb="request.photos">${pics(r.photos.current, 'Current hair')}${pics(r.photos.bring, 'Hair to bring')}${pics(r.photos.inspo, 'Inspiration')}${r.hairLink ? `<p class="small">${esc(r.hairLink)}</p>` : ''}</div></section>
    ${closed ? `<section class="card warn-card" data-fb="request.closed"><b>${r.status === 'confirmed' ? 'Confirmed' : r.status === 'declined' ? 'Declined' : esc(r.status)}</b></section>` : ''}
    ${panel('calendar', 'Requested times', `<div class="pb tight">${times}</div>`, { fb: 'request.times' })}
    ${chemical ? safetyPanel(withAnswers(client(chem), sent)) : ''}
    ${forms.length ? panel('note', 'Form answers', forms.map((form, k) => `<div class="pb tight">${forms.length > 1 ? `<b>${esc(client(form.client).name.split(' ')[0])}</b>` : ''}${FORMS[form.template].q.slice(0, 2).map((q, i) => `<p class="qa-line"><b>${esc(q)}</b> ${esc(form.answers[i] || '—')}</p>`).join('')}
      <button class="link-btn qa-more" data-go="form" data-params='{"client":"${form.client}","id":"${form.id}"}' data-fb="request.form.open${k ? `.${k}` : ''}">All answers (${esc(FORMS[form.template].name)})</button></div>`).join(''), { fb: 'request.form' }) : ''}
    ${panel('hourglass', 'Estimate', breakdown(r), { fb: 'request.estimate' })}
    <section class="sec" data-fb="request.notes"><div class="sec-h">${icon('edit')}Your notes</div>
      <textarea id="rq-note" class="input rq-note" aria-label="Your notes" data-fb="request.notes.text">${esc(u.note)}</textarea></section>
    ${closed ? '' : `<div class="rq-actions">
      <button class="btn p block" data-act="confirm" data-fb="request.confirm">${icon('checkCircle')}Confirm</button>
      <div class="btn-row"><button class="btn o" data-act="time" data-fb="request.adjust-time">${icon('clock')}Adjust time</button>
        <button class="btn o" data-act="price" data-fb="request.adjust-price">${icon('dollar')}Adjust price</button></div>
      <div class="btn-row"><button class="btn o" data-act="consult" data-fb="request.consult">${icon('clipboard')}Needs consult</button>
        <button class="btn danger" data-act="decline" data-fb="request.decline">${icon('ban')}Decline</button></div></div>`}
  </main>${nav('requests')}`;
}

// Snapshot of what's booked for one person (§4 Appointment items).
function itemsFor(x) {
  const s = service(x.service);
  const items = [[s.name, s.price]];
  if (x.size || x.len) items.push([[x.size && `Size: ${x.size}`, x.len && `Length: ${x.len}`].filter(Boolean).join(' • '), cell(s, x.size, x.len)[1]]);
  s.addons.filter((a) => x.addons.includes(a[0])).forEach((a) => items.push([a[1], a[3]]));
  if (x.hair === 'stylist') items.push([`Hair (${x.packs} pack${x.packs > 1 ? 's' : ''})`, x.packs * PACK_PRICE]);
  return items;
}

function snapshot() { return JSON.stringify({ clients: state.data.clients, requests: state.data.requests, holds: state.data.holds, appointments: state.data.appointments, outbox: state.data.outbox }); }
function restore(s) { Object.assign(state.data, JSON.parse(s)); redraw(); }

function confirm(r) {
  const D = state.data, e = requestEstimate(r);
  const [day, start] = r.times[v(r).pick] || r.times[0];
  const warn = checks({ day, start, minutes: e.minutes, locId: r.loc, ignoreHold: r.id });
  if (warn.length) { toast(`That time no longer fits: ${warn[0]}`); adjustTime(r); return; }
  const before = snapshot();
  let t = start;
  r.people.forEach((x, i) => {
    const c = client(x.client);
    let minutes = estimate({ serviceId: x.service, size: x.size, len: x.len, addons: x.addons, isNew: c.status === 'new' }).minutes;
    if (i === r.people.length - 1) minutes += r.addMinutes || 0;
    const id = `a${Date.now()}${i}`;
    D.appointments.push({ id, client: x.client, loc: r.loc, day, start: t, minutes, status: 'confirmed', service: x.service, items: itemsFor(x),
      size: x.size, length: x.len, addons: x.addons, hairSource: x.hair === 'stylist' ? 'stylist' : x.hair, hairPacks: x.packs, notes: v(r).note, checklist: [], group: r.people.length > 1 ? r.id : undefined });
    D.outbox.unshift({ id: `o${Date.now()}${i}`, kind: 'confirm', about: x.client, to: c.minor ? (c.primary || r.from) : c.phone ? x.client : r.from, appt: id, status: 'waiting' });
    t += minutes;
  });
  D.holds = D.holds.filter((h) => h.request !== r.id);
  r.status = 'confirmed';
  [r.from, ...r.people.map((x) => x.client)].forEach((id) => { const c = client(id); if (c) { c.archived = false; delete c.pending; } });
  r.note = v(r).note;
  toast(`Confirmed: ${shortDate(day)}, ${time(start)}. Confirmation is in To send.`, { undo: () => restore(before) });
  go('requests');
}

// S05 Adjust time: a minutes stepper, the new end time, and when it no longer fits, the nearest 3 times.
export function adjustTime(r) {
  const e0 = requestEstimate(r);
  const [day, start] = r.times[v(r).pick] || r.times[0];
  const w = { add: r.addMinutes || 0, slot: null };
  const total = () => e0.minutes - (r.addMinutes || 0) + w.add;
  const body = () => {
    const mins = total();
    const [d, t] = w.slot || [day, start];
    const warn = checks({ day: d, start: t, minutes: mins, locId: r.loc, ignoreHold: r.id });
    const near = warn.length ? nearestTimes({ day, start, minutes: mins, locId: r.loc, ignoreHold: r.id }) : [];
    return `<div class="adj-row"><span>Length</span>${stepper('adj-min', length(mins), 'adjust.minutes', 'Length')}</div>
      <p class="est">${esc(shortDate(d))}, ${time(t)} – <b>${time(t + mins)}</b></p>
      ${warn.length ? `<section class="card warn-card" data-fb="adjust.no-fit" role="alert"><p class="warn-t"><b>${icon('triangle')}Doesn't fit anymore</b></p><p class="small">${esc(warn[0])}</p>
        ${near.length ? `<div class="near">${near.map(([nd, nt], i) => `<button class="choice" data-slot="${i}" data-fb="adjust.near.${i}">${esc(shortDate(nd))}, ${time(nt)}</button>`).join('')}</div>` : '<p>No time fits in the next four weeks</p>'}</section>` : ''}
      <button class="btn p block" data-act="send" ${warn.length ? 'disabled' : ''} data-fb="adjust.send">${icon('send')}Offer this time ${SIM}</button>`;
  };
  const { el, close } = sheet('Adjust time', `<div class="adj-body">${body()}</div>`, { fb: 'adjust' });
  const box = el.querySelector('.adj-body');
  const wire = () => {
    box.querySelectorAll('[data-step]').forEach((b) => b.addEventListener('click', () => {
      w.add = Math.max(-(e0.minutes - (r.addMinutes || 0)) + 30, w.add + 15 * +b.dataset.by);
      box.innerHTML = body(); wire();
      box.querySelector(`[data-by="${b.dataset.by}"]`).focus();
    }));
    const mins = total();
    const near = nearestTimes({ day, start, minutes: mins, locId: r.loc, ignoreHold: r.id });
    box.querySelectorAll('[data-slot]').forEach((b) => b.addEventListener('click', () => { w.slot = near[+b.dataset.slot]; box.innerHTML = body(); wire(); box.querySelector('[data-act=send]').focus(); }));
    box.querySelector('[data-act=send]').addEventListener('click', () => {
      const before = snapshot();
      const [d, t] = w.slot || [day, start];
      r.addMinutes = w.add;
      r.times = [[d, t]];
      v(r).pick = 0;
      // The old hold goes; a new one holds the new time until the client answers (§6.4).
      const D = state.data, old = holdOf(r);
      D.holds = D.holds.filter((h) => h !== old);
      const h = { id: `h${Date.now()}`, request: r.id, client: r.from, service: r.people[0].service, loc: r.loc, day: d, start: t, minutes: total(), expiresDay: old?.expiresDay || D.today, expiresAt: old?.expiresAt || 20 * 60 };
      D.holds.push(h);
      r.hold = h.id;
      r.status = 'adjusted';
      close();
      redraw();
      toast(`Simulated: ${shortDate(d)}, ${time(t)} offered to ${client(r.from).name.split(' ')[0]}`, { undo: () => restore(before) });
    });
  };
  wire();
}

function priceSheet(r) {
  const e = requestEstimate(r);
  const { el, close } = sheet('Adjust price', `<label class="field"><span>Price</span><span class="unit-in"><b>$</b><input id="ap-price" inputmode="decimal" value="${e.price}" data-fb="adjprice.amount"></span></label>
    <label class="field"><span>Note for the client</span><input id="ap-note" value="${esc(r.priceNote || '')}" data-fb="adjprice.note"></label>
    <p class="bad-t" id="ap-err" role="alert"></p>
    <button class="btn p block" data-act="ok" data-fb="adjprice.save">${icon('check')}Save price</button>`, { fb: 'adjprice' });
  el.querySelector('#ap-price').focus();
  el.querySelector('[data-act=ok]').addEventListener('click', () => {
    const n = +el.querySelector('#ap-price').value.replace(/[$,\s]/g, '');
    if (!(n > 0)) { el.querySelector('#ap-err').textContent = 'Enter a price above $0, like 250.'; return; }
    const was = [r.price, r.priceNote];
    r.price = n;
    r.priceNote = el.querySelector('#ap-note').value.trim();
    close();
    redraw();
    toast(`Price set: ${money(n)}`, { undo: () => { [r.price, r.priceNote] = was; redraw(); } });
  });
}

function declineSheet(r) {
  const { el, close } = sheet('Decline', `<label class="field"><span>Reason the client sees</span><textarea id="dc-reason" class="input" data-fb="decline.reason"></textarea></label>
    <p class="bad-t" id="dc-err" role="alert"></p>
    <button class="btn danger block" data-act="ok" data-fb="decline.confirm">${icon('ban')}Decline request</button>`, { fb: 'decline' });
  el.querySelector('#dc-reason').focus();
  el.querySelector('[data-act=ok]').addEventListener('click', () => {
    const why = el.querySelector('#dc-reason').value.trim();
    if (!why) { el.querySelector('#dc-err').textContent = 'Add the reason the client will see.'; el.querySelector('#dc-reason').focus(); return; }
    const before = snapshot();
    state.data.holds = state.data.holds.filter((h) => h.request !== r.id);
    r.status = 'declined';
    r.declineReason = why;
    close();
    toast('Declined. The hold is released.', { undo: () => restore(before) });
    go('requests');
  });
}

function mount(root, p) {
  const r = request(p.id);
  const u = v(r);
  root.querySelector('#rq-note').addEventListener('input', (e) => { u.note = e.target.value; r.note = u.note; });
  root.querySelectorAll('[name=rq-time]').forEach((x) => x.addEventListener('change', () => { u.pick = +x.value; redraw(); }));
  root.querySelector('[data-act=confirm]')?.addEventListener('click', () => confirm(r));
  root.querySelector('[data-act=time]')?.addEventListener('click', () => adjustTime(r));
  root.querySelector('[data-act=price]')?.addEventListener('click', () => priceSheet(r));
  root.querySelector('[data-act=decline]')?.addEventListener('click', () => declineSheet(r));
  root.querySelector('[data-act=consult]')?.addEventListener('click', () => {
    const was = r.status;
    r.status = 'consult';
    redraw();
    toast('Marked: needs consult first', { undo: () => { r.status = was; redraw(); } });
  });
}

export const requestDetail = { title: 'Request', render, mount };
