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

const WAVE = `<svg class="hdr-wave" viewBox="0 0 390 26" preserveAspectRatio="none" aria-hidden="true">
<path d="M0 10 C90 30 180 0 270 8 C320 12 360 18 390 6 L390 26 L0 26Z" fill="rgba(200,160,240,.55)"/>
<path d="M0 16 C100 30 200 6 290 14 C340 18 370 22 390 14 L390 26 L0 26Z" fill="var(--bg)"/></svg>`;

// Short header: back label on the left, the wordmark in the middle, an optional action on the right.
export function header({ back = '', backTo = '', backParams = null, right = '' } = {}) {
  const b = back
    ? `<button class="back" data-go="${esc(backTo)}" ${backParams ? `data-params='${esc(JSON.stringify(backParams))}'` : ''} data-fb="header.back">${icon('back')}${esc(back)}</button>`
    : '';
  return `<header class="hdr"><div class="hdr-l">${b}</div>${wordmark('wm')}<div class="hdr-r">${right}</div>${WAVE}</header>`;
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
  }).join('')}</nav>`;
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
