// S23 Print studio: pick a piece (business card, station sign, table tent, print-at-home sheet) shown in
// her branding. S24 Print studio: edit (live preview with trim, bleed and safe-area lines; fields, colors,
// photo; short-link source; Check the QR; Download PDF; Share).
// Plan: §18.3 S23/S24, §15. Reached from More and Settings (decision 46).
import { header, nav, icon, esc, info, wireInfo, toast, photo } from '../ui.js';
import { state } from '../state.js';
import { go, redraw } from '../main.js';
import { TEMPLATES, sizeLabel, previewSvg, loadQr, shortLink, shortUrl, photoDpi, makePdf, readQr, fileName, sidesOf } from '../print-kit.js';

const ORDER = ['sign', 'tent', 'card', 'sheet'];
const PHOTOS = ['hair-braids.jpg', 'hair-curls.jpg', 'hair-waves.jpg'];
const PX = { 'hair-braids.jpg': 131, 'hair-curls.jpg': 131, 'hair-waves.jpg': 146 };
let qrReady = !!window.qrcode;

function pick(p) {
  const D = state.data;
  const back = p.from === 'settings' ? ['Settings', 'settings'] : ['More', 'more'];
  return `${header({ back: back[0], backTo: back[1] })}<main class="page">
    <h1>Print studio</h1>
    <div class="pr-grid">${ORDER.map((t) => { const d = D.prints[t];
      return `<button class="card pr-tile" data-go="print-edit" data-params='{"t":"${t}","from":"${esc(p.from || 'more')}"}' data-fb="print.${t}">
        <span class="pr-thumb">${qrReady ? previewSvg(t, d, 'front', D.stylist, { guides: false }) : ''}</span>
        <b>${esc(TEMPLATES[t].name)}</b><span class="small muted">${esc(sizeLabel(t, d))}</span></button>`; }).join('')}</div>
  </main>${nav('more')}`;
}

function edit(p) {
  const D = state.data, t = TEMPLATES[p.t] ? p.t : 'card', d = D.prints[t], T = TEMPLATES[t];
  p.side ||= 'front';
  if (!sidesOf(t, d).includes(p.side)) p.side = 'front';
  const dpi = d.style === 'photo' ? photoDpi(t, d, PX[d.photo] || 300) : 300;
  const seg = (key, list, fb) => `<div class="seg" role="group" data-fb="${fb}">${list.map(([k, w]) => `<button aria-pressed="${d[key] === k}" data-set="${key}" data-val="${k}" data-fb="${fb}.${k}">${w}</button>`).join('')}</div>`;
  return `${header({ back: 'Print studio', backTo: 'print', backParams: { from: p.from } })}<main class="page">
    <h1>${esc(T.name)}</h1>
    <section class="card pr-prev" data-fb="printedit.preview">
      ${T.sides ? `<div class="seg" role="group" data-fb="printedit.side"><button aria-pressed="${p.side === 'front'}" data-side="front" data-fb="printedit.side.front">Front</button><button aria-pressed="${p.side === 'back'}" data-side="back" ${d.back ? '' : 'disabled'} data-fb="printedit.side.back">Back</button></div>` : ''}
      <div class="pr-box" id="pr-box">${qrReady ? previewSvg(t, d, p.side, D.stylist) : ''}</div>
      <p class="pr-legend small"><span class="k trim"></span>Trim <span class="k bleed"></span>Bleed <span class="k safe"></span>Safe area</p>
      ${dpi < 300 ? `<p class="bad-t small" data-fb="printedit.dpi">Photo is ${dpi} dpi at this size; 300 prints sharp.</p>` : ''}
    </section>
    <section class="sec" data-fb="printedit.fields">
      ${t === 'sign' ? `<div class="field"><span>Size</span>${seg('size', [['5x7', '5 × 7 in'], ['8.5x11', '8.5 × 11 in']], 'printedit.size')}</div>` : ''}
      ${t === 'card' ? `<label class="sw-row" data-fb="printedit.back"><span>Two sides</span><input type="checkbox" role="switch" class="switch" data-chk="back" ${d.back ? 'checked' : ''} data-fb="printedit.back.on"></label>` : ''}
      <div class="field"><span>Style</span>${seg('style', [['photo', 'Photo'], ['solid', 'Solid'], ['minimal', 'Minimal']], 'printedit.style')}</div>
      <label class="field"><span>Title</span><input data-txt="title" value="${esc(d.title)}" data-fb="printedit.title"></label>
      <label class="field"><span>Services line</span><input data-txt="line" value="${esc(d.line)}" data-fb="printedit.line"></label>
      <label class="field"><span>Handle</span><input data-txt="handle" value="${esc(d.handle)}" data-fb="printedit.handle"></label>
      <label class="sw-row" data-fb="printedit.phone"><span>Show phone</span><input type="checkbox" role="switch" class="switch" data-chk="phone" ${d.phone ? 'checked' : ''} data-fb="printedit.phone.on"></label>
      <div class="pair two"><label class="field"><span>Background</span><input type="color" data-txt="bg" value="${esc(d.bg)}" data-fb="printedit.bg"></label>
        <label class="field"><span>Text ${info('printedit.color-info', 'Colors')}</span><input type="color" data-txt="ink" value="${esc(d.ink)}" data-fb="printedit.ink"></label></div>
      ${d.style === 'photo' ? `<div class="field"><span>Photo</span><div class="pr-photos" role="group" data-fb="printedit.photo">${PHOTOS.map((f, i) => `<button aria-label="Photo ${i + 1}" aria-pressed="${d.photo === f}" data-set="photo" data-val="${f}" data-fb="printedit.photo.${f.split('.')[0]}">${photo(f, 'Your work', 'ph-sq', 56)}</button>`).join('')}</div></div>` : ''}
      <label class="field"><span>Short-link source</span><input data-txt="source" value="${esc(d.source)}" data-fb="printedit.source"></label>
      <p class="small muted" data-fb="printedit.link">${esc(shortLink(d.code))}</p>
    </section>
    <div class="btn-row"><button class="btn o" data-act="check" data-fb="printedit.check">${icon('qr')}Check the QR</button>
      <button class="btn o" data-act="share" data-fb="printedit.share">${icon('send')}Share</button></div>
    <button class="btn p block" data-act="pdf" data-fb="printedit.pdf">${icon('download')}Download PDF</button>
  </main>${nav('more')}`;
}

export async function pdfFile(t) {
  const D = state.data, d = D.prints[t];
  const b = await makePdf(t, d, D.stylist);
  return new File([b], fileName(D.stylist.name, t, d), { type: 'application/pdf' });
}
export function download(f) {
  const a = document.createElement('a');
  a.href = URL.createObjectURL(f); a.download = f.name; a.click();
  setTimeout(() => URL.revokeObjectURL(a.href), 4000);
}

function mountCommon(root) {
  if (!qrReady) loadQr().then(() => { qrReady = true; redraw(); }).catch(() => toast('The QR could not load. Try again.'));
}

function mountEdit(root, p) {
  mountCommon(root);
  const D = state.data, t = TEMPLATES[p.t] ? p.t : 'card', d = D.prints[t];
  wireInfo(root, { 'printedit.color-info': ['Colors', 'Printed colors can shift slightly from the screen.'] });
  const box = root.querySelector('#pr-box');
  const repaint = () => { if (qrReady) box.innerHTML = previewSvg(t, d, p.side, D.stylist); };
  root.querySelectorAll('[data-txt]').forEach((x) => x.addEventListener('input', () => { d[x.dataset.txt] = x.value; repaint(); }));
  root.querySelectorAll('[data-txt]').forEach((x) => x.addEventListener('change', () => state.data && redraw()));
  root.querySelectorAll('[data-chk]').forEach((x) => x.addEventListener('change', () => { d[x.dataset.chk] = x.checked; redraw(); }));
  root.querySelectorAll('[data-set]').forEach((x) => x.addEventListener('click', () => { d[x.dataset.set] = x.dataset.val; redraw(); }));
  root.querySelectorAll('[data-side]').forEach((x) => x.addEventListener('click', () => { p.side = x.dataset.side; redraw(); }));
  root.querySelector('[data-act=check]').addEventListener('click', async () => {
    const got = await readQr(d.code).catch(() => '');
    toast(got === shortUrl(d.code) ? `QR reads ${shortLink(d.code)}. It opens your page.` : 'The QR did not read. Try Download PDF again.');
  });
  root.querySelector('[data-act=pdf]').addEventListener('click', async () => {
    try { const f = await pdfFile(t); download(f); toast(`Downloaded ${f.name}`); } catch { toast('The PDF could not be made. Try again.'); }
  });
  root.querySelector('[data-act=share]').addEventListener('click', async () => {
    try {
      const f = await pdfFile(t);
      if (navigator.canShare?.({ files: [f] })) await navigator.share({ files: [f], title: f.name });
      else { download(f); toast(`Downloaded ${f.name}`); }
    } catch { /* share cancelled */ }
  });
}

export const printPick = { title: 'Print studio', render: pick, mount: mountCommon };
export const printEdit = { title: 'Print studio', render: edit, mount: mountEdit };
