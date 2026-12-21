// Archive and Restore for a client she no longer serves (decision 54). Upcoming visits, waiting requests and a
// balance owed are listed to clear first. A parent's children are offered with a tick each; an unticked child
// stays, with their other guardian as primary. Archived clients leave Clients, pickers and counts; history and
// money stay. Plan: §4 (records are archived, not deleted), docs/design/mockup-notes.md (S12).
import { icon, esc, sheet, toast, SAMPLE } from '../ui.js';
import { state } from '../state.js';
import { redraw } from '../main.js';
import { shortDate, time, money } from '../fmt.js';
import { client, service, clientBalance } from '../model.js';

function blockers(c) {
  const D = state.data;
  return {
    appts: D.appointments.filter((a) => a.client === c.id && a.status === 'confirmed' && a.day >= D.today),
    reqs: D.requests.filter((r) => r.status === 'requested' && (r.from === c.id || r.people.some((x) => x.client === c.id))),
    owed: clientBalance(c),
  };
}

const row = (go, params, fb, main, sub, ic) => `<button class="list-row" data-go="${go}" data-params='${JSON.stringify(params)}' data-fb="${fb}">${icon(ic)}<span class="kv"><b>${main}</b><span class="small">${sub}</span></span>${icon('next', 'chev')}</button>`;

function blockSheet(people) {
  const seen = new Set();
  const parts = people.map((c) => {
    const b = blockers(c);
    b.reqs = b.reqs.filter((r) => !seen.has(r.id) && seen.add(r.id));
    const name = people.length > 1 ? `<h3>${esc(c.name)}</h3>` : '';
    const rows = [
      ...b.appts.map((a) => row('appointment', { id: a.id, from: 'today' }, `clientarch.appt.${a.id}`, `${shortDate(a.day)}, ${time(a.start)}`, esc(service(a.service)?.name || ''), 'calendar')),
      ...b.reqs.map((r) => row('request', { id: r.id, from: 'requests' }, `clientarch.req.${r.id}`, 'Request waiting', r.times.map(([d, t]) => `${shortDate(d)}, ${time(t)}`).join(' · '), 'requests')),
      ...(b.owed > 0 ? [row('client', { id: c.id, from: 'clients' }, `clientarch.owed.${c.id}`, `Balance owed: ${money(b.owed)}`, SAMPLE, 'scale')] : []),
    ];
    return rows.length ? name + rows.join('') : '';
  }).join('');
  const { el, close } = sheet('Archive', `<p class="bad-t" role="alert">Clear these first.</p>${parts}`, { fb: 'clientarch' });
  el.querySelectorAll('[data-go]').forEach((x) => x.addEventListener('click', close));
}

function doArchive(people) {
  const before = JSON.stringify(people.map((c) => [c.id, !!c.archived]));
  people.forEach((c) => { c.archived = true; });
  // A child who stays, whose primary guardian was archived, gets another guardian as primary.
  const touched = [];
  state.data.clients.filter((k) => k.minor && !k.archived && people.some((g) => g.id === k.primary)).forEach((k) => {
    const other = (k.guardians || []).map(client).find((g) => g && !g.archived);
    touched.push([k.id, k.primary]);
    if (other) k.primary = other.id;
  });
  redraw();
  const word = people.length > 1 ? `${people[0].name} and ${people.length - 1} more archived` : `${people[0].name} archived`;
  toast(word, { undo: () => {
    JSON.parse(before).forEach(([id, was]) => { client(id).archived = was; });
    touched.forEach(([id, p]) => { client(id).primary = p; });
    redraw();
  } });
}

export function archiveClient(c) {
  const kids = (c.children || []).map(client).filter((k) => k && !k.archived);
  const go = (people) => (people.some((x) => { const b = blockers(x); return b.appts.length || b.reqs.length || b.owed > 0; }) ? blockSheet(people) : doArchive(people));
  if (!kids.length) { go([c]); return; }
  const { el, close } = sheet(`Archive ${c.name}`, `<p><b>Archive the children too</b></p>
    ${kids.map((k) => `<label class="check"><input type="checkbox" data-kid="${k.id}" checked data-fb="clientarch.kid.${k.id}">${esc(k.name)}</label>`).join('')}
    <button class="btn p block" data-act="ok" data-fb="clientarch.ok">${icon('box')}Archive</button>`, { fb: 'clientarch' });
  el.querySelector('[data-act=ok]').addEventListener('click', () => {
    const picked = [...el.querySelectorAll('[data-kid]:checked')].map((x) => client(x.dataset.kid));
    close();
    go([c, ...picked]);
  });
}

export function restoreClient(c) {
  c.archived = false;
  redraw();
  toast(`${c.name} restored`, { undo: () => { c.archived = true; redraw(); } });
}
