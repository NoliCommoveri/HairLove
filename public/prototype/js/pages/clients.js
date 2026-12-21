// S11 Clients: search, filters (All / Overdue for touch-up / New / Balance due), the count line, and a
// row per client with last visit and next appointment; Archived shows the archived ones (decision 54); + Client opens the Client editor.
// Plan: §18.3 S11, §8.2, docs/design/mockup-notes.md (S11).
import { header, nav, icon, esc, face } from '../ui.js';
import { state } from '../state.js';
import { redraw } from '../main.js';
import { monDay, time } from '../fmt.js';
import { lastOf, nextOf, overdue, clientBalance } from '../model.js';

const FILTERS = [['all', 'All'], ['overdue', 'Overdue for touch-up'], ['new', 'New'], ['balance', 'Balance due'], ['archived', 'Archived']];

function ui() { return (state.clientsUi ||= { q: '', f: 'all' }); }

function matches(c, u) {
  if (u.q && !c.name.toLowerCase().includes(u.q.toLowerCase()) && !c.phone.replace(/\D/g, '').includes(u.q.replace(/\D/g, '') || '§')) return false;
  if (u.f === 'archived') return !!c.archived;
  if (c.archived || c.pending) return false;
  if (u.f === 'overdue') return overdue(c);
  if (u.f === 'new') return c.status === 'new';
  if (u.f === 'balance') return clientBalance(c) > 0;
  return c.status !== 'closed';
}

function row(c) {
  const last = lastOf(c), next = nextOf(c);
  return `<button class="client-row card" data-go="client" data-params='{"id":"${c.id}","from":"clients"}' data-fb="clients.row.${c.id}">
    ${face(c, 72, 'ph-sq')}
    <span class="kv"><b class="client-name">${esc(c.name)}</b>
      <span>Last visit: ${last ? monDay(last.day) : 'Never'}</span>
      <span>Next: ${next ? `${monDay(next.day)}, ${time(next.start)}` : 'Not booked'}</span></span>
    ${icon('next', 'chev')}</button>`;
}

function listHtml(u) {
  const list = state.data.clients.filter((c) => matches(c, u)).sort((a, b) => a.name.localeCompare(b.name));
  return `<p class="count-line" data-fb="clients.count">${list.length} client${list.length === 1 ? '' : 's'}</p>
    <div class="client-list">${list.map(row).join('') || '<p class="empty">No clients match</p>'}</div>`;
}

function render() {
  const u = ui();
  return `${header()}<main class="page">
    <div class="title-row"><h1>Clients</h1>
      <button class="btn l sm" data-go="client-edit" data-params='{"from":"clients"}' data-fb="clients.add">${icon('plus')}Client</button></div>
    <label class="search" data-fb="clients.search">${icon('search')}<span class="vh">Search clients</span><input id="cl-q" type="search" placeholder="Search clients" value="${esc(u.q)}"></label>
    <div class="seg wrap4 filters" role="group" aria-label="Show" data-fb="clients.filter">${FILTERS.map(([k, w]) => `<button aria-pressed="${u.f === k}" data-f="${k}" data-fb="clients.filter.${k}">${w}</button>`).join('')}</div>
    <div id="cl-list">${listHtml(u)}</div>
  </main>${nav('clients')}`;
}

function mount(root) {
  const u = ui();
  root.querySelector('#cl-q').addEventListener('input', (e) => { u.q = e.target.value; root.querySelector('#cl-list').innerHTML = listHtml(u); });
  root.querySelectorAll('[data-f]').forEach((b) => b.addEventListener('click', () => { u.f = b.dataset.f; redraw(); }));
}

export const clients = { title: 'Clients', render, mount };
