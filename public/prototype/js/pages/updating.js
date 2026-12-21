// S26 Updating / Needs update: the full-screen "Updating HairLove…" shown on open when a newer version
// is out, and the blocking "HairLove needs to update" popup with one button, Update now. Nothing behind
// the popup can be tapped. Both are simulated here. Plan: §18.3 S26, §2.5.
import { icon, SIM } from '../ui.js';
import { wordmark } from '../brand.js';
import { go } from '../main.js';
import { today } from './today.js';

export const updating = {
  title: 'Updating HairLove…', noNav: true,
  render: () => `<main class="updating" data-fb="updating.screen" aria-busy="true">
      ${wordmark('wm-big upd-wm')}
      <div class="spinner" aria-hidden="true"></div>
      <h1 role="status">Updating HairLove…</h1>${SIM}</main>`,
  mount: () => {
    setTimeout(() => { if (location.hash === '#updating') go('sign-in'); }, 2500);
  },
};

export const needsUpdate = {
  title: 'HairLove needs to update',
  render: () => `<div inert aria-hidden="true">${today.render()}</div>
    <div class="blocker" data-fb="needs-update.popup"><div class="blocker-box" role="alertdialog" aria-modal="true" aria-labelledby="nu-h">
      ${icon('refresh', 'big')}<h2 id="nu-h">HairLove needs to update</h2>${SIM}
      <button class="btn p block" data-go="updating" data-fb="needs-update.update-now">Update now</button></div></div>`,
  mount: (root) => root.querySelector('[data-fb="needs-update.update-now"]').focus(),
};
