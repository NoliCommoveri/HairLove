// S16 Menu: services by category in header bands, each row with its photo, time, and the "from" price
// once on the right; + Service opens the Service editor; Time vs. menu opens from here (decision 46).
// Plan: §18.3 S16, §4 (Service), docs/design/mockup-notes.md (S16).
import { header, nav, icon, esc, photo, SAMPLE } from '../ui.js';
import { state } from '../state.js';
import { redraw } from '../main.js';
import { length, money } from '../fmt.js';

const CAT_ICON = { Braids: 'hair', Installs: 'box', 'Cut & Style': 'scissors', 'Color & Chemical': 'flask' };

function render(p) {
  const D = state.data;
  const live = D.services.filter((s) => !s.archived), old = D.services.filter((s) => s.archived);
  const cats = [...new Set(live.map((s) => s.category))];
  const back = p.from === 'more' || !p.from ? ['More', 'more'] : ['Today', 'today'];
  return `${header({ back: back[0], backTo: back[1] })}<main class="page">
    <div class="title-row"><h1>Services</h1>
      <button class="btn l sm" data-go="service" data-params='{"from":"menu"}' data-fb="menu.add">${icon('plus')}Service</button></div>
    <button class="btn o block" data-go="time-menu" data-params='{"from":"menu"}' data-fb="menu.time-vs-menu">${icon('hourglass')}Time vs. menu</button>
    ${cats.map((cat) => `<section class="panel" data-fb="menu.cat.${esc(cat)}"><h2 class="ph">${icon(CAT_ICON[cat] || 'scissors')}<span class="grow">${esc(cat)}</span></h2>
      ${live.filter((s) => s.category === cat).map((s) => `<button class="svc-row" data-go="service" data-params='{"id":"${s.id}","from":"menu"}' data-fb="menu.service.${s.id}">
        ${photo(s.photo, '', 'ph-sq', 64)}
        <span class="kv"><b>${esc(s.name)}</b><span>${length(s.minutes)}${s.active ? '' : ' • Hidden'}${s.chemical ? ' • Chemical' : ''}</span></span>
        <span class="from"><span>From</span><b>${money(s.price)}</b>${SAMPLE}</span>${icon('next', 'chev')}</button>`).join('')}</section>`).join('')}
    ${old.length ? `<button class="btn l block" data-act="arch" aria-expanded="${!!p.arch}" data-fb="menu.archived">${icon('box')}Archived (${old.length})${icon(p.arch ? 'up' : 'down')}</button>
      ${p.arch ? `<section class="card" data-fb="menu.archived.list">${old.map((s) => `<button class="list-row" data-go="service" data-params='{"id":"${s.id}","from":"menu"}' data-fb="menu.archived.${s.id}">${icon('box')}<span class="kv"><b>${esc(s.name)}</b><span class="small">${esc(s.category)}</span></span>${icon('next', 'chev')}</button>`).join('')}</section>` : ''}` : ''}
  </main>${nav('more')}`;
}

function mount(root, p) {
  root.querySelector('[data-act=arch]')?.addEventListener('click', () => { p.arch = !p.arch; redraw(); root.querySelector('[data-act=arch]')?.focus({ preventScroll: true }); });
}

export const menu = { title: 'Menu', render, mount };
