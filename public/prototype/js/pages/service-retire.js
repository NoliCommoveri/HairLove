// Retiring a service (decision 55). Hide stops new bookings and keeps it on Menu marked Hidden; visits
// already booked stay. Archive lists upcoming visits and waiting requests to clear first, then takes it off
// Menu, new appointments and presets, into Menu's Archived list; Restore brings it back. Past visits keep
// its name. Plan: §4 (records are archived, not deleted), docs/design/mockup-notes.md (S16, S17).
import { icon, esc, sheet, toast } from '../ui.js';
import { state } from '../state.js';
import { redraw } from '../main.js';
import { shortDate, time } from '../fmt.js';
import { client } from '../model.js';

export function toggleHidden(s) {
  s.active = !s.active;
  redraw();
  toast(s.active ? `${s.name} shown` : `${s.name} hidden`, { undo: () => { s.active = !s.active; redraw(); } });
}

export function archiveService(s) {
  const D = state.data;
  const appts = D.appointments.filter((a) => a.service === s.id && a.status === 'confirmed' && a.day >= D.today);
  const reqs = D.requests.filter((r) => r.status === 'requested' && r.people.some((x) => x.service === s.id));
  if (appts.length || reqs.length) {
    const row = (go, params, fb, main, sub, ic) => `<button class="list-row" data-go="${go}" data-params='${JSON.stringify(params)}' data-fb="${fb}">${icon(ic)}<span class="kv"><b>${main}</b><span class="small">${sub}</span></span>${icon('next', 'chev')}</button>`;
    const { el, close } = sheet(`Archive ${s.name}`, `<p class="bad-t" role="alert">Clear these first.</p>
      ${appts.map((a) => row('appointment', { id: a.id, from: 'today' }, `svcarch.appt.${a.id}`, `${shortDate(a.day)}, ${time(a.start)}`, esc(client(a.client)?.name || ''), 'calendar')).join('')}
      ${reqs.map((r) => row('request', { id: r.id, from: 'requests' }, `svcarch.req.${r.id}`, `Request: ${esc(client(r.from)?.name || '')}`, r.times.map(([d, t]) => `${shortDate(d)}, ${time(t)}`).join(' · '), 'requests')).join('')}`, { fb: 'svcarch' });
    el.querySelectorAll('[data-go]').forEach((x) => x.addEventListener('click', close));
    return;
  }
  s.archived = true;
  redraw();
  toast(`${s.name} archived`, { undo: () => { s.archived = false; redraw(); } });
}

export function restoreService(s) {
  s.archived = false;
  redraw();
  toast(`${s.name} restored`, { undo: () => { s.archived = true; redraw(); } });
}
