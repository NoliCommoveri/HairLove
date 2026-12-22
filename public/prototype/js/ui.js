// Small helpers every screen uses: escaping, icons, the short header, bottom navigation, panels,
// pills, sheets and toasts. Plan: §18.2 (components from the design guide), §17.5 (data-fb ids).
import { ICONS } from './icons.js';
import { wordmark } from './brand.js';

const ESC = { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' };
export function esc(v) {
  return String(v ?? '').replace(/[&<>"']/g, (c) => ESC[c]);
}

export function icon(name, extra = '') {
  return `<svg class="i ${extra}" viewBox="0 0 24 24" aria-hidden="true">${ICONS[name] || ''}</svg>`;
}

// The header's plum shading and satin ribbons, drawn from the guide images (S09–S18).
export const RIBBONS = `<svg class="hdr-art" viewBox="0 0 390 76" preserveAspectRatio="none" aria-hidden="true">
<defs>
<linearGradient id="hl-bg" x1="0" y1="0" x2="1" y2=".25"><stop offset="0" stop-color="#5c2a94"/><stop offset=".22" stop-color="#43176f"/><stop offset=".5" stop-color="#341058"/><stop offset=".74" stop-color="#4a1c7c"/><stop offset="1" stop-color="#2e0c50"/></linearGradient>
<linearGradient id="hl-r1" x1="0" y1="1" x2="1" y2="0"><stop offset="0" stop-color="#7a3cc0" stop-opacity=".15"/><stop offset=".45" stop-color="#a56be6"/><stop offset=".62" stop-color="#e3c6ff"/><stop offset=".8" stop-color="#8d4fd2"/><stop offset="1" stop-color="#6a2fae" stop-opacity=".5"/></linearGradient>
<linearGradient id="hl-r2" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#b98af0"/><stop offset=".18" stop-color="#6d34ae"/><stop offset=".5" stop-color="#8a4ed0"/><stop offset=".74" stop-color="#e9d2ff"/><stop offset=".88" stop-color="#a06ae2"/><stop offset="1" stop-color="#dcbcff"/></linearGradient>
<linearGradient id="hl-r3" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#7d44c2"/><stop offset=".3" stop-color="#4a1c7c"/><stop offset=".65" stop-color="#6a30ac"/><stop offset="1" stop-color="#9a62dd"/></linearGradient>
<linearGradient id="hl-r4" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#c79af8" stop-opacity=".75"/><stop offset="1" stop-color="#8247c6" stop-opacity=".12"/></linearGradient>
<linearGradient id="hl-ic" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#8a4fd0"/><stop offset="1" stop-color="#3b1163"/></linearGradient>
<linearGradient id="hl-bad" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#ee4560"/><stop offset="1" stop-color="#b3183a"/></linearGradient>
</defs>
<path d="M0 0H390V60C350 54 318 72 262 73C190 74 150 58 88 64C52 67 24 70 0 62Z" fill="url(#hl-bg)"/>
<path d="M96 0C70 18 60 40 74 65C54 66 34 68 20 66C10 40 26 12 52 0Z" fill="#8a52cf" opacity=".2"/>
<path d="M338 0C310 22 286 46 236 72C290 74 330 62 352 58C358 34 372 14 390 4V0Z" fill="#8a52cf" opacity=".26"/>
<path d="M22 0C4 16 0 38 16 60C22 66 30 67 38 67C16 54 8 28 30 0Z" fill="url(#hl-r4)"/>
<path d="M352 0C334 26 298 52 232 70C306 60 348 32 366 0Z" fill="url(#hl-r1)" opacity=".85"/>
<path d="M0 55C28 66 58 62 92 58C156 51 196 70 262 67C318 64 346 45 390 50V61C350 55 318 73 262 74C190 75 150 60 88 66C52 69 24 72 0 64Z" fill="url(#hl-r3)"/>
<path d="M0 58C28 69 58 65 92 61C156 55 196 73 262 69C316 65 344 41 390 38V46C348 48 320 70 262 73.500C194 76 156 59 92 64.500C58 67.500 28 71 0 62Z" fill="url(#hl-r2)"/>
</svg>`;
// The ribbons under the bottom navigation (S02, S03, S08).
const FOOT = `<svg class="nav-art" viewBox="0 0 390 34" preserveAspectRatio="none" aria-hidden="true">
<defs><linearGradient id="hl-f1" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#8a4fd0"/><stop offset=".3" stop-color="#d9b8ff"/><stop offset=".6" stop-color="#8f56d6"/><stop offset="1" stop-color="#e3c8ff"/></linearGradient>
<linearGradient id="hl-f2" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#4b1a7c"/><stop offset=".5" stop-color="#2f0c52"/><stop offset="1" stop-color="#5a2690"/></linearGradient></defs>
<path d="M0 12C60 30 120 14 190 22C270 32 330 22 390 8V34H0Z" fill="url(#hl-f1)"/>
<path d="M0 20C60 34 130 20 200 27C280 34 340 28 390 17V34H0Z" fill="#6a30ac"/>
<path d="M0 25C70 36 130 24 200 30C280 36 340 32 390 24V34H0Z" fill="url(#hl-f2)"/></svg>`;

// Short header: back label on the left, the wordmark in the middle, an optional action on the right.
export function header({ back = '', backTo = '', backParams = null, right = '' } = {}) {
  const b = back
    ? `<button class="back" data-go="${esc(backTo)}" ${backParams ? `data-params='${esc(JSON.stringify(backParams))}'` : ''} data-fb="header.back">${icon('back')}${esc(back)}</button>`
    : '';
  return `<header class="hdr"><div class="hdr-l">${b}</div>${wordmark('wm')}<div class="hdr-r">${right}</div>${RIBBONS}</header>`;
}

const TABS = [
  ['today', 'home', 'Today'],
  ['calendar', 'calendar', 'Calendar'],
  ['requests', 'requests', 'Requests'],
  ['clients', 'clients', 'Clients'],
  ['more', 'more', 'More'],
];
// Waiting counts on the tabs; main.js points this at the model's counts.
let badgeSource = () => ({});
export const setBadges = (f) => { badgeSource = f; };
export function nav(active) {
  const badges = { requests: badgeSource().requests };
  return `<nav class="nav" aria-label="Main">${TABS.map(([r, ic, label]) => {
    const n = badges[r] ? `<span class="badge" aria-label="${badges[r]} waiting">${badges[r]}</span>` : '';
    return `<button data-go="${r}" data-fb="nav.${r}" ${r === active ? 'aria-current="page"' : ''}>${icon(ic)}${label}${n}</button>`;
  }).join('')}${FOOT}</nav>`;
}

export function panel(ic, title, body, { fb, extra = '', cls = '' } = {}) {
  return `<section class="panel ${cls}" data-fb="${esc(fb)}"><h2 class="ph">${icon(ic)}<span class="grow">${esc(title)}</span>${extra}</h2>${body}</section>`;
}

export function pill(kind, ic, word) {
  return `<span class="pill ${kind}">${icon(ic)}${esc(word)}</span>`;
}

export const SAMPLE = '<span class="sample">Sample</span>';
export const SIM = '<span class="sim">SIMULATED</span>';

// Bottom sheet. Returns { el, close }. `onClose` runs once when it closes.
export function sheet(title, body, { fb, onClose } = {}) {
  const scrim = document.createElement('div');
  scrim.className = 'scrim';
  scrim.innerHTML = `<div class="sheet" role="dialog" aria-modal="true" aria-label="${esc(title)}" data-fb="${esc(fb)}">
    <div class="grab"></div>
    <div class="sheet-h"><h2>${esc(title)}</h2><button class="x" data-close data-fb="${esc(fb)}.close" aria-label="Close">${icon('x')}</button></div>
    ${body}</div>`;
  const prev = document.activeElement;
  let done = false;
  const close = () => {
    if (done) return;
    done = true;
    scrim.remove();
    document.removeEventListener('keydown', onKey);
    if (prev && prev.isConnected) prev.focus({ preventScroll: true });
    onClose?.();
  };
  const onKey = (e) => { if (e.key === 'Escape') close(); };
  scrim.addEventListener('click', (e) => {
    if (e.target === scrim || e.target.closest('[data-close]')) close();
  });
  document.addEventListener('keydown', onKey);
  document.body.append(scrim);
  scrim.querySelector('.sheet').focus?.();
  return { el: scrim.querySelector('.sheet'), close };
}

let toastTimer;
// Toast. With `undo`, it carries an Undo button (every destructive tap has its restore beside it).
export function toast(msg, { undo } = {}) {
  document.querySelector('.toast')?.remove();
  const t = document.createElement('div');
  t.className = 'toast';
  t.setAttribute('role', 'status');
  t.innerHTML = `<span>${esc(msg)}</span>${undo ? '<button class="toast-undo" data-fb="toast.undo">Undo</button>' : ''}`;
  if (undo) t.querySelector('button').addEventListener('click', () => { t.remove(); undo(); });
  document.body.append(t);
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => t.remove(), undo ? 6000 : 3200);
}

// Photo element for a sample picture.
// Sample pictures live in img/; one added on this device is a data: address.
export const photoSrc = (src) => (String(src).startsWith('data:image/') ? src : `img/${src}`);
export function photo(src, alt, cls, size) {
  return `<img class="${cls}" src="${esc(photoSrc(src))}" alt="${esc(alt)}" width="${size}" height="${size}" style="width:${size}px;height:${size}px">`;
}

// A client's picture, or their initials when there's none.
export function face(c, size, cls = 'ph-round') {
  if (c?.photo) return photo(c.photo, '', cls, size);
  const n = (c?.name || '?').split(/\s+/).map((w) => w[0] || '').join('').slice(0, 2).toUpperCase();
  return `<span class="${cls} initials" style="width:${size}px;height:${size}px;font-size:${Math.round(size * 0.38)}px" aria-hidden="true">${esc(n)}</span>`;
}

// On/off switch (S17, S18). `label` names it for screen readers when no text sits beside it.
export function toggle(id, on, fb, label = '') {
  return `<input type="checkbox" role="switch" class="switch" id="${esc(id)}" ${on ? 'checked' : ''} ${label ? `aria-label="${esc(label)}"` : ''} data-fb="${esc(fb)}">`;
}

// − value + stepper (S18).
export function stepper(id, value, fb, label, unit = '') {
  return `<span class="stepper" role="group" aria-label="${esc(label)}" data-fb="${esc(fb)}">
    <button type="button" data-step="${esc(id)}" data-by="-1" data-fb="${esc(fb)}.minus" aria-label="Less">−</button>
    <output id="${esc(id)}">${esc(value)}${unit}</output>
    <button type="button" data-step="${esc(id)}" data-by="1" data-fb="${esc(fb)}.plus" aria-label="More">+</button></span>`;
}

// Tabs under a header (S13).
export function tabs(list, active, fb) {
  return `<div class="tabs" role="tablist" data-fb="${esc(fb)}">${list.map(([k, w]) => `<button role="tab" aria-selected="${k === active}" data-tab="${esc(k)}" data-fb="${esc(fb)}.${esc(k)}">${esc(w)}</button>`).join('')}</div>`;
}

// Small ⓘ that opens a short help sheet (CLAUDE.md §5: help sits behind ⓘ).
export function info(fb, label) {
  return `<button class="info-btn" data-info="${esc(fb)}" data-fb="${esc(fb)}" aria-label="About ${esc(label)}">${icon('info')}</button>`;
}
export function wireInfo(root, texts) {
  root.querySelectorAll('[data-info]').forEach((b) => b.addEventListener('click', () => {
    const t = texts[b.dataset.info];
    if (t) sheet(t[0], `<p>${esc(t[1])}</p>`, { fb: `${b.dataset.info}.sheet` });
  }));
}

// Simulated actions: a toast that says what the real app would do.
export function wireSim(root) {
  root.querySelectorAll('[data-sim]').forEach((b) => b.addEventListener('click', () => toast(`Simulated: ${b.dataset.sim}`)));
}
