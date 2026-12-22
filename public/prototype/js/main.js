// Starts the prototype: reads the screen from the address (#today, #calendar…), draws it, and handles
// taps on anything marked data-go. Re-drawing a screen keeps its scroll position and focus (CLAUDE.md §5).
// Plan: §17.2, §17.3.
import { state, save } from './state.js';
import { icon, setBadges } from './ui.js';
import { counts } from './model.js';
import { PAGES } from './pages/index.js';
import { startComments } from './comments.js';
import { startUpdates } from './updates.js';

setBadges(counts);
// iPhones zoom the page when a field with text under 16px is tapped. This stops that; pinch to zoom still works there.
if (/iP(hone|ad|od)/.test(navigator.userAgent)) document.querySelector('meta[name=viewport]')?.setAttribute('content', 'width=device-width, initial-scale=1, maximum-scale=1, viewport-fit=cover');
const app = document.getElementById('app');
let current = null;

export function go(route, params = {}) {
  state.params = params;
  save();
  if (location.hash.slice(1) === route) draw(true);
  else location.hash = route;
}

function routeName() {
  const r = location.hash.slice(1);
  if (PAGES[r]) return r;
  if (['new', 'parent'].includes(state.hat)) return 'public';
  if (state.hat === 'owner') return 'owner';
  return state.hat === 'stylist' ? (state.signedIn ? 'today' : 'sign-in') : 'you-are';
}

function draw(toTop) {
  const r = routeName();
  const page = PAGES[r];
  const keepScroll = !toTop && current === r;
  const y = window.scrollY;
  const focusId = document.activeElement?.id;
  current = r;
  app.innerHTML = page.render(state.params) + protoButton(page);
  document.body.dataset.screen = r;
  document.title = `${page.title} · HairLove Prototype`;
  page.mount?.(app, state.params);
  if (keepScroll) {
    window.scrollTo(0, y);
    if (focusId) document.getElementById(focusId)?.focus({ preventScroll: true });
  } else {
    window.scrollTo(0, 0);
  }
  document.dispatchEvent(new CustomEvent('proto:drawn'));
}
export const redraw = () => { save(); draw(false); };

function protoButton(page) {
  if (page.noProto) return '';
  return `<button class="proto-btn ${page.noNav ? 'low' : ''}" data-go="you-are" data-fb="proto.you-are" aria-label="You are… (switch who you are)">${icon('user')}</button>`;
}

document.addEventListener('click', (e) => {
  const t = e.target.closest('[data-go]');
  if (!t || t.disabled) return;
  e.preventDefault();
  const p = t.dataset.params ? JSON.parse(t.dataset.params) : {};
  go(t.dataset.go, p);
});
window.addEventListener('hashchange', () => draw(true));
startComments();
startUpdates();
draw(true);
