// The recovery sheet as shown on screen: the code written out and as a QR, with Print and Save.
// The QR here is a drawn sample (it doesn't scan); Print and Save are simulated in the review copy.
// Plan: §3.3 (recovery sheet), §18.3 S40/S41.
import { icon, esc, SIM, SAMPLE } from '../ui.js';

export function newCode() {
  const A = 'ABCDEFGHJKMNPQRSTUVWXYZ23456789';
  let s = '';
  for (let i = 0; i < 20; i++) s += A[Math.floor(Math.random() * A.length)] + ((i % 4 === 3 && i < 19) ? '-' : '');
  return s;
}

function sampleQr(code) {
  let h = 2166136261;
  for (const ch of code) h = Math.imul(h ^ ch.charCodeAt(0), 16777619);
  const n = 25, cells = [];
  const finder = (x, y) => [[0, 0], [n - 7, 0], [0, n - 7]].some(([fx, fy]) => x >= fx && x < fx + 7 && y >= fy && y < fy + 7);
  for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) {
    if (finder(x, y)) continue;
    h = Math.imul(h ^ (x * 31 + y), 2246822519) >>> 0;
    if (h & 1) cells.push(`M${x} ${y}h1v1h-1z`);
  }
  const f = (x, y) => `<path d="M${x} ${y}h7v7h-7z M${x + 1} ${y + 1}v5h5v-5z" fill-rule="evenodd"/><path d="M${x + 2} ${y + 2}h3v3h-3z"/>`;
  return `<svg class="qr" viewBox="-2 -2 29 29" role="img" aria-label="Recovery code as a QR (sample)"><rect x="-2" y="-2" width="29" height="29" fill="#fff"/><g fill="#2b1142">${f(0, 0)}${f(n - 7, 0)}${f(0, n - 7)}<path d="${cells.join('')}"/></g></svg>`;
}

export function sheetView(code, fb) {
  return `<div class="card rsheet" data-fb="${fb}.sheet">
    <div class="rsheet-top">${sampleQr(code)}
      <div class="kv"><span class="muted small">Recovery code</span><b class="code">${esc(code)}</b>${SAMPLE}</div></div>
    <div class="btn-row">
      <button class="btn o sm" data-sim="Print opens the print dialog" data-fb="${fb}.print">${icon('printer')}Print</button>
      <button class="btn o sm" data-sim="Save downloads the sheet as a PDF" data-fb="${fb}.save">${icon('download')}Save</button>
    </div></div>`;
}

export function simButtons(root, toast) {
  root.querySelectorAll('[data-sim]').forEach((b) => b.addEventListener('click', () => toast(`Simulated: ${b.dataset.sim}`)));
}
export { SIM };
