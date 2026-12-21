// S02 Today: the date, today's appointments grouped by location, and the count tiles
// (Requests Waiting, To Send, Not Sent, Running Late). Plan: §18.3 S02, docs/design/mockup-notes.md (S02).
import { header, nav, icon, esc, pill, photo } from '../ui.js';
import { state } from '../state.js';
import { range, length, monDay, nowMinutes } from '../fmt.js';
import { client, service, loc, depositRow, runningLate, HAIR_SHORT } from '../model.js';

export function statusPill(a, late) {
  if (a.status.startsWith('cancel')) return pill('bad', 'ban', 'Cancelled');
  if (a.status === 'done') return pill('', 'checkCircle', 'Done');
  if (a.status === 'in-progress') return pill('', 'play', 'In progress');
  if (late) return pill('bad', 'alert', 'Running late');
  return pill('ok', 'checkCircle', 'Confirmed');
}

export function depositLine(a) {
  const dep = depositRow(a);
  const s = service(a.service);
  if (dep) return `<span class="ok-t">${icon('shield')}Deposit: Recorded</span>`;
  if (s && s.deposit) return `<span class="warn-t">${icon('clock')}Deposit: Not recorded</span>`;
  return `<span class="muted">${icon('shield')}Deposit: None needed</span>`;
}

function row(a, now) {
  const c = client(a.client);
  const s = service(a.service);
  const L = loc(a.loc);
  const late = runningLate(a, state.data.today, now);
  const [t1, t2] = range(a.start, a.minutes).split(' – ');
  return `<button class="appt-row" data-go="appointment" data-params='{"id":"${a.id}","from":"today"}' data-fb="today.appt.${a.id}">
    <span class="appt-time"><b>${t1} –</b><b>${t2}</b><span class="chip">${icon(L.kind === 'home' ? 'home' : 'pin')}${esc(L.name)}</span></span>
    ${photo(a.hairPhoto || c.photo, '', 'ph-sq appt-ph', 76)}
    <span class="appt-info">
      <span class="row-top"><b class="appt-name">${esc(c.name)}</b>${statusPill(a, late)}</span>
      <span>${esc(s.name)} • ${length(a.minutes)}</span>
      <span class="small">${icon('hair')}Hair: ${HAIR_SHORT[a.hairSource] || 'None'}</span>
      <span class="small">${depositLine(a)}</span>
    </span>
    ${icon('next', 'chev')}
  </button>`;
}

function tile(fb, ic, n, label, go, params = '', cls = '') {
  return `<button class="tile ${cls}" data-go="${go}" ${params ? `data-params='${params}'` : ''} data-fb="today.tile.${fb}">
    <span class="tile-ic">${icon(ic)}</span><span class="tile-t"><b>${n}</b><span>${label}</span></span>${icon('next', 'chev')}</button>`;
}

function render() {
  const D = state.data;
  const now = nowMinutes();
  const list = D.appointments.filter((a) => a.day === D.today && !a.status.startsWith('cancel')).sort((a, b) => a.start - b.start);
  const groups = D.locations.map((L) => [L, list.filter((a) => a.loc === L.id)]).filter(([, l]) => l.length);
  const late = list.filter((a) => runningLate(a, D.today, now));
  const body = list.length
    ? groups.map(([L, l]) => `<div class="loc-group" data-fb="today.loc.${L.id}"><h3 class="loc-h">${icon(L.kind === 'home' ? 'home' : 'pin')}${esc(L.name)}</h3>${l.map((a) => row(a, now)).join('')}</div>`).join('')
    : '<p class="empty">No appointments today</p>';
  const lateParams = late[0] ? `{"id":"${late[0].id}","from":"today"}` : '';
  return `${header()}<main class="page">
    <div class="card date-card" data-fb="today.date">
      ${icon('calendar', 'big')}<h1>Today, ${monDay(D.today)}</h1>
      <button class="btn o sm" data-go="calendar" data-fb="today.view-calendar">View Calendar${icon('next')}</button>
    </div>
    <section class="panel" data-fb="today.appointments"><h2 class="ph">${icon('clipboard')}<span class="grow">Today's Appointments</span><span class="count">${list.length}</span></h2>${body}</section>
    <div class="tiles">
      ${tile('requests', 'requests', D.counts.requests, 'Requests Waiting', 'requests')}
      ${tile('to-send', 'send', D.counts.toSend, 'To Send', 'not-built', '{"name":"To send","back":"today"}')}
      ${tile('not-sent', 'mail', D.counts.notSent, 'Not Sent', 'not-built', '{"name":"Not sent","back":"today"}')}
      ${tile('late', 'triangle', late.length, late.length === 1 ? 'Appointment Running Late' : 'Appointments Running Late', late.length ? 'appointment' : 'today', lateParams, late.length ? 'alert' : '')}
    </div>
  </main>${nav('today', { requests: D.counts.requests })}`;
}

export const today = { title: 'Today', render };
