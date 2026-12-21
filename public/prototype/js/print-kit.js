// Print studio kit: sizes (trim, bleed, safe area), the layout of each piece, the QR as vector paths,
// the SVG preview, the PDF (pdf-lib with the app's own fonts), and Check the QR.
// Plan: §15 (QR and print studio), §18.3 S23/S24, §24 (vendored libraries; no CDN).
import { esc } from './ui.js';

export const SHORT_HOST = 'hairlove.immotus.app';
export const shortLink = (code) => `${SHORT_HOST}/q/${code}`;
export const shortUrl = (code) => `https://${shortLink(code)}`;

// Sizes in inches. A business card trims at 3.5 × 2 with 1/16 in bleed a side (3.625 × 2.125, the
// printer's full-bleed size); the others take 1/8 in. Safe area is 1/8 in inside the trim.
// The print-at-home sheet is Avery 8371: 10 cards, 2 across and 5 down, on US letter, no bleed.
export const TEMPLATES = {
  card: { name: 'Business card', sizes: { std: [3.5, 2] }, bleed: 0.0625, safe: 0.125, sides: true },
  sign: { name: 'Station sign', sizes: { '5x7': [5, 7], '8.5x11': [8.5, 11] }, bleed: 0.125, safe: 0.25 },
  tent: { name: 'Table tent', sizes: { std: [4, 6] }, bleed: 0.125, safe: 0.2 },
  sheet: { name: 'Print at home', sizes: { std: [8.5, 11] }, bleed: 0, safe: 0.125, grid: { cols: 2, rows: 5, w: 3.5, h: 2, left: 0.75, top: 0.5 } },
};
export const sizeLabel = (t, d) => {
  const T = TEMPLATES[t];
  if (t === 'sheet') return '10 cards on a letter sheet';
  const [w, h] = T.sizes[d.size || Object.keys(T.sizes)[0]];
  return `${w} × ${h} in`;
};
export function dims(t, d) {
  const T = TEMPLATES[t];
  const [w, h] = T.sizes[d.size || Object.keys(T.sizes)[0]];
  return { w, h, b: T.bleed, safe: T.safe, W: w + 2 * T.bleed, H: h + 2 * T.bleed };
}
export const sidesOf = (t, d) => (t === 'card' && d.back ? ['front', 'back'] : ['front']);
export const fileName = (name, t, d) => `${name}-${t}${sidesOf(t, d).length > 1 ? '-front-back' : ''}.pdf`.replace(/[^\w.-]+/g, '-');

// ---- QR (vendored qrcode-generator, a classic script that defines `qrcode`) ----
const loaded = {};
export function loadScript(src) {
  loaded[src] ||= new Promise((ok, fail) => {
    const s = document.createElement('script');
    s.src = src; s.onload = ok; s.onerror = () => { delete loaded[src]; fail(new Error('load')); };
    document.head.append(s);
  });
  return loaded[src];
}
export const loadQr = () => loadScript('vendor/qrcode.js');

// The QR's dark modules as one path in module units, plus its size in modules (no quiet zone).
export function qrPath(text) {
  const q = window.qrcode(0, 'M');
  q.addData(text);
  q.make();
  const n = q.getModuleCount();
  let d = '';
  for (let r = 0; r < n; r++) for (let c = 0; c < n; c++) if (q.isDark(r, c)) d += `M${c} ${r}h1v1h-1z`;
  return { d, n };
}
const QUIET = 4; // modules of white around the code

// ---- Layout: a list of shapes in inches, top-left origin, for one side ----
// measure(text, font, size) gives a width in inches; text that would leave the safe area shrinks.
export function layout(t, d, side, measure, brand) {
  const { w, h, b, safe } = dims(t, d);
  const out = [];
  const bg = (x, y, W, H) => {
    if (d.style === 'photo') {
      out.push({ k: 'img', x, y, w: W, h: H, src: d.photo });
      out.push({ k: 'rect', x, y, w: W, h: H, fill: d.bg, op: 0.62 });
    } else out.push({ k: 'rect', x, y, w: W, h: H, fill: d.bg });
    if (d.style === 'minimal') out.push({ k: 'rect', x, y, w: Math.min(W, H) * 0.06, h: H, fill: d.ink });
  };
  const text = (s, x, y, size, font, max, anchor = 'start') => {
    if (!s) return;
    let z = size;
    while (z > size * 0.5 && measure(s, font, z) > max) z *= 0.94;
    out.push({ k: 'text', s, x, y, size: z, font, fill: d.ink, anchor });
  };
  const qr = (x, y, size) => out.push({ k: 'qr', x, y, size, url: shortUrl(d.code) });

  // A business card face, drawn into (ox, oy) with width cw × ch; `withQr` puts the QR on the right.
  const cardFace = (ox, oy, cw, ch, pad, withQr) => {
    const q = withQr ? Math.max(0.85, ch * 0.5) : 0;
    const left = ox + pad + (d.style === 'minimal' ? Math.min(cw, ch) * 0.06 : 0);
    const textW = cw - pad - (left - ox) - (withQr ? q + 0.12 : pad);
    let y = oy + pad + (brand.logo ? 0.42 : 0.24);
    if (brand.logo) out.push({ k: 'logo', x: left, y: oy + pad, w: 0.32, h: 0.32 });
    text(d.title, left, y, 0.2, 'serif-b', textW); y += 0.2;
    text(d.line, left, y, 0.095, 'sans', textW); y += 0.17;
    text(d.handle, left, y, 0.1, 'sans-b', textW); y += 0.15;
    if (d.phone) text(brand.phone, left, y, 0.1, 'sans', textW);
    if (withQr) {
      qr(ox + cw - pad - q, oy + (ch - q) / 2 - 0.06, q);
      text(shortLink(d.code), ox + cw - pad - q / 2, oy + (ch + q) / 2 + 0.04, 0.06, 'sans', q + 0.1, 'middle');
    }
  };

  if (t === 'sheet') {
    const g = TEMPLATES.sheet.grid;
    out.push({ k: 'rect', x: 0, y: 0, w, h, fill: '#ffffff' });
    for (let r = 0; r < g.rows; r++) for (let c = 0; c < g.cols; c++) {
      const x = g.left + c * g.w, y = g.top + r * g.h;
      out.push({ k: 'clip', x, y, w: g.w, h: g.h });
      bg(x, y, g.w, g.h);
      cardFace(x, y, g.w, g.h, safe, true);
      out.push({ k: 'unclip' });
    }
    return out;
  }
  bg(0, 0, w + 2 * b, h + 2 * b);
  const ox = b, oy = b;
  if (t === 'card') {
    if (side === 'back') {
      const q = 1.05;
      qr(ox + (w - q) / 2, oy + 0.22, q);
      text('Scan to book', ox + w / 2, oy + 0.22 + q + 0.2, 0.13, 'serif-b', w - 2 * safe, 'middle');
      text(shortLink(d.code), ox + w / 2, oy + 0.22 + q + 0.36, 0.08, 'sans', w - 2 * safe, 'middle');
    } else cardFace(ox, oy, w, h, safe, !d.back);
    return out;
  }
  // Station sign and table tent: title on top, a big QR, then the handle, services line and short link.
  const inner = w - 2 * safe;
  const k = w / 5;
  let y = oy + safe;
  if (brand.logo) { out.push({ k: 'logo', x: ox + w / 2 - 0.3 * k, y, w: 0.6 * k, h: 0.6 * k }); y += 0.7 * k; }
  y += 0.42 * k;
  text(d.title, ox + w / 2, y, 0.42 * k, 'serif-b', inner, 'middle');
  y += 0.32 * k;
  text(d.line, ox + w / 2, y, 0.2 * k, 'sans', inner, 'middle');
  const q = Math.min(inner, h * 0.5) * 0.78;
  const qy = y + 0.25 * k;
  qr(ox + (w - q) / 2, qy, q);
  y = qy + q + 0.45 * k;
  text(d.handle, ox + w / 2, y, 0.26 * k, 'sans-b', inner, 'middle');
  y += 0.32 * k;
  if (d.phone) { text(brand.phone, ox + w / 2, y, 0.2 * k, 'sans', inner, 'middle'); y += 0.3 * k; }
  text(shortLink(d.code), ox + w / 2, Math.min(y, oy + h - safe), 0.16 * k, 'sans', inner, 'middle');
  return out;
}

// ---- SVG preview ----
const FONT = { 'serif-b': ['Crimson Pro', 700], sans: ['Lato', 400], 'sans-b': ['Lato', 700] };
let ctx;
export function cssMeasure(s, font, size) {
  ctx ||= document.createElement('canvas').getContext('2d');
  const [fam, wt] = FONT[font];
  ctx.font = `${wt} 100px "${fam}"`;
  return (ctx.measureText(s).width / 100) * size;
}

export function previewSvg(t, d, side, brand, { guides = true, label = '' } = {}) {
  const { w, h, b, safe, W, H } = dims(t, d);
  const shapes = layout(t, d, side, cssMeasure, brand);
  let clipN = 0, open = 0;
  const id = `pv${Math.random().toString(36).slice(2, 8)}`;
  const body = shapes.map((s) => {
    if (s.k === 'rect') return `<rect x="${s.x}" y="${s.y}" width="${s.w}" height="${s.h}" fill="${esc(s.fill)}" ${s.op ? `fill-opacity="${s.op}"` : ''}/>`;
    if (s.k === 'img') return `<image href="img/${esc(s.src)}" x="${s.x}" y="${s.y}" width="${s.w}" height="${s.h}" preserveAspectRatio="xMidYMid slice"/>`;
    if (s.k === 'logo') return `<image href="${esc(brand.logo)}" x="${s.x}" y="${s.y}" width="${s.w}" height="${s.h}" preserveAspectRatio="xMidYMid meet"/>`;
    if (s.k === 'text') {
      const [fam, wt] = FONT[s.font];
      return `<text x="${s.x}" y="${s.y}" font-family="${fam}" font-weight="${wt}" font-size="${s.size}" fill="${esc(s.fill)}" text-anchor="${s.anchor}">${esc(s.s)}</text>`;
    }
    if (s.k === 'qr') {
      const { d: path, n } = qrPath(s.url);
      const m = s.size / (n + 2 * QUIET);
      return `<rect x="${s.x}" y="${s.y}" width="${s.size}" height="${s.size}" fill="#fff"/><path d="${path}" fill="#000" transform="translate(${s.x + QUIET * m} ${s.y + QUIET * m}) scale(${m})"/>`;
    }
    if (s.k === 'clip') { clipN += 1; open += 1; return `<clipPath id="${id}c${clipN}"><rect x="${s.x}" y="${s.y}" width="${s.w}" height="${s.h}"/></clipPath><g clip-path="url(#${id}c${clipN})">`; }
    if (s.k === 'unclip') { open -= 1; return '</g>'; }
    return '';
  }).join('');
  const sw = W / 300;
  let g = '';
  if (guides) {
    if (t === 'sheet') {
      const G = TEMPLATES.sheet.grid;
      for (let r = 0; r < G.rows; r++) for (let c = 0; c < G.cols; c++) {
        const x = G.left + c * G.w, y = G.top + r * G.h;
        g += `<rect class="g-trim" x="${x}" y="${y}" width="${G.w}" height="${G.h}" stroke-width="${sw}"/><rect class="g-safe" x="${x + safe}" y="${y + safe}" width="${G.w - 2 * safe}" height="${G.h - 2 * safe}" stroke-width="${sw}" stroke-dasharray="${sw * 4}"/>`;
      }
    } else {
      g = `<rect class="g-bleed" x="${sw / 2}" y="${sw / 2}" width="${W - sw}" height="${H - sw}" stroke-width="${sw}"/>
        <rect class="g-trim" x="${b}" y="${b}" width="${w}" height="${h}" stroke-width="${sw}"/>
        <rect class="g-safe" x="${b + safe}" y="${b + safe}" width="${w - 2 * safe}" height="${h - 2 * safe}" stroke-width="${sw}" stroke-dasharray="${sw * 4}"/>`;
    }
  }
  return `<svg class="pv-svg" viewBox="0 0 ${W} ${H}" role="img" aria-label="${esc(label || `${TEMPLATES[t].name} preview`)}">${body}${'</g>'.repeat(Math.max(0, open))}${g}</svg>`;
}

// Photo sharpness at print size (§15.2): pixels across ÷ inches across.
export function photoDpi(t, d, px) {
  const { W } = dims(t, d);
  const across = t === 'sheet' ? TEMPLATES.sheet.grid.w : W;
  return Math.round(px / across);
}

// ---- PDF ----
const hex = (c) => { const n = parseInt(c.slice(1), 16); return [(n >> 16 & 255) / 255, (n >> 8 & 255) / 255, (n & 255) / 255]; };
const bytes = async (url) => new Uint8Array(await (await fetch(url)).arrayBuffer());

export async function makePdf(t, d, brand) {
  const lib = await import('../vendor/pdf-lib.esm.min.js');
  await Promise.all([loadScript('vendor/fontkit.umd.min.js'), loadQr()]);
  const { PDFDocument, rgb, pushGraphicsState, popGraphicsState, rectangle, clip, endPath } = lib;
  const doc = await PDFDocument.create();
  doc.registerFontkit(window.fontkit);
  doc.setTitle(`${brand.business} ${TEMPLATES[t].name}`);
  const fonts = {
    'serif-b': await doc.embedFont(await bytes('fonts/crimson-pro-latin-700-normal.woff2')),
    sans: await doc.embedFont(await bytes('fonts/lato-latin-400-normal.woff2')),
    'sans-b': await doc.embedFont(await bytes('fonts/lato-latin-700-normal.woff2')),
  };
  const measure = (s, f, size) => fonts[f].widthOfTextAtSize(s, size);
  const photo = d.style === 'photo' ? await doc.embedJpg(await bytes(`img/${d.photo}`)) : null;
  let logo = null;
  if (brand.logo) {
    const b = await bytes(brand.logo);
    logo = brand.logo.startsWith('data:image/png') ? await doc.embedPng(b) : await doc.embedJpg(b);
  }
  const { W, H } = dims(t, d);
  const P = 72;
  for (const side of sidesOf(t, d)) {
    const page = doc.addPage([W * P, H * P]);
    const Y = (y, hgt = 0) => (H - y - hgt) * P;
    for (const s of layout(t, d, side, measure, brand)) {
      if (s.k === 'rect') page.drawRectangle({ x: s.x * P, y: Y(s.y, s.h), width: s.w * P, height: s.h * P, color: rgb(...hex(s.fill)), opacity: s.op ?? 1 });
      else if (s.k === 'img' && photo) {
        // Cover the box, cropped by a clip so nothing spills outside it.
        const r = Math.max(s.w / photo.width, s.h / photo.height);
        const iw = photo.width * r, ih = photo.height * r;
        page.pushOperators(pushGraphicsState(), rectangle(s.x * P, Y(s.y, s.h), s.w * P, s.h * P), clip(), endPath());
        page.drawImage(photo, { x: (s.x + (s.w - iw) / 2) * P, y: Y(s.y + (s.h - ih) / 2, ih), width: iw * P, height: ih * P });
        page.pushOperators(popGraphicsState());
      } else if (s.k === 'logo' && logo) {
        const r = Math.min(s.w / logo.width, s.h / logo.height);
        page.drawImage(logo, { x: s.x * P, y: Y(s.y, logo.height * r), width: logo.width * r * P, height: logo.height * r * P });
      } else if (s.k === 'text') {
        const f = fonts[s.font];
        const x = s.anchor === 'middle' ? s.x - f.widthOfTextAtSize(s.s, s.size) / 2 : s.x;
        page.drawText(s.s, { x: x * P, y: Y(s.y), size: s.size * P, font: f, color: rgb(...hex(s.fill)) });
      } else if (s.k === 'qr') {
        const { d: path, n } = qrPath(s.url);
        const m = s.size / (n + 2 * QUIET);
        page.drawRectangle({ x: s.x * P, y: Y(s.y, s.size), width: s.size * P, height: s.size * P, color: rgb(1, 1, 1) });
        page.drawSvgPath(path, { x: (s.x + QUIET * m) * P, y: Y(s.y + QUIET * m), scale: m * P, color: rgb(0, 0, 0) });
      } else if (s.k === 'clip') page.pushOperators(pushGraphicsState(), rectangle(s.x * P, Y(s.y, s.h), s.w * P, s.h * P), clip(), endPath());
      else if (s.k === 'unclip') page.pushOperators(popGraphicsState());
    }
  }
  return doc.save();
}

// ---- Check the QR: draw it on a canvas and read it back (BarcodeDetector, else vendored jsQR) ----
export async function readQr(code) {
  await loadQr();
  const { d: path, n } = qrPath(shortUrl(code));
  const m = 8, size = (n + 2 * QUIET) * m;
  const cv = document.createElement('canvas');
  cv.width = cv.height = size;
  const g = cv.getContext('2d');
  g.fillStyle = '#fff'; g.fillRect(0, 0, size, size);
  g.fillStyle = '#000'; g.setTransform(m, 0, 0, m, QUIET * m, QUIET * m); g.fill(new Path2D(path));
  if ('BarcodeDetector' in window) {
    try {
      const found = await new window.BarcodeDetector({ formats: ['qr_code'] }).detect(cv);
      if (found[0]) return found[0].rawValue;
    } catch { /* fall through to jsQR */ }
  }
  await loadScript('vendor/jsQR.js');
  const img = g.getImageData(0, 0, size, size);
  return window.jsQR(img.data, size, size)?.data || '';
}
