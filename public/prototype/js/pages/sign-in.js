// S01 Sign in, and its locked state (Unlock with Face ID). Face ID is simulated in the review copy.
// Plan: §3.1, §3.2, docs/design/mockup-notes.md (S01: ends at its three buttons).
import { icon, SIM, toast } from '../ui.js';
import { wordmark } from '../brand.js';
import { state } from '../state.js';
import { go } from '../main.js';

export function brandTop() {
  return `<div class="brand">
    <img class="brand-hero" src="img/hero.jpg" alt="" width="780" height="506">
    <div class="brand-mark">${wordmark('wm-big')}<svg class="swash" viewBox="0 0 300 14" aria-hidden="true"><path d="M4 9 C80 -2 220 -2 296 9 C220 4 80 4 4 9Z" fill="#b88de6"/></svg></div>
    <p class="tagline">Look good. Feel confident. Come back for more.</p>
  </div>`;
}

// A short simulated Face ID moment, then `next`.
export function faceId(next) {
  const o = document.createElement('div');
  o.className = 'faceid';
  o.setAttribute('role', 'status');
  o.innerHTML = `<div>${icon('face')}<p>Face ID</p>${SIM}</div>`;
  document.body.append(o);
  setTimeout(() => { o.remove(); next(); }, 900);
}

function screen(locked) {
  const first = locked
    ? `<button class="btn p block" data-act="unlock" data-fb="signin.unlock">${icon('face')}Unlock with Face ID</button>`
    : `<button class="btn p block" data-act="signin" data-fb="signin.faceid">${icon('face')}Sign in with Face ID</button>`;
  const rest = locked ? '' : `
    <button class="btn o block" data-go="recover" data-fb="signin.recovery-sheet">${icon('sheetLock')}Use my recovery sheet</button>
    <button class="btn o block" data-go="recover-email" data-fb="signin.email-code">${icon('mail')}Email me a code</button>`;
  return `<main class="signin"><h1 class="vh">${locked ? 'Locked' : 'Sign in'}</h1>${brandTop()}
    ${locked ? `<p class="locked-tag"><span class="pill">${icon('lock')}Locked</span></p>` : ''}
    <div class="signin-btns">${first}${rest}</div>
    <img class="brand-foot" src="img/hero-foot.jpg" alt="" width="780" height="140">
  </main>`;
}

function mount(root) {
  root.querySelector('[data-act=signin]')?.addEventListener('click', () => faceId(() => {
    state.signedIn = true;
    go('today');
  }));
  root.querySelector('[data-act=unlock]')?.addEventListener('click', () => faceId(() => {
    state.signedIn = true;
    go('today');
    toast('Unlocked');
  }));
}

export const signIn = { title: 'Sign in', noNav: true, render: () => screen(false), mount };
export const locked = { title: 'Locked', noNav: true, render: () => screen(true), mount };
