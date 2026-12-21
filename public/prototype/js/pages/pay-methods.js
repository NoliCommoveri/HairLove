// S55 Payment methods: her methods in the order clients see them (↑ ↓), each with its kind, her details,
// instructions, the Deposits and At the visit ticks, and an on/off switch; + Method. Each handle is
// checked when saved and escaped wherever it shows. Handles here are samples.
// Plan: §18.3 S55, §26.1, §26.2, §26.5, decisions 38–44.
import { header, nav, icon, esc, toggle, sheet, toast, SAMPLE } from '../ui.js';
import { state } from '../state.js';
import { redraw } from '../main.js';
import { checkHandle, methodText, KIND_LABEL } from '../model.js';

const HANDLE = { cash_app: ['$cashtag', '$YourName'], venmo: ['Venmo username', 'Your-Name'], zelle: ['Zelle phone or email', '(555) 010-0123'],
  apple_cash: ['Apple Cash phone or email', '(555) 010-0123'], paypal: ['PayPal.Me name', 'YourName'] };
const KIND_ICON = { cash: 'banknote', cash_app: 'dollar', venmo: 'wallet', zelle: 'wallet', apple_cash: 'phoneDevice', paypal: 'wallet', other: 'card' };

function row(m, i, n, errs) {
  const f = `paymethods.${m.id}`;
  const h = HANDLE[m.kind];
  const detail = h ? (m.handle ? esc(m.handle) : '<span class="warn-t">Add your details</span>') : '';
  return `<section class="card pm ${m.on ? '' : 'is-off'}" data-fb="${f}">
    <div class="pm-top">${icon(KIND_ICON[m.kind])}<span class="kv"><b>${esc(m.label)}</b>${detail || m.instructions ? `<span class="small">${detail}${detail && m.instructions ? ' · ' : ''}${m.instructions ? `<i>${esc(m.instructions)}</i>` : ''}</span>` : ''}</span>
      ${toggle(`pm-on-${m.id}`, m.on, `${f}.on`, `${m.label} on`)}</div>
    ${errs[m.id] ? `<p class="bad-t" role="alert">${esc(errs[m.id])}</p>` : ''}
    <div class="pm-bottom"><label class="check"><input type="checkbox" id="pm-d-${m.id}" ${m.deposits ? 'checked' : ''} data-fb="${f}.deposits">Deposits</label>
      <label class="check"><input type="checkbox" id="pm-v-${m.id}" ${m.visit ? 'checked' : ''} data-fb="${f}.visit">At the visit</label>
      <span class="pm-move"><button class="btn l sm icon-only" data-up="${i}" ${i === 0 ? 'disabled' : ''} aria-label="Move ${esc(m.label)} up" data-fb="${f}.up">↑</button><button class="btn l sm icon-only" data-down="${i}" ${i === n - 1 ? 'disabled' : ''} aria-label="Move ${esc(m.label)} down" data-fb="${f}.down">↓</button>
      <button class="btn o sm" data-edit="${m.id}" data-fb="${f}.edit">${icon('edit')}Edit</button></span></div>
  </section>`;
}

function editSheet(m, p) {
  const h = HANDLE[m.kind];
  const { el, close } = sheet(m.label, `
    ${m.kind === 'other' ? `<label class="field"><span>Name</span><input id="pe-label" maxlength="30" value="${esc(m.label)}" data-fb="pmedit.label"></label>` : ''}
    ${h ? `<label class="field"><span>${h[0]} ${SAMPLE}</span><input id="pe-h" value="${esc(m.handle)}" placeholder="${esc(h[1])}" autocapitalize="off" autocomplete="off" data-fb="pmedit.handle"></label>` : ''}
    <label class="field"><span>Instructions <span class="muted small">(Optional)</span></span><input id="pe-i" maxlength="80" value="${esc(m.instructions)}" data-fb="pmedit.instructions"></label>
    <p class="bad-t" id="pe-err" role="alert"></p>
    <p class="small muted pm-preview" id="pe-prev">${esc(methodText(m, 50))}</p>
    <button class="btn p block" data-act="save" data-fb="pmedit.save">${icon('check')}Save</button>
    <button class="btn danger block" data-act="delete" data-fb="pmedit.delete">${icon('trash')}Delete</button>`, { fb: 'pmedit' });
  el.querySelector('input').focus();
  const read = () => ({ ...m, label: el.querySelector('#pe-label')?.value.trim() || m.label, handle: el.querySelector('#pe-h')?.value.trim() ?? m.handle, instructions: el.querySelector('#pe-i').value.trim() });
  el.addEventListener('input', () => { el.querySelector('#pe-prev').textContent = methodText(read(), 50); });
  // Delete (decision 56): it leaves her list; past payments keep the method's name.
  el.querySelector('[data-act=delete]').addEventListener('click', () => {
    const L = state.data.payMethods, i = L.indexOf(m);
    L.splice(i, 1);
    close();
    redraw();
    toast(`${m.label} deleted`, { undo: () => { L.splice(i, 0, m); redraw(); } });
  });
  el.querySelector('[data-act=save]').addEventListener('click', () => {
    const v = read();
    const bad = h ? checkHandle(m.kind, v.handle) : '';
    if (bad) { el.querySelector('#pe-err').textContent = bad; el.querySelector('#pe-h').focus(); return; }
    Object.assign(m, { label: v.label.slice(0, 30), handle: v.handle, instructions: v.instructions });
    p.errs[m.id] = '';
    close();
    redraw();
    toast(`${m.label} saved`);
  });
}

function render(p) {
  const L = state.data.payMethods;
  p.errs ||= {};
  const back = p.from === 'templates' ? ['Templates', 'templates'] : ['Settings', 'settings'];
  return `${header({ back: back[0], backTo: back[1] })}<main class="page">
    <div class="card title-card" data-fb="paymethods.title">${icon('wallet', 'big')}<h1>Payment methods</h1></div>
    ${L.map((m, i) => row(m, i, L.length, p.errs)).join('')}
    <button class="btn l block" data-act="add" data-fb="paymethods.add">${icon('plus')}Method</button>
  </main>${nav('more')}`;
}

function mount(root, p) {
  const L = state.data.payMethods;
  const move = (i, by) => {
    const [m] = L.splice(i, 1);
    L.splice(i + by, 0, m);
    redraw();
    root.querySelector(`[data-${by < 0 ? 'up' : 'down'}="${i + by}"]`)?.focus({ preventScroll: true });
  };
  root.querySelectorAll('[data-up]').forEach((b) => b.addEventListener('click', () => move(+b.dataset.up, -1)));
  root.querySelectorAll('[data-down]').forEach((b) => b.addEventListener('click', () => move(+b.dataset.down, 1)));
  for (const m of L) {
    const $ = (id) => root.querySelector(`#${id}-${m.id}`);
    $('pm-on').addEventListener('change', (e) => {
      const bad = e.target.checked && checkHandle(m.kind, m.handle);
      if (bad) { e.target.checked = false; editSheet(m, p); return; }
      m.on = e.target.checked;
      redraw();
      toast(`${m.label} ${m.on ? 'on' : 'off'}`);
    });
    $('pm-d').addEventListener('change', (e) => { m.deposits = e.target.checked; });
    $('pm-v').addEventListener('change', (e) => { m.visit = e.target.checked; });
  }
  root.querySelectorAll('[data-edit]').forEach((b) => b.addEventListener('click', () => editSheet(L.find((m) => m.id === b.dataset.edit), p)));
  root.querySelector('[data-act=add]').addEventListener('click', () => {
    const kinds = Object.keys(KIND_LABEL);
    const { el, close } = sheet('Add a method', `<div class="choices">${kinds.map((k) => `<button class="choice" data-k="${k}" data-fb="addmethod.${k}">${icon(KIND_ICON[k])}${KIND_LABEL[k]}</button>`).join('')}</div>`, { fb: 'addmethod' });
    el.querySelectorAll('[data-k]').forEach((b) => b.addEventListener('click', () => {
      const k = b.dataset.k;
      L.push({ id: `m${Date.now()}`, kind: k, label: KIND_LABEL[k], handle: '', instructions: '', on: k === 'cash' || k === 'other', deposits: true, visit: true });
      close();
      redraw();
      editSheet(L[L.length - 1], p);
    }));
  });
}

export const payMethods = { title: 'Payment methods', render, mount };
