// S40 First sign-in setup: add a passkey with Face ID, then the recovery sheet, then test it.
// Plan: §3.1, §3.3, §18.3 S40.
import { icon, toast, esc, header } from '../ui.js';
import { state } from '../state.js';
import { go, redraw } from '../main.js';
import { faceId } from './sign-in.js';
import { newCode, sheetView, simButtons } from './recovery-sheet.js';

function step(n, title, body, open) {
  return `<section class="sec ${open ? '' : 'sec-off'}" data-fb="setup.step${n}">
    <div class="sec-h"><span class="n">${n}</span>${esc(title)}</div>${open ? body : ''}</section>`;
}

function render(p) {
  const s = p.step || 1;
  const done1 = s > 1 ? `<p class="ok-t">${icon('checkCircle')} Face ID added</p>` : '';
  const one = s === 1
    ? `<button class="btn p block" data-act="passkey" data-fb="setup.add-passkey">${icon('face')}Add Face ID</button>`
    : done1;
  const two = s === 2
    ? `${sheetView(p.code, 'setup')}<button class="btn p block" data-act="saved" data-fb="setup.saved-it">I saved it</button>`
    : (s > 2 ? `<p class="ok-t">${icon('checkCircle')} Sheet saved</p>` : '');
  const err = p.err ? `<p class="err bad-t" role="alert">${esc(p.err)}</p>` : '';
  const three = s === 3
    ? `<label class="field"><span>Recovery code</span><input id="test-code" autocomplete="off" autocapitalize="characters" spellcheck="false" value="${esc(p.typed || '')}" data-fb="setup.test-code"></label>${err}
       <button class="btn p block" data-act="test" data-fb="setup.test">Test my recovery sheet</button>
       <button class="link-btn" data-act="fill" data-fb="setup.fill-sample">Fill in the sample code</button>`
    : (s > 3 ? `<p class="ok-t">${icon('checkCircle')} Recovery sheet works</p>
       <button class="btn p block" data-act="finish" data-fb="setup.finish">Go to Today</button>` : '');
  return `${header()}<main class="page no-nav">
    <h1>Set up sign-in</h1>
    ${step(1, 'Add a passkey', one, s >= 1)}
    ${step(2, 'Recovery sheet', two, s >= 2)}
    ${step(3, 'Test my recovery sheet', three, s >= 3)}
  </main>`;
}

function mount(root, p) {
  const on = (a, f) => root.querySelector(`[data-act=${a}]`)?.addEventListener('click', f);
  on('passkey', () => faceId(() => { p.step = 2; p.code = newCode(); redraw(); }));
  on('saved', () => { p.step = 3; redraw(); });
  on('fill', () => { root.querySelector('#test-code').value = p.code; });
  on('test', () => {
    p.typed = root.querySelector('#test-code').value;
    const v = p.typed.trim().toUpperCase().replace(/\s/g, '');
    if (v === p.code.replace(/\s/g, '')) { p.step = 4; p.err = ''; } else p.err = "That code doesn't match the sheet. Check each group of four.";
    redraw();
  });
  on('finish', () => { state.signedIn = true; go('today'); toast('Signed in'); });
  simButtons(root, toast);
}

export const firstSetup = { title: 'Set up sign-in', noNav: true, render, mount };
