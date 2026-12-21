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
export function nav(active, badges = {}) {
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
export function photo(src, alt, cls, size) {
  return `<img class="${cls}" src="img/${esc(src)}" alt="${esc(alt)}" width="${size}" height="${size}" style="width:${size}px;height:${size}px">`;
}
