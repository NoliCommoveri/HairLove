// S09 Appointment: client with Call / Message, status bar, services with options and add-ons, the
// chemical-safety panel, prep checklist, hair to bring, notes, appointment time with Start / Done / Edit times /
// Text: Running Late, money summary with its sentence, Checkout, Record a payment, Reschedule and Cancel.
// Plan: §18.3 S09, §8.4, §11.1, §5.2, docs/design/mockup-notes.md (S09).
import { header, nav, icon, esc, panel, photo, face, toast, SAMPLE, pill } from '../ui.js';
import { state, save } from '../state.js';
import { go, redraw } from '../main.js';
import { shortDate, range, time, monDayYear, money, clockOf, fromKey } from '../fmt.js';
import { client, service, loc, appt, guardianOf, apptNotes, charges, balance, depositRow, paymentsFor, tipOf, moneySentence, HAIR_SOURCE, packText } from '../model.js';
import { cancelSheet } from './cancel-sheet.js';
import { paymentSheet } from './payment-sheet.js';
import { timesSheet } from './times-sheet.js';

const BACK = { today: ['Today', 'today'], calendar: ['Calendar', 'calendar'], locations: ['Locations', 'locations'] };

function monthsAgo(k) {
  const a = fromKey(k), b = fromKey(state.data.today);
  return (b.getFullYear() - a.getFullYear()) * 12 + b.getMonth() - a.getMonth();
}

export function safetyPanel(c) {
  const s = c.safety || {};
  const hist = (s.history || []).map(([k, what]) => `<span>${monDayYear(k)} • ${esc(what)}</span>`).join('') || '<span class="warn-t">None on record</span>';
  let patch;
  if (!s.patch) patch = pill('warn', 'triangle', 'No patch test on record');
  else {
    const m = monthsAgo(s.patch);
    patch = m >= 12 ? `<span>${monDayYear(s.patch)}</span>${pill('warn', 'triangle', `Last patch test ${m} months ago`)}` : `<span>${monDayYear(s.patch)}</span>`;
  }
  const body = `<div class="pb tight safety">
    <div class="kv"><b>Chemical History:</b>${hist}</div><hr>
    <div class="kv"><b>Patch Test:</b>${patch}</div><hr>
    <div class="kv"><b>Allergies / Sensitivities:</b><span>${esc(s.allergies || 'No recorded allergies')}</span></div><hr>
    <div class="kv"><b>Consultation Answers:</b><span>${esc(s.answers || 'None on record')}</span></div>
    ${s.cautions ? `<hr><div class="kv caution"><b>${icon('triangle')}Stylist Cautions:</b><span>${esc(s.cautions)}</span></div>` : ''}
  </div>`;
  return panel('shield', 'Chemical Safety', body, { fb: 'appt.chemical-safety' });
}

function render(p) {
  const a = appt(p.id) || state.data.appointments[0];
  p.id = a.id;
  const c = client(a.client), s = service(a.service), L = loc(a.loc), g = guardianOf(c);
  const contact = g || c;
  const services = [s, ...(a.extraServices || []).map(service)];
  const chemical = services.some((x) => x.chemical);
  const cancelled = a.status.startsWith('cancel');
  const dep = depositRow(a);
  const [back, backTo] = BACK[p.from] || BACK.today;

  const status = cancelled ? `${icon('ban')}Cancelled` : a.status === 'done' ? `${icon('checkCircle')}Done` : a.status === 'in-progress' ? `${icon('play')}In progress` : '';
  const depWord = dep ? 'Recorded' : s.deposit ? 'Not recorded' : 'None needed';

  const top = `<section class="card appt-top" data-fb="appt.client">
    ${face(c, 92, 'ph-round appt-face')}
    <div class="appt-who">
      <h1>${esc(c.name)}</h1>
      ${g ? `<p class="small muted">Child of ${esc(g.name)}</p>` : ''}
      <div class="appt-contact">
        <button class="btn l sm" data-sim="opens Phone to ${esc(contact.name)}, ${esc(contact.phone)}" data-fb="appt.call">${icon('phone')}Call</button>
        <button class="btn l sm" data-sim="opens Messages to ${esc(contact.name)}, ${esc(contact.phone)}" data-fb="appt.message">${icon('mail')}Message</button>
      </div></div>
    <div class="appt-when">
      <p>${icon('calendar')}<span><b>${esc(shortDate(a.day))}</b> · ${range(a.start, a.minutes)}</span></p>
      <p>${icon(L.kind === 'home' ? 'home' : 'pin')}<b>${esc(L.name)}</b></p></div>
    <div class="status-bar ${cancelled ? 'is-bad' : ''}" data-fb="appt.status">${status ? `<span>${status}</span><span class="sep"></span>` : ''}<span>${icon('card')}Deposit: ${depWord}</span></div>
    ${(() => { const now = apptNotes(a); const left = (a.fitNotes || []).filter((t) => now.includes(t)); return a.status === 'confirmed' && left.length ? `<section class="card warn-card" data-fb="appt.no-longer-fits">${left.map((t) => `<p>${icon('triangle')} ${esc(t)}</p>`).join('')}</section>` : ''; })()}
  </section>`;

  const opts = [a.size && `Size: ${a.size}`, a.length && `Length: ${a.length}`].filter(Boolean).join(' • ');
  const names = services.map((x) => x.name);
  const extras = a.items.slice(1).map(([label]) => label).filter((l) => !names.includes(l) && !/^(Size|Length|Hair|Discount)/.test(l));
  const svc = panel('scissors', 'Service(s)', `<div class="pb svc">
    ${a.hairPhoto ? photo(a.hairPhoto, 'Hair photo', 'ph-sq svc-ph', 72) : ''}
    <div class="svc-t"><h3>${services.map((x, i) => `${i ? '+ ' : ''}${esc(x.name)}`).join('<br>')}</h3>
      ${extras.length ? `<p class="small">${extras.map((x) => `+ ${esc(x)}`).join('<br>')}</p>` : ''}
      <hr>${opts ? `<p class="small">${esc(opts)}</p>` : ''}<p class="small">Hair Source: ${esc(HAIR_SOURCE[a.hairSource])}</p></div></div>`, { fb: 'appt.services' });

  const prepItems = [...new Set(services.flatMap((x) => x.prep))];
  const prep = panel('clipboard', 'Prep Checklist', `<div class="pb tight">${prepItems.map((it, i) => `<label class="check"><input type="checkbox" id="prep-${i}" data-prep="${esc(it)}" ${a.checklist.includes(it) ? 'checked' : ''} data-fb="appt.prep.${i}">${esc(it)}</label>`).join('')}</div>`, { fb: 'appt.prep' });

  const bring = a.hairSource === 'client' ? `${photo('hair-packs.jpg', 'Hair packs', 'ph-sq', 72)}<span>Hair Packs${a.hairPacks ? ` (${a.hairPacks})` : ''}</span>`
    : a.hairSource === 'stylist' ? `${icon('box')}<span>I provide${a.hairPacks ? `: ${packText(a.hairPacks)}` : ' hair'}</span>` : '<span class="muted">Nothing to bring</span>';
  const hair = panel('box', 'Hair to Bring', `<div class="pb bring">${bring}</div>`, { fb: 'appt.hair' });
  const notes = panel('note', 'Stylist Notes', `<div class="pb"><textarea id="appt-notes" class="note-in" aria-label="Stylist notes" data-fb="appt.notes">${esc(a.notes)}</textarea></div>`, { fb: 'appt.notes-panel' });

  const pays = paymentsFor(a).filter((t) => t.type !== 'deposit');
  const paidOther = pays.reduce((t, x) => t + (x.type === 'refund' ? -x.amount : x.type === 'deposit_forfeit' ? 0 : x.amount), 0);
  const bal = balance(a);
  const moneyP = panel('dollar', 'Money Summary', `<div class="rows">
      <div><span>Service Total: ${SAMPLE}</span><span class="amt">${money(charges(a))}</span></div>
      ${tipOf(a) ? `<div><span>Tip:</span><span class="amt">${money(tipOf(a))}</span></div>` : ''}
      <div><span>Deposit Recorded:</span><span class="amt">${dep ? money(-dep.amount) : '—'}</span></div>
      ${paidOther ? `<div><span>Payments Recorded:</span><span class="amt">${money(-paidOther)}</span></div>` : ''}
      <div class="total"><span>Remaining Balance:</span><span class="amt">${money(bal)}</span></div></div>
    <div class="pb"><p class="money-line" data-fb="appt.money-sentence">${esc(moneySentence(a))}</p>
      <div class="btn-row">
        <button class="btn ${a.status === 'done' ? 'p' : 'o'} sm" data-go="checkout" data-params='{"id":"${a.id}","from":"${esc(p.from || 'today')}"}' data-fb="appt.checkout" ${cancelled ? 'disabled' : ''}>${icon('receipt')}Checkout</button>
        <button class="btn o sm" data-act="pay" data-fb="appt.record-payment">${icon('wallet')}Record a payment</button></div></div>`, { fb: 'appt.money' });

  const started = !!a.actualStart, ended = !!a.actualEnd;
  const timeP = panel('clock', 'Appointment Time', `<div class="pb tight times">
      <div class="trow"><span>Scheduled:</span><span>${esc(shortDate(a.day))}<br>${range(a.start, a.minutes)}</span></div>
      <div class="trow"><span>Actual Start:</span><span>${esc(a.actualStart || '—')}</span></div>
      <div class="trow"><span>Actual End:</span><span>${esc(a.actualEnd || '—')}</span></div>
      <button class="btn p block" data-act="start" data-fb="appt.start" ${started || cancelled ? 'disabled' : ''}>${icon('play')}Start</button>
      <button class="btn l block" data-act="done" data-fb="appt.done" ${!started || ended || cancelled ? 'disabled' : ''}>${icon('check')}Done</button>
      <button class="btn o block sm" data-act="times" data-fb="appt.edit-times" ${cancelled || a.day > state.data.today ? 'disabled' : ''}>${icon('edit')}Edit times</button>
      <button class="btn o block sm" data-sim="opens Messages to ${esc(contact.name)} with the running-late text" data-fb="appt.running-late" ${ended || cancelled ? 'disabled' : ''}>${icon('late')}Text: Running Late</button>
    </div>`, { fb: 'appt.time' });

  const actions = cancelled ? '' : `<div class="btn-row" data-fb="appt.actions">
      <button class="btn o" data-go="edit-appointment" data-params='{"id":"${a.id}","from":"${esc(p.from || 'today')}"}' data-fb="appt.reschedule">${icon('calendarPlus')}Reschedule</button>
      <button class="btn danger" data-act="cancel" data-fb="appt.cancel">${icon('x')}Cancel</button></div>`;

  return `${header({ back, backTo })}<main class="page">
    ${top}
    <div class="appt-cols">
      <div class="col-l">${svc}${prep}<div class="pair">${hair}${notes}</div>${moneyP}</div>
      <div class="col-r">${chemical ? safetyPanel(c) : ''}${timeP}</div>
    </div>
    ${actions}
  </main>${nav(p.from === 'calendar' ? 'calendar' : p.from === 'locations' ? 'more' : 'today')}`;
}

function mount(root, p) {
  const a = appt(p.id);
  root.querySelectorAll('[data-sim]').forEach((b) => b.addEventListener('click', () => toast(`Simulated: ${b.dataset.sim}`)));
  root.querySelectorAll('[data-prep]').forEach((b) => b.addEventListener('change', () => {
    const it = b.dataset.prep;
    a.checklist = b.checked ? [...a.checklist, it] : a.checklist.filter((x) => x !== it);
    redraw();
  }));
  root.querySelector('#appt-notes')?.addEventListener('input', (e) => { a.notes = e.target.value; save(); });
  root.querySelector('[data-act=start]')?.addEventListener('click', () => {
    a.actualStart = clockOf(new Date());
    a.status = 'in-progress';
    redraw();
  });
  root.querySelector('[data-act=done]')?.addEventListener('click', () => {
    a.actualEnd = clockOf(new Date());
    a.status = 'done';
    redraw();
    toast('Marked done');
  });
  root.querySelector('[data-act=cancel]')?.addEventListener('click', () => cancelSheet(a));
  root.querySelector('[data-act=times]')?.addEventListener('click', () => timesSheet(a));
  root.querySelector('[data-act=pay]')?.addEventListener('click', () => paymentSheet({ apptId: a.id }));
}

export const appointment = { title: 'Appointment', render, mount };
