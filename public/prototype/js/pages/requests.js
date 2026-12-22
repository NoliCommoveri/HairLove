// S03 Requests: pending booking requests as cards: New or Returning, hair photo thumbnails (current, to
// bring, inspiration), who it's for (each person on a family request), service with size and length,
// every requested time, estimate and price, location, hair, deposit, where it came from, and hold expiry
// or "Not held"; search and Filter. Plan: §18.3 S03, §6.4, docs/design/mockup-notes.md (S03).
import { header, nav, icon, esc, photo, sheet, SAMPLE } from '../ui.js';
import { state } from '../state.js';
import { redraw } from '../main.js';
import { shortDate, time, length, money } from '../fmt.js';
import { client, service, loc, holdOf, requestEstimate, HAIR_SHORT } from '../model.js';

const FILTERS = [['all', 'All'], ['new', 'New'], ['returning', 'Returning'], ['held', 'Held'], ['not-held', 'Not held']];
const STATUS = { adjusted: 'Waiting for the client', consult: 'Needs consult' };

export function holdLine(r) {
  const h = holdOf(r);
  return h ? `<span>${icon('clock')}<span>Held until ${esc(shortDate(h.expiresDay))}, <span class="nowrap">${time(h.expiresAt)}</span></span></span>` : `<span class="warn-t">${icon('alert')}Not held</span>`;
}
export const optsText = (p) => [p.size, p.len].filter(Boolean).join(' • ');
export function personLine(p) {
  const s = service(p.service);
  const ad = s.addons.filter((a) => p.addons.includes(a[0])).map((a) => a[1]);
  return [s.name, optsText(p), ...ad].filter(Boolean).join(' • ');
}

function ui() { return (state.reqUi ||= { q: '', f: 'all' }); }
function visible(r, u) {
  if (!['requested', 'adjusted', 'consult'].includes(r.status)) return false;
  const c = client(r.from);
  const names = [c, ...r.people.map((p) => client(p.client))].map((x) => x.name.toLowerCase()).join(' ');
  if (u.q && !names.includes(u.q.toLowerCase())) return false;
  if (u.f === 'new') return r.kind === 'new';
  if (u.f === 'returning') return r.kind === 'returning';
  if (u.f === 'held') return !!holdOf(r);
  if (u.f === 'not-held') return !holdOf(r);
  return true;
}

function card(r) {
  const c = client(r.from), L = loc(r.loc), e = requestEstimate(r);
  const pics = [...r.photos.current.slice(0, 1), ...r.photos.bring.slice(0, 1), ...r.photos.inspo.slice(0, 1)];
  const fam = r.people.length > 1 || r.people[0].client !== r.from;
  const dep = r.people.reduce((t, p) => t + (service(p.service).deposit || 0), 0);
  return `<section class="card req" data-fb="requests.card.${r.id}">
    <div class="req-side"><span class="badge-tag ${r.kind}">${r.kind === 'new' ? 'New' : 'Returning'}</span>${client(r.from)?.archived ? '<span class="badge-tag returning">Archived</span>' : ''}
      <div class="thumbs">${pics.map((src, i) => photo(src, ['Current hair', 'Hair to bring', 'Inspiration'][i] || '', 'ph-sq', 66)).join('')}</div></div>
    <div class="req-main">
      <h2>${esc(c.name)}${fam ? ' <span class="muted small">for</span>' : ''}</h2>
      ${fam ? r.people.map((p) => `<p class="req-person"><b>${esc(client(p.client).name)}</b><i>${esc(personLine(p))}</i></p>`).join('') : `<p class="req-svc"><i>${esc(personLine(r.people[0]))}</i></p>`}
      ${STATUS[r.status] || r.needsConsult ? `<span class="pill warn">${icon('hourglass')}${STATUS[r.status] || STATUS.consult}</span>` : ''}
      <div class="req-lines">
        ${r.times.map(([d, t]) => `<span>${icon('calendar')}${esc(shortDate(d))}, ${time(t)}</span>`).join('')}
        <span>${icon('hourglass')}<span>About ${length(e.minutes)} · <span class="nowrap">${money(e.price)} – ${money(e.high)}</span> ${SAMPLE}</span></span>
        <span>${icon(L.kind === 'home' ? 'home' : 'pin')}${esc(L.name)}</span>
        <hr>
        <span>${icon('hair')}Hair: ${r.people.map((p) => HAIR_SHORT[p.hair] || 'None').join(', ')}</span>
        <span>${icon('card')}Deposit: ${dep ? `${money(dep)} ${SAMPLE}` : 'None needed'}</span>
        <span>${icon('send')}Came from: ${esc(r.cameFrom)}</span>
        ${holdLine(r)}
      </div>
    </div>
    <div class="req-act"><button class="btn p sm req-btn" data-go="request" data-params='{"id":"${r.id}","from":"requests"}' data-fb="requests.card.${r.id}.review"><span>Review Request</span>${icon('next')}</button></div></section>`;
}

function listHtml(u) {
  const list = state.data.requests.filter((r) => visible(r, u));
  return list.map(card).join('') || `<section class="card empty-card" data-fb="requests.empty">${icon('checkCircle')}<p>No requests waiting</p></section>`;
}

function render() {
  const u = ui();
  const pending = state.data.requests.filter((r) => r.status === 'requested').length;
  const f = FILTERS.find(([k]) => k === u.f)[1];
  return `${header()}<main class="page">
    <div class="card req-title" data-fb="requests.title">${icon('calendar', 'big')}<h1>Booking Requests</h1><span class="pill">${pending} pending</span></div>
    <div class="req-tools"><label class="search" data-fb="requests.search">${icon('search')}<span class="vh">Search requests</span><input id="rq-q" type="search" placeholder="Search requests" value="${esc(u.q)}"></label>
      <button class="btn o sm" data-act="filter" data-fb="requests.filter">${icon('filter')}${u.f === 'all' ? 'Filter' : esc(f)}${icon('down')}</button></div>
    <div id="rq-list" class="req-list">${listHtml(u)}</div>
  </main>${nav('requests')}`;
}

function mount(root) {
  const u = ui();
  root.querySelector('#rq-q').addEventListener('input', (e) => { u.q = e.target.value; root.querySelector('#rq-list').innerHTML = listHtml(u); });
  root.querySelector('[data-act=filter]').addEventListener('click', () => {
    const { el, close } = sheet('Filter', `<div class="choices">${FILTERS.map(([k, w]) => `<button class="choice" aria-pressed="${u.f === k}" data-f="${k}" data-fb="reqfilter.${k}">${w}</button>`).join('')}</div>`, { fb: 'reqfilter' });
    el.querySelectorAll('[data-f]').forEach((b) => b.addEventListener('click', () => { u.f = b.dataset.f; close(); redraw(); }));
  });
}

export const requests = { title: 'Requests', render, mount };
