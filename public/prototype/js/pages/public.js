// S27 Public page: her hero photo, business name, where she works (the area only, until the address
// rule allows more), about, menu with time and "from" price, policies, and Book. Tapping a service
// opens booking with it filled in. Portfolio and Lost your link? come in R3.
// Plan: §18.3 S27, §6.1, §7.1, decisions 10, 41, 59, 62; the top is Sign in's (docs/design/mockup-notes.md).
import { icon, esc, photo, photoSrc, SAMPLE } from '../ui.js';
import { state } from '../state.js';
import { go } from '../main.js';
import { length, money } from '../fmt.js';
import { locationText } from '../model.js';
import { publicServices, bookLocs, policies, startWith } from '../booking.js';

export const consultTag = (s, been = '') => (s.consult === 'always' || (s.consult === 'new_client' && been === 'no') ? '<span class="pill">Consult first</span>'
  : s.consult === 'new_client' && !been ? '<span class="pill">Consult first: new clients</span>' : '');

// One service on the public page and in booking's list.
export function serviceRow(s, attrs, fb, been) {
  return `<button class="svc-row pub-svc" ${attrs} data-fb="${esc(fb)}">${photo(s.photo, '', 'ph-sq', 56)}
    <span class="kv"><b>${esc(s.name)}</b><span>${length(s.minutes)}</span>${consultTag(s, been)}</span>
    <span class="from"><span>From</span><b>${money(s.price)}</b></span>${icon('next', 'chev')}</button>`;
}

// Her photo in Sign in's branded top. The sample photo already has the waves drawn in.
export function heroTop({ back = '', small = false } = {}) {
  const B = state.data.stylist, own = B.page.photo !== 'hero.jpg';
  return `<div role="banner" class="brand pub-top ${small ? 'small-top' : ''}">
    <div class="pub-hero"><img class="brand-hero ${own ? 'own' : ''}" src="${esc(photoSrc(B.page.photo))}" alt="" width="780" height="506">
      ${own || small ? '<svg class="hdr-wave" viewBox="0 0 390 26" preserveAspectRatio="none" aria-hidden="true"><path d="M0 10 C90 30 180 0 270 8 C320 12 360 18 390 6 L390 26 L0 26Z" fill="rgba(200,160,240,.55)"/><path d="M0 16 C100 30 200 6 290 14 C340 18 370 22 390 14 L390 26 L0 26Z" fill="var(--bg)"/></svg>' : ''}${back}</div>
    <${small ? 'p' : 'h1'} class="pub-name">${esc(B.business)}</${small ? 'p' : 'h1'}>
    <svg class="swash" viewBox="0 0 300 14" aria-hidden="true"><path d="M4 9 C80 -2 220 -2 296 9 C220 4 80 4 4 9Z" fill="#b88de6"/></svg></div>`;
}

function render() {
  const D = state.data, P = D.stylist.page, list = publicServices(), pol = policies();
  const cats = [...new Set(list.map((s) => s.category))];
  const back = state.pubFrom ? `<button class="back pub-back" data-go="my-page" data-fb="public.back">${icon('back')}My page</button>` : '';
  return `${heroTop({ back })}<main class="page pub">
    <div class="pub-where" data-fb="public.where">${bookLocs().map((l) => `<span>${icon(l.kind === 'home' ? 'home' : 'pin')}${esc(l.release === 'public' ? `${locationText(l)} (${l.area})` : locationText(l))}</span>`).join('')}</div>
    ${P.about.trim() ? `<section class="card pub-about" data-fb="public.about"><h2>About</h2><p>${esc(P.about)} ${SAMPLE}</p></section>` : ''}
    <section class="panel" data-fb="public.menu"><h2 class="ph">${icon('scissors')}<span class="grow">Menu</span></h2>
      ${cats.map((c) => `<h3 class="pub-cat">${esc(c)}${c === cats[0] ? ` ${SAMPLE}` : ''}</h3>${list.filter((s) => s.category === c).map((s) => serviceRow(s, `data-svc="${esc(s.id)}"`, `public.service.${s.id}`)).join('')}`).join('') || '<p class="empty">No services to book online</p>'}</section>
    ${pol.length ? `<section class="card" data-fb="public.policies"><h2>Policies ${SAMPLE}</h2><ul class="pub-pol">${pol.map((x) => `<li>${esc(x)}</li>`).join('')}</ul></section>` : ''}
  </main><img class="brand-foot" src="img/hero-foot.jpg" alt="" width="780" height="140">
  ${list.length ? `<div class="book-bar one"><button class="btn p block" data-act="book" data-fb="public.book">${icon('calendarPlus')}Book</button></div>` : ''}`;
}

function mount(root) {
  root.querySelector('[data-act=book]')?.addEventListener('click', () => { startWith(); go('book'); });
  root.querySelectorAll('[data-svc]').forEach((b) => b.addEventListener('click', () => { startWith(b.dataset.svc); go('book'); }));
}

export const publicPage = { title: 'Public page', render, mount };
