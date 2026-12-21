// S06 Calendar: week, and S07 Calendar: day. Appointments colored by location (with a key), blocks shaded,
// holds dashed (tap for Release hold / Block this number), a "now" line, and the floating +.
// Plan: §18.3 S06/S07, §5.4, §6.4 (holds), docs/design/mockup-notes.md (S06).
import { header, nav, icon, esc, sheet, toast } from '../ui.js';
import { state } from '../state.js';
import { go, redraw } from '../main.js';
import { addDays, fromKey, dow, monDay, hourLabel, time, length, range, shortDate, nowMinutes, longDate } from '../fmt.js';
import { client, service, loc } from '../model.js';

const START = 8, END = 20; // grid hours shown

function cal() {
  state.cal ||= { view: 'week', day: state.data.today };
  return state.cal;
}
const weekStart = (k) => addDays(k, -fromKey(k).getDay());
const firstName = (n) => n.split(' ')[0];
const initials = (n) => n.split(' ').map((w) => w[0]).join('');
const top = (min, H) => ((min - START * 60) / 60) * H;

function apptBlock(a, H, wide) {
  const c = client(a.client), s = service(a.service), L = loc(a.loc);
  const h = (a.minutes / 60) * H;
  const done = a.status === 'done' ? ' is-done' : '';
  const inner = wide
    ? `<b>${esc(c.name)}</b><span>${esc(s.name)} • ${length(a.minutes)}</span><span>${icon(L.kind === 'home' ? 'home' : 'pin')}${esc(L.name)}</span>`
    : `<b class="fn">${esc(firstName(c.name))}</b><b class="in">${esc(initials(c.name))}</b>`;
  return `<button class="ev loc${L.color}${done}" style="top:${top(a.start, H)}px;height:${h}px" data-go="appointment"
    data-params='{"id":"${a.id}","from":"calendar"}' data-fb="calendar.appt.${a.id}" aria-label="${esc(c.name)}, ${esc(s.name)}, ${range(a.start, a.minutes)}, ${esc(L.name)}">${inner}</button>`;
}

function buffers(a, H) {
  const L = loc(a.loc);
  return `<div class="buf" style="top:${top(a.start - L.setup, H)}px;height:${(L.setup / 60) * H}px"><span>Setup ${L.setup}m</span></div>
    <div class="buf" style="top:${top(a.start + a.minutes, H)}px;height:${(L.cleanup / 60) * H}px"><span>Cleanup ${L.cleanup}m</span></div>`;
}

function blockEl(b, H, wide) {
  return `<div class="blk" style="top:${top(b.start, H)}px;height:${(b.minutes / 60) * H}px" data-fb="calendar.block.${b.id}">
    ${wide ? `${icon('lock')}<span>${esc(b.label)} • ${time(b.start)} – ${time(b.start + b.minutes)}</span>` : ''}</div>`;
}

function holdEl(h, H, wide) {
  const c = client(h.client);
  return `<button class="hold" style="top:${top(h.start, H)}px;height:${(h.minutes / 60) * H}px" data-hold="${h.id}" data-fb="calendar.hold.${h.id}"
    aria-label="Hold for ${esc(c.name)}'s request, ${range(h.start, h.minutes)}">
    ${wide ? `<b>Hold: ${esc(c.name)}</b><span>Expires ${esc(shortDate(h.expiresDay))}, ${time(h.expiresAt)}</span>` : `<b class="fn">Hold</b><b class="in">H</b>`}</button>`;
}

function nowLine(day, H) {
  const m = nowMinutes();
  if (day !== state.data.today || m < START * 60 || m > END * 60) return '';
  return `<div class="now" style="top:${top(m, H)}px" aria-label="Now"></div>`;
}

function hours(H) {
  let s = '';
  for (let h = START; h <= END; h++) s += `<div class="hr" style="top:${(h - START) * H}px"><span>${hourLabel(h)}</span></div>`;
  return s;
}

function key() {
  const D = state.data;
  return `<div class="cal-key" data-fb="calendar.key">${D.locations.map((L) => `<span class="key"><i class="sw loc${L.color}"></i>${esc(L.name)}</span>`).join('')}
    <span class="key"><i class="sw sw-blk"></i>Block</span><span class="key"><i class="sw sw-hold"></i>Hold</span></div>`;
}

function weekView(C) {
  const D = state.data, H = 44;
  const ws = weekStart(C.day);
  const days = [...Array(7)].map((_, i) => addDays(ws, i));
  const strip = days.map((k) => `<button class="dstrip-d" aria-pressed="${k === C.day}" data-day="${k}" data-fb="calendar.day.${dow(k)}"><span>${dow(k)}</span><b>${monDay(k)}</b></button>`).join('');
  const lunch = D.blocks.filter((b) => b.every);
  const cols = days.map((k) => {
    const evs = D.appointments.filter((a) => a.day === k && !a.status.startsWith('cancel')).map((a) => apptBlock(a, H, false)).join('');
    const blks = D.blocks.filter((b) => !b.every && b.day === k).map((b) => blockEl(b, H, false)).join('');
    const holds = D.holds.filter((h) => h.day === k).map((h) => holdEl(h, H, false)).join('');
    return `<div class="col ${k === C.day ? 'sel' : ''}">${blks}${holds}${evs}${nowLine(k, H)}</div>`;
  }).join('');
  const span = lunch.map((b) => `<div class="blk span" style="top:${top(b.start, H)}px;height:${(b.minutes / 60) * H}px" data-fb="calendar.block.${b.id}">${icon('lock')}<span>${esc(b.label)} • ${time(b.start).replace(':00', '')} – ${time(b.start + b.minutes).replace(':00', '')}</span></div>`).join('');
  return `<div class="dstrip card" data-fb="calendar.strip">
      <button class="dstrip-a" data-week="-7" data-fb="calendar.prev-week" aria-label="Previous week">${icon('left')}</button>
      <div class="dstrip-days">${strip}</div>
      <button class="dstrip-a" data-week="7" data-fb="calendar.next-week" aria-label="Next week">${icon('right')}</button></div>
    ${key()}
    <div class="grid week" style="height:${(END - START) * H}px" data-fb="calendar.grid">${hours(H)}<div class="cols">${cols}${span}</div></div>`;
}

function dayView(C) {
  const D = state.data, H = 64, k = C.day;
  const evs = D.appointments.filter((a) => a.day === k && !a.status.startsWith('cancel'));
  const blks = D.blocks.filter((b) => b.every || b.day === k).map((b) => blockEl(b, H, true)).join('');
  const holds = D.holds.filter((h) => h.day === k).map((h) => holdEl(h, H, true)).join('');
  return `<div class="dstrip card one" data-fb="calendar.day-strip">
      <button class="dstrip-a" data-week="-1" data-fb="calendar.prev-day" aria-label="Previous day">${icon('left')}</button>
      <h2 class="dstrip-title">${esc(longDate(k))}</h2>
      <button class="dstrip-a" data-week="1" data-fb="calendar.next-day" aria-label="Next day">${icon('right')}</button></div>
    ${key()}
    <div class="grid day" style="height:${(END - START) * H}px" data-fb="calendar.grid">${hours(H)}
      <div class="cols"><div class="col">${evs.map((a) => buffers(a, H)).join('')}${blks}${holds}${evs.map((a) => apptBlock(a, H, true)).join('')}${nowLine(k, H)}</div></div></div>`;
}

function render() {
  const C = cal();
  return `${header()}<main class="page cal"><h1 class="vh">Calendar</h1>
    <div class="seg" role="group" aria-label="View" data-fb="calendar.view">
      <button aria-pressed="${C.view === 'week'}" data-view="week" data-fb="calendar.view.week">${icon('grid')}Week</button>
      <button aria-pressed="${C.view === 'day'}" data-view="day" data-fb="calendar.view.day">${icon('calendarDay')}Day</button></div>
    ${C.view === 'week' ? weekView(C) : dayView(C)}
  </main>
  <button class="fab" data-go="new-appointment" data-params='{"day":"${C.day}","from":"calendar"}' data-fb="calendar.add" aria-label="New appointment">${icon('plus')}</button>
  ${nav('calendar')}`;
}

function holdSheet(h) {
  const c = client(h.client), s = service(h.service), L = loc(h.loc);
  const { el, close } = sheet('Hold', `<div class="card kv" data-fb="hold.detail">
      <b>${esc(c.name)} · ${esc(s.name)}</b>
      <span>${esc(shortDate(h.day))}, ${range(h.start, h.minutes)}</span>
      <span>${icon(L.kind === 'home' ? 'home' : 'pin')} ${esc(L.name)}</span>
      <span class="muted">Expires ${esc(shortDate(h.expiresDay))}, ${time(h.expiresAt)}</span></div>
    <button class="btn p block" data-go="request" data-params='{"id":"${esc(h.request)}","from":"calendar"}' data-fb="hold.open-request">Open request</button>
    <div class="btn-row">
      <button class="btn o" data-act="release" data-fb="hold.release">Release hold</button>
      <button class="btn danger" data-act="block" data-fb="hold.block-number">${icon('ban')}Block this number</button></div>`, { fb: 'hold' });
  el.querySelector('[data-act=release]').addEventListener('click', () => {
    const D = state.data, i = D.holds.indexOf(h);
    D.holds.splice(i, 1);
    close();
    redraw();
    toast('Hold released', { undo: () => { D.holds.splice(i, 0, h); redraw(); } });
  });
  el.querySelector('[data-act=block]').addEventListener('click', () => {
    c.blockedNumber = true;
    close();
    toast(`${c.phone} blocked`, { undo: () => { c.blockedNumber = false; redraw(); } });
  });
  el.querySelector('[data-go]').addEventListener('click', close);
}

function mount(root) {
  const C = cal();
  root.querySelectorAll('[data-view]').forEach((b) => b.addEventListener('click', () => { C.view = b.dataset.view; redraw(); }));
  root.querySelectorAll('[data-day]').forEach((b) => b.addEventListener('click', () => {
    if (C.day === b.dataset.day) C.view = 'day';
    C.day = b.dataset.day;
    redraw();
  }));
  root.querySelectorAll('[data-week]').forEach((b) => b.addEventListener('click', () => { C.day = addDays(C.day, +b.dataset.week); redraw(); }));
  root.querySelectorAll('[data-hold]').forEach((b) => b.addEventListener('click', () => holdSheet(state.data.holds.find((h) => h.id === b.dataset.hold))));
}

export const calendar = { title: 'Calendar', render, mount };
