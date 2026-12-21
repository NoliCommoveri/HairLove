// S17 Service editor: name, category, base minutes (with a door to Time vs. menu), base price, chemical
// flag; the size × length grid (+minutes, +price, and the full number of
// hair packs, blank for no number; decision 68); add-ons; prep checklist; aftercare;
// deposit; consult rule; allowed locations. Prices are samples. Also used for + Service.
// Plan: §18.3 S17, §4 (Service, OptionGroup, AddOn), docs/design/mockup-notes.md (S17).
import { toggleHidden, archiveService, restoreService } from './service-retire.js';
import { header, nav, icon, esc, toggle, info, wireInfo, sheet, toast, SAMPLE } from '../ui.js';
import { state } from '../state.js';
import { go, redraw } from '../main.js';
import { money } from '../fmt.js';
import { service, notesNow, newlyAffected } from '../model.js';
import { affectedSheet } from './affected.js';

const CONSULT = [['never', 'Never'], ['new_client', 'New clients'], ['always', 'Always']];
const HELP = {
  'service.chemical-info': ['Chemical service', 'Appointments and requests for this service show the chemical-safety panel: history, patch tests, allergies and answers.'],
  'service.consult-info': ['Consult first', 'Who must have a consultation before this service can be booked.'],
};

function blank() {
  return { id: '', name: '', category: '', minutes: 60, price: '', chemical: false, sizes: [], lengths: [], grid: {}, packs: '', addons: [], prep: [], aftercare: '',
    deposit: 0, consult: 'never', locs: state.data.locations.map((l) => l.id), hair: 'none', photo: 'hair-waves.jpg', rebook: 42, public: true, active: true, errs: {} };
}
function formOf(s) {
  const c = JSON.parse(JSON.stringify(s));
  c.sizes = s.sizes.map((x) => x[0]);
  c.lengths = s.lengths.map((x) => x[0]);
  c.errs = {};
  return c;
}
const combos = (v) => {
  const S = v.sizes.length ? v.sizes : [''];
  const L = v.lengths.length ? v.lengths : [''];
  if (!v.sizes.length && !v.lengths.length) return [];
  return S.flatMap((s) => L.map((l) => [s, l])).filter(([s, l]) => v.grid[`${s}|${l}`]);
};
const num = (x) => Math.max(0, Math.round(+String(x).replace(/[^\d.]/g, '') || 0));

function render(p) {
  const D = state.data;
  const s = p.id && service(p.id);
  p.form ||= s ? formOf(s) : blank();
  const v = p.form;
  const cats = [...new Set(D.services.map((x) => x.category))];
  const err = (k) => (v.errs[k] ? `<p class="bad-t" role="alert">${esc(v.errs[k])}</p>` : '');
  const allPrep = [...new Set([...(s ? s.prep : []), ...v.prep])];

  const gridRows = combos(v).map(([sz, ln]) => {
    const k = `${sz}|${ln}`, g = v.grid[k];
    return `<tr data-fb="service.grid.${esc(k)}"><td>${esc(sz || '—')}</td><td>${esc(ln || '—')}</td>
      <td><input data-g="${esc(k)}" data-i="0" value="${g[0]}" inputmode="numeric" aria-label="${esc(sz)} ${esc(ln)} added minutes" data-fb="service.grid.${esc(k)}.min"></td>
      <td><input data-g="${esc(k)}" data-i="1" value="${g[1]}" inputmode="decimal" aria-label="${esc(sz)} ${esc(ln)} added price" data-fb="service.grid.${esc(k)}.price"></td>
      <td><input data-g="${esc(k)}" data-i="2" value="${g[2]}" inputmode="numeric" aria-label="${esc(sz)} ${esc(ln)} hair packs" data-fb="service.grid.${esc(k)}.packs"></td>
      <td><button class="del" data-delg="${esc(k)}" aria-label="Remove ${esc(sz)} ${esc(ln)}" data-fb="service.grid.${esc(k)}.delete">${icon('trash')}</button></td></tr>`;
  }).join('');
  const addonRows = v.addons.map(([id, n, m, pr], i) => `<tr data-fb="service.addon.${i}"><td><input data-a="${i}" data-j="1" value="${esc(n)}" aria-label="Add-on name" data-fb="service.addon.${i}.name"></td>
    <td><input data-a="${i}" data-j="2" value="${m}" inputmode="numeric" aria-label="${esc(n)} minutes" data-fb="service.addon.${i}.min"></td>
    <td><input data-a="${i}" data-j="3" value="${pr}" inputmode="decimal" aria-label="${esc(n)} price" data-fb="service.addon.${i}.price"></td>
    <td><button class="del" data-dela="${i}" aria-label="Remove ${esc(n)}" data-fb="service.addon.${i}.delete">${icon('trash')}</button></td></tr>`).join('');

  return `${header({ back: 'Menu', backTo: 'menu', backParams: { from: 'more' }, right: `<button class="hdr-btn" data-act="save" data-fb="service.save-top">Save</button>` })}<main class="page form"><h1 class="vh">Service</h1>
    <section class="panel" data-fb="service.main"><h2 class="ph">${icon('scissors')}<span class="grow">${s ? 'Edit Service' : 'Add Service'}</span></h2>
      <div class="pb">
        <div class="grid2"><label class="field"><span>Service Name <b class="req-mark">*</b></span><input id="sv-name" value="${esc(v.name)}" data-fb="service.name"></label>
          <label class="field"><span>Category <b class="req-mark">*</b></span><input id="sv-cat" list="sv-cats" value="${esc(v.category)}" data-fb="service.category"><datalist id="sv-cats">${cats.map((c) => `<option value="${esc(c)}">`).join('')}</datalist></label></div>
        ${err('name')}${err('category')}
        <div class="grid2">
          <label class="field"><span>Base Minutes <b class="req-mark">*</b></span><span class="unit-in">${icon('clock')}<input id="sv-min" value="${v.minutes}" inputmode="numeric" data-fb="service.minutes"><span>min</span></span></label>
          <label class="field"><span>Base Price <b class="req-mark">*</b> ${SAMPLE}</span><span class="unit-in"><b>$</b><input id="sv-price" value="${esc(v.price)}" inputmode="decimal" data-fb="service.price"></span></label></div>
        ${err('price')}
        ${!gridRows && v.hair !== 'none' ? `<label class="field"><span>Packs ${SAMPLE}</span><input id="sv-packs" value="${esc(v.packs)}" inputmode="numeric" data-fb="service.packs"></label>` : ''}
        ${s ? `<button class="link-btn" data-go="time-menu" data-params='{"service":"${s.id}","from":"service"}' data-fb="service.time-vs-menu">${icon('hourglass')} Time vs. menu</button>` : ''}
        <label class="sw-row" data-fb="service.chemical"><span>Chemical Service ${info('service.chemical-info', 'Chemical service')}</span>${toggle('sv-chem', v.chemical, 'service.chemical.switch')}</label>
      </div></section>
    <section class="panel" data-fb="service.grid"><h2 class="ph">${icon('grid')}<span class="grow">Size &amp; Length Pricing</span></h2>
      <div class="tbl-wrap">${gridRows ? `<table class="tbl grid-tbl"><thead><tr><th>Size</th><th>Length</th><th>+Min</th><th>+$ <span class="sample">Sample</span></th><th>Packs</th><th><span class="vh">Remove</span></th></tr></thead><tbody>${gridRows}</tbody></table>` : '<p class="empty">No sizes or lengths</p>'}</div>
      <div class="pb row-btns"><button class="btn l sm" data-act="add-size" data-fb="service.add-size">${icon('plus')}Add Size</button><button class="btn l sm" data-act="add-length" data-fb="service.add-length">${icon('plus')}Add Length</button></div></section>
    <section class="panel" data-fb="service.addons"><h2 class="ph">${icon('plus')}<span class="grow">Add-Ons</span></h2>
      ${addonRows ? `<table class="tbl"><thead><tr><th>Add-On</th><th>Min</th><th>Price <span class="sample">Sample</span></th><th><span class="vh">Remove</span></th></tr></thead><tbody>${addonRows}</tbody></table>` : '<p class="empty">No add-ons</p>'}
      <div class="pb row-btns"><button class="btn l sm" data-act="add-addon" data-fb="service.add-addon">${icon('plus')}Add Add-On</button></div></section>
    <div class="pair two">
      <section class="panel" data-fb="service.prep"><h2 class="ph">${icon('clipboard')}<span class="grow">Prep Checklist</span></h2>
        <div class="pb tight">${allPrep.map((x, i) => `<label class="check"><input type="checkbox" data-prep="${esc(x)}" ${v.prep.includes(x) ? 'checked' : ''} data-fb="service.prep.${i}">${esc(x)}</label>`).join('')}
          <div class="add-line"><input id="sv-prep-new" class="input" placeholder="Other" aria-label="Another prep step" data-fb="service.prep.new"><button class="btn l sm icon-only" data-act="add-prep" aria-label="Add prep step" data-fb="service.prep.add">${icon('plus')}</button></div></div></section>
      <section class="panel" data-fb="service.aftercare"><h2 class="ph">${icon('note')}<span class="grow">Aftercare Notes</span></h2>
        <div class="pb"><textarea id="sv-after" class="input" maxlength="500" aria-label="Aftercare notes" data-fb="service.aftercare.text">${esc(v.aftercare)}</textarea>
          <span class="small muted counter" id="sv-after-n">${v.aftercare.length} / 500</span></div></section>
    </div>
    <div class="pair two">
      <section class="card" data-fb="service.deposit">
        <label class="sw-row"><span>${icon('shield')} Deposit Required</span>${toggle('sv-dep-on', v.deposit > 0 || v.depOn, 'service.deposit.switch')}</label>
        ${v.deposit > 0 || v.depOn ? `<label class="field"><span>Deposit Amount ${SAMPLE}</span><span class="unit-in"><b>$</b><input id="sv-dep" value="${v.deposit || ''}" inputmode="decimal" data-fb="service.deposit.amount"></span></label>${err('deposit')}` : ''}</section>
      <section class="card" data-fb="service.locations"><p><b>${icon('pin')} Allowed Locations</b></p>
        ${D.locations.map((L) => `<label class="check"><input type="checkbox" data-loc="${L.id}" ${v.locs.includes(L.id) ? 'checked' : ''} data-fb="service.loc.${L.id}">${esc(L.name)}</label>`).join('')}${err('locs')}</section>
    </div>
    <section class="card" data-fb="service.consult"><p><b>Consult first</b> ${info('service.consult-info', 'Consult first')}</p>
      <div class="seg" role="group" aria-label="Consult first" data-fb="service.consult.choice">${CONSULT.map(([k, w]) => `<button aria-pressed="${v.consult === k}" data-consult="${k}" data-fb="service.consult.${k}">${w}</button>`).join('')}</div></section>
    ${p.id && service(p.id) ? (() => { const s = service(p.id); return `<div class="btn-row" data-fb="service.retire">
      <button class="btn o" data-act="hide" data-fb="service.hide">${icon(s.active ? 'ban' : 'eye')}${s.active ? 'Hide' : 'Show'}</button>
      <button class="btn o" data-act="archive" data-fb="service.archive">${icon(s.archived ? 'undo' : 'box')}${s.archived ? 'Restore' : 'Archive'}</button></div>`; })() : ''}
    <div class="btn-row">
      <button class="btn o" data-go="menu" data-params='{"from":"more"}' data-fb="service.cancel">${icon('x')}Cancel</button>
      <button class="btn p" data-act="save" data-fb="service.save">${icon('check')}Save Service</button></div>
  </main>${nav('more')}`;
}

function keep(root, v) {
  const val = (id) => root.querySelector(`#${id}`)?.value;
  v.name = val('sv-name'); v.category = val('sv-cat'); v.minutes = val('sv-min'); v.price = val('sv-price');
  v.aftercare = val('sv-after');
  if (root.querySelector('#sv-dep')) v.deposit = val('sv-dep');
  if (root.querySelector('#sv-packs')) v.packs = val('sv-packs');
  root.querySelectorAll('[data-g]').forEach((i) => { v.grid[i.dataset.g][+i.dataset.i] = i.value; });
  root.querySelectorAll('[data-a]').forEach((i) => { v.addons[+i.dataset.a][+i.dataset.j] = i.value; });
}

function askName(title, fb, onOk) {
  const { el, close } = sheet(title, `<label class="field"><span>Name</span><input id="nm" data-fb="${fb}.name"></label><button class="btn p block" data-act="ok" data-fb="${fb}.add">${icon('plus')}Add</button>`, { fb });
  el.querySelector('#nm').focus();
  el.querySelector('[data-act=ok]').addEventListener('click', () => {
    const n = el.querySelector('#nm').value.trim();
    if (!n) { el.querySelector('#nm').focus(); return; }
    close();
    onOk(n);
  });
}

function mount(root, p) {
  const v = p.form;
  wireInfo(root, HELP);
  root.querySelector('#sv-after').addEventListener('input', (e) => { root.querySelector('#sv-after-n').textContent = `${e.target.value.length} / 500`; });
  root.querySelector('[data-act=hide]')?.addEventListener('click', () => toggleHidden(service(p.id)));
  root.querySelector('[data-act=archive]')?.addEventListener('click', () => { const s = service(p.id); if (s.archived) restoreService(s); else archiveService(s); });
  root.querySelector('#sv-chem').addEventListener('change', (e) => { v.chemical = e.target.checked; });
  root.querySelector('#sv-dep-on').addEventListener('change', (e) => { keep(root, v); v.depOn = e.target.checked; if (!e.target.checked) v.deposit = 0; redraw(); });
  root.querySelectorAll('[data-loc]').forEach((c) => c.addEventListener('change', () => { v.locs = [...root.querySelectorAll('[data-loc]:checked')].map((x) => x.dataset.loc); }));
  root.querySelectorAll('[data-prep]').forEach((c) => c.addEventListener('change', () => { v.prep = [...root.querySelectorAll('[data-prep]:checked')].map((x) => x.dataset.prep); }));
  root.querySelectorAll('[data-consult]').forEach((b) => b.addEventListener('click', () => { keep(root, v); v.consult = b.dataset.consult; redraw(); }));
  root.querySelector('[data-act=add-prep]').addEventListener('click', () => {
    keep(root, v);
    const n = root.querySelector('#sv-prep-new').value.trim();
    if (n && !v.prep.includes(n)) v.prep.push(n);
    redraw();
  });
  const addTo = (kind) => askName(kind === 'sizes' ? 'Add a size' : 'Add a length', `service.new-${kind}`, (n) => {
    keep(root, v);
    if (v[kind].includes(n)) return toast(`${n} is already listed`);
    v[kind].push(n);
    const S = v.sizes.length ? v.sizes : [''], L = v.lengths.length ? v.lengths : [''];
    const next = {};
    for (const s of S) for (const l of L) next[`${s}|${l}`] = v.grid[`${s}|${l}`] || v.grid[`|${l}`] || v.grid[`${s}|`] || [0, 0, v.packs];
    v.grid = next;
    redraw();
  });
  root.querySelector('[data-act=add-size]').addEventListener('click', () => addTo('sizes'));
  root.querySelector('[data-act=add-length]').addEventListener('click', () => addTo('lengths'));
  root.querySelectorAll('[data-delg]').forEach((b) => b.addEventListener('click', () => {
    keep(root, v);
    const k = b.dataset.delg, was = v.grid[k];
    delete v.grid[k];
    redraw();
    toast(`Removed ${k.replace('|', ' ').trim()}`, { undo: () => { v.grid[k] = was; redraw(); } });
  }));
  root.querySelector('[data-act=add-addon]').addEventListener('click', () => askName('Add an add-on', 'service.new-addon', (n) => {
    keep(root, v);
    v.addons.push([`a${Date.now()}`, n, 15, 0]);
    redraw();
  }));
  root.querySelectorAll('[data-dela]').forEach((b) => b.addEventListener('click', () => {
    keep(root, v);
    const i = +b.dataset.dela, was = v.addons[i];
    v.addons.splice(i, 1);
    redraw();
    toast(`Removed ${was[1]}`, { undo: () => { v.addons.splice(i, 0, was); redraw(); } });
  }));
  root.querySelectorAll('[data-act=save]').forEach((b) => b.addEventListener('click', () => save(root, p)));
}

function save(root, p) {
  const D = state.data, v = p.form;
  keep(root, v);
  v.errs = {};
  if (!v.name.trim()) v.errs.name = 'Enter a service name.';
  if (!v.category.trim()) v.errs.category = 'Enter a category, like Braids.';
  if (String(v.price).trim() === '' || Number.isNaN(+String(v.price).replace(/[$,]/g, ''))) v.errs.price = 'Enter a base price, like 65.';
  if (!v.locs.length) v.errs.locs = 'Pick at least one location.';
  if (Object.keys(v.errs).length) { redraw(); toast(Object.values(v.errs)[0]); return; }
  const grid = {};
  for (const [k, g] of Object.entries(v.grid)) grid[k] = [num(g[0]), +String(g[1]).replace(/[^\d.]/g, '') || 0, num(g[2]) || ''];
  // Per-size and per-length lists keep the names; the grid holds each combination's values.
  const out = { ...v, name: v.name.trim(), category: v.category.trim(), minutes: num(v.minutes) || 15, price: +String(v.price).replace(/[$,]/g, ''),
    deposit: +String(v.deposit).replace(/[$,]/g, '') || 0, grid, packs: num(v.packs) || '',
    sizes: v.sizes.map((n) => [n, 0, 0, 0]), lengths: v.lengths.map((n) => [n, 0, 0, 0]),
    addons: v.addons.map(([id, n, m, pr]) => [id, n, num(m), +String(pr).replace(/[^\d.]/g, '') || 0]) };
  delete out.errs; delete out.depOn;
  const s = p.id && service(p.id);
  const done = () => { toast(`${out.name} saved: from ${money(out.price)}`); go('menu', { from: 'more' }); };
  if (!s) { D.services.push({ ...out, id: `s${Date.now()}` }); done(); return; }
  // A change that no longer fits booked visits or waiting requests asks first (decision 57).
  const before = notesNow(), was = JSON.parse(JSON.stringify(s));
  Object.assign(s, out);
  const { appts, reqs } = newlyAffected(before);
  if (!appts.length && !reqs.length) { done(); return; }
  affectedSheet({ title: 'These are booked', appts, reqs, keepLabel: 'Save anyway', backLabel: 'Cancel', onKeep: done,
    onBack: () => { Object.keys(s).forEach((k) => delete s[k]); Object.assign(s, was); } });
}

export const serviceEditor = { title: 'Service editor', render, mount };
