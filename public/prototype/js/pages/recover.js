// S41 Recover access: Use my recovery sheet (type or scan the code; waits after wrong codes), Email me a
// code (6-digit entry; the over-budget message), and an owner reset link opened. Each ends by adding a new
// passkey and getting a fresh sheet. Plan: §3.3, §10, §18.3 S41.
import { icon, toast, esc, header, SIM, SAMPLE } from '../ui.js';
import { state } from '../state.js';
import { go, redraw } from '../main.js';
import { faceId } from './sign-in.js';
import { newCode, sheetView, simButtons } from './recovery-sheet.js';

const SAMPLE_SHEET = 'HL7Q-4M2X-9KPD-T3VA-8RWN';
const SAMPLE_EMAIL_CODE = '482916';
const FREE_TRIES = 5;

// Shared ending: add a passkey, then a fresh sheet.
function finishSteps(p) {
  if (p.phase === 'passkey') {
    return `<section class="sec" data-fb="recover.passkey"><div class="sec-h"><span class="n">${icon('check')}</span>Code accepted</div>
      <button class="btn p block" data-act="passkey" data-fb="recover.add-passkey">${icon('face')}Add Face ID</button></section>`;
  }
  return `<section class="sec" data-fb="recover.fresh"><div class="sec-h"><span class="n">${icon('check')}</span>New recovery sheet</div>
    <p class="ok-t">${icon('checkCircle')} Face ID added</p>
    ${sheetView(p.code, 'recover')}
    <button class="btn p block" data-act="done" data-fb="recover.done">I saved it</button></section>`;
}

function sheetEntry(p) {
  const now = Date.now();
  const waitLeft = p.waitUntil ? Math.ceil((p.waitUntil - now) / 1000) : 0;
  const tries = p.tries || 0;
  let msg = '';
  if (waitLeft > 0) msg = `<p class="bad-t" role="alert">Too many wrong codes. Try again in ${waitLeft} seconds.</p>`;
  else if (tries > 0) msg = `<p class="bad-t" role="alert">That code doesn't match. ${Math.max(FREE_TRIES - tries, 0)} tries left before a wait.</p>`;
  return `<section class="sec" data-fb="recover.sheet-entry">
    <label class="field"><span>Recovery code</span>
      <input id="rc-code" autocomplete="off" autocapitalize="characters" spellcheck="false" value="${esc(p.typed || '')}" data-fb="recover.code"></label>
    ${msg}
    <button class="btn p block" data-act="use" data-fb="recover.use" ${waitLeft > 0 ? 'disabled' : ''}>Use this code</button>
    <button class="btn o block" data-act="scan" data-fb="recover.scan">${icon('qr')}Scan the code</button>
    <button class="link-btn" data-act="fill" data-fb="recover.fill-sample">Fill in the sample code</button>
  </section>`;
}

function emailEntry(p) {
  const sent = p.sent || 0;
  if (sent > 3) {
    return `<section class="sec" data-fb="recover.over-budget">
      <p class="bad-t" role="alert">${icon('alert')} No more codes today. Use your recovery sheet.</p>
      <button class="btn p block" data-go="recover" data-fb="recover.to-sheet">${icon('sheetLock')}Use my recovery sheet</button></section>`;
  }
  if (!sent) {
    return `<section class="sec" data-fb="recover.email-ask">
      <p>t•••@example.com ${SAMPLE}</p>
      <button class="btn p block" data-act="send" data-fb="recover.send-code">${icon('mail')}Email me a code</button></section>`;
  }
  const err = p.err ? `<p class="bad-t" role="alert">${esc(p.err)}</p>` : '';
  return `<section class="sec" data-fb="recover.email-entry">
    <p>${icon('mail')} Code sent to t•••@example.com ${SIM}</p>
    <label class="field"><span>6-digit code</span>
      <input id="ec-code" class="code-in" inputmode="numeric" autocomplete="one-time-code" maxlength="6" value="${esc(p.typed || '')}" data-fb="recover.email-code"></label>
    ${err}
    <button class="btn p block" data-act="use-email" data-fb="recover.use-email">Use this code</button>
    <div class="btn-row">
      <button class="btn o sm" data-act="send" data-fb="recover.resend">Send a new code</button>
      <button class="btn o sm" data-act="fill-email" data-fb="recover.fill-email">Fill in the sample code</button>
    </div></section>`;
}

function resetEntry() {
  return `<section class="sec" data-fb="recover.reset-link">
    <div class="sec-h">${icon('key')}Reset link from the owner</div>
    <p class="muted small">Works once · expires in 24 hours</p>
    <button class="btn p block" data-act="accept-reset" data-fb="recover.reset-continue">Continue</button></section>`;
}

function page(kind, title) {
  const render = (p) => {
    const body = p.phase ? finishSteps(p) : kind === 'sheet' ? sheetEntry(p) : kind === 'email' ? emailEntry(p) : resetEntry();
    return `${header({ back: 'Sign in', backTo: 'sign-in' })}<main class="page no-nav"><h1>${esc(title)}</h1>${body}</main>`;
  };
  const mount = (root, p) => {
    const on = (a, f) => root.querySelector(`[data-act=${a}]`)?.addEventListener('click', f);
    const toPasskey = () => { p.phase = 'passkey'; p.err = ''; p.typed = ''; redraw(); };
    on('fill', () => { root.querySelector('#rc-code').value = SAMPLE_SHEET; });
    on('scan', () => toast('Simulated: opens the camera to scan the QR'));
    on('use', () => {
      p.typed = root.querySelector('#rc-code').value;
      if (p.typed.trim().toUpperCase() === SAMPLE_SHEET) return toPasskey();
      p.tries = (p.tries || 0) + 1;
      if (p.tries >= FREE_TRIES) {
        const wait = 30 * 2 ** (p.tries - FREE_TRIES);
        p.waitUntil = Date.now() + wait * 1000;
        setTimeout(() => { if (location.hash === '#recover') redraw(); }, wait * 1000 + 50);
      }
      redraw();
    });
    on('send', () => { p.sent = (p.sent || 0) + 1; p.err = ''; redraw(); if (p.sent <= 3) toast('Simulated: code emailed'); });
    on('fill-email', () => { root.querySelector('#ec-code').value = SAMPLE_EMAIL_CODE; });
    on('use-email', () => {
      p.typed = root.querySelector('#ec-code').value;
      if (p.typed.trim() === SAMPLE_EMAIL_CODE) return toPasskey();
      p.err = "That code doesn't match. Check the latest email, or send a new code.";
      redraw();
    });
    on('accept-reset', toPasskey);
    on('passkey', () => faceId(() => { p.phase = 'sheet'; p.code = newCode(); redraw(); }));
    on('done', () => { state.signedIn = true; go('today'); toast('Signed in'); });
    simButtons(root, toast);
  };
  return { title, noNav: true, render, mount };
}

export const recover = page('sheet', 'Use my recovery sheet');
export const recoverEmail = page('email', 'Email me a code');
export const recoverReset = page('reset', 'Reset sign-in');
