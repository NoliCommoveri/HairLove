// Forced update for an open copy of the online prototype: each time it comes back on screen it asks the Worker
// for the version, and an older copy gets the popup with one button. Plan: §17.2, §2.5.
import { icon } from './ui.js';
import { VERSION } from './version.js';
import { ONLINE } from './feedback.js';

async function check() {
  if (document.visibilityState !== 'visible' || document.querySelector('.blocker')) return;
  let latest;
  try { latest = (await (await fetch('/api/proto/version', { cache: 'no-store' })).json()).version; } catch { return; }
  if (!latest || latest === VERSION) return;
  const b = document.createElement('div');
  b.className = 'blocker';
  b.dataset.fb = 'update.popup';
  b.innerHTML = `<div class="blocker-box" role="alertdialog" aria-modal="true" aria-labelledby="up-h">${icon('refresh', 'big')}<h2 id="up-h">HairLove needs to update</h2><button class="btn p block" data-fb="update.now">Update now</button></div>`;
  b.querySelector('button').addEventListener('click', () => location.reload());
  document.getElementById('app').inert = true;
  document.body.append(b);
  b.querySelector('button').focus();
}
export function startUpdates() {
  if (!ONLINE) return;
  document.addEventListener('visibilitychange', check);
  check();
}
