// S25 Settings: sign-in (passkey list, recovery sheet with Test it), Lock HairLove after, I provide hair (decision 66), business
// details (name, logo, phone, email, website; email and website optional), doors to Payment methods and
// Print studio (decision 46), Export my data, and the Add to Home Screen card.
// Plan: §18.3 S25, §3.1–§3.3, §2.5 (install card), §14.6 (export), §25.1 (header details), §26.
import { header, nav, icon, esc, toggle, panel, info, wireInfo, wireSim, sheet, toast, SIM } from '../ui.js';
import { state } from '../state.js';
import { redraw } from '../main.js';
import { monDayYear } from '../fmt.js';
import { sheetView, newCode } from './recovery-sheet.js';

const LOCK = ['5 min', '30 min', '1 h', '4 h', 'End of day'];
const HELP = {
  'settings.install-info': ['Home Screen', 'New-request alerts only work once HairLove is on the Home Screen (iOS 16.4 or later).'],
};

function render(p) {
  const D = state.data, S = D.settings, B = D.stylist;
  const back = p.from === 'more' || !p.from ? ['More', 'more'] : ['Today', 'today'];
  const keys = S.passkeys.map((k) => `<div class="key-row" data-fb="settings.passkey.${k.id}">${icon('face')}<span class="kv"><b>${esc(k.name)}</b><span class="small muted">Created ${monDayYear(k.made)} · Last used ${monDayYear(k.used)}</span></span>
    <button class="btn danger sm" data-rmkey="${k.id}" ${S.passkeys.length < 2 ? 'disabled' : ''} data-fb="settings.passkey.${k.id}.remove">Remove</button></div>`).join('');
  const standalone = matchMedia('(display-mode: standalone)').matches || navigator.standalone;
  return `${header({ back: back[0], backTo: back[1] })}<main class="page">
    <h1>Settings</h1>
    ${standalone ? '' : `<section class="card install" data-fb="settings.install">${icon('phoneDevice', 'big')}<div><b>Add HairLove to your Home Screen</b><p>Tap <b>Share</b> ${icon('send')}, then <b>Add to Home Screen</b>.</p></div>${info('settings.install-info', 'Home Screen')}</section>`}
    ${panel('key', 'Sign-in', `<div class="pb">${keys}
      <button class="btn o sm" data-act="add-key" data-fb="settings.passkey.add">${icon('plus')}Add a passkey</button><hr>
      <div class="key-row" data-fb="settings.sheet">${icon('sheetLock')}<span class="kv"><b>Recovery sheet</b><span class="small muted">Made ${monDayYear(S.sheetMade)}</span></span>
        <button class="btn o sm" data-act="test-sheet" data-fb="settings.sheet.test">Test it</button></div>
      <button class="btn l sm" data-act="new-sheet" data-fb="settings.sheet.new">${icon('refresh')}Make a new sheet</button></div>`, { fb: 'settings.signin' })}
    ${panel('lock', 'Lock HairLove after', `<div class="pb"><div class="seg wrap5" role="group" aria-label="Lock HairLove after" data-fb="settings.lock.choice">${LOCK.map((x) => `<button aria-pressed="${S.lockAfter === x}" data-lock="${esc(x)}" data-fb="settings.lock.${esc(x)}">${esc(x)}</button>`).join('')}</div></div>`, { fb: 'settings.lock' })}
    ${panel('store', 'Business details', `<div class="pb">
      <div class="logo-row" data-fb="settings.logo">${B.logo ? `<img class="logo" src="${esc(B.logo)}" alt="Your logo" width="64" height="64">` : `<span class="logo empty-logo">${icon('store')}</span>`}
        <label class="btn o sm file-btn" data-fb="settings.logo.pick">${icon('download')}${B.logo ? 'Change logo' : 'Add logo'}<input id="st-logo" type="file" accept="image/*" class="vh"></label>
        ${B.logo ? `<button class="btn danger sm" data-act="rm-logo" data-fb="settings.logo.remove">Remove</button>` : ''}</div>
      <label class="field"><span>Business name</span><input id="st-name" value="${esc(B.business)}" data-fb="settings.name"></label>
      <label class="field"><span>Phone</span><input id="st-phone" type="tel" inputmode="tel" value="${esc(B.phone)}" data-fb="settings.phone"></label>
      <label class="field"><span>Email <span class="muted small">(Optional)</span></span><input id="st-email" type="email" inputmode="email" value="${esc(B.email)}" data-fb="settings.email"></label>
      <label class="field"><span>Website <span class="muted small">(Optional)</span></span><input id="st-web" type="url" inputmode="url" value="${esc(B.website)}" data-fb="settings.website"></label>
      <p class="bad-t" id="st-err" role="alert"></p></div>`, { fb: 'settings.business' })}
    <section class="panel" data-fb="settings.links"><div class="list">
      <label class="list-row" data-fb="settings.provides-hair">${icon('box')}<span>I provide hair</span>${toggle('st-hair', S.providesHair, 'settings.provides-hair.switch')}</label>
      <button class="list-row" data-go="pay-methods" data-params='{"from":"settings"}' data-fb="settings.pay-methods">${icon('wallet')}<span>Payment methods</span>${icon('next', 'chev')}</button>
      <button class="list-row" data-go="print" data-params='{"from":"settings"}' data-fb="settings.print">${icon('printer')}<span>Print studio</span>${icon('next', 'chev')}</button>
      <button class="list-row" data-sim="downloads every record as a file" data-fb="settings.export">${icon('download')}<span>Export my data ${SIM}</span>${icon('next', 'chev')}</button></div></section>
  </main>${nav('more')}`;
}

function mount(root) {
  const D = state.data, S = D.settings, B = D.stylist;
  wireInfo(root, HELP);
  wireSim(root);
  root.querySelector('#st-hair').addEventListener('change', (e) => { S.providesHair = e.target.checked; redraw(); toast('Saved'); });
  root.querySelectorAll('[data-lock]').forEach((b) => b.addEventListener('click', () => { S.lockAfter = b.dataset.lock; redraw(); toast(`Locks after ${S.lockAfter === 'End of day' ? 'the end of the day' : S.lockAfter}`); }));
  root.querySelectorAll('[data-rmkey]').forEach((b) => b.addEventListener('click', () => {
    const i = S.passkeys.findIndex((k) => k.id === b.dataset.rmkey), was = S.passkeys[i];
    S.passkeys.splice(i, 1);
    redraw();
    toast(`${was.name} removed`, { undo: () => { S.passkeys.splice(i, 0, was); redraw(); } });
  }));
  root.querySelector('[data-act=add-key]').addEventListener('click', () => {
    S.passkeys.push({ id: `k${Date.now()}`, name: 'This device', made: D.today, used: D.today });
    redraw();
    toast('Simulated: Face ID added a passkey');
  });
  root.querySelector('[data-act=test-sheet]').addEventListener('click', () => {
    const { el } = sheet('Test my recovery sheet', `<label class="field"><span>Code from your sheet</span><input id="ts-code" class="code-in" autocomplete="off" autocapitalize="characters" data-fb="testsheet.code"></label>
      <p id="ts-out" role="status"></p><button class="btn p block" data-act="check" data-fb="testsheet.check">${icon('check')}Check</button>`, { fb: 'testsheet' });
    el.querySelector('#ts-code').focus();
    el.querySelector('[data-act=check]').addEventListener('click', () => {
      const typed = el.querySelector('#ts-code').value.toUpperCase().replace(/[^A-Z0-9]/g, '');
      const ok = typed === S.sheetCode.replace(/-/g, '');
      el.querySelector('#ts-out').innerHTML = ok ? `<span class="ok-t">${icon('checkCircle')}That code works.</span>` : `<span class="bad-t">${icon('alert')}That code doesn't match. Check each group of four.</span>`;
    });
  });
  root.querySelector('[data-act=new-sheet]').addEventListener('click', () => {
    const before = [S.sheetCode, S.sheetMade];
    S.sheetCode = newCode();
    S.sheetMade = D.today;
    const { el } = sheet('New recovery sheet', sheetView(S.sheetCode, 'newsheet'), { fb: 'newsheet' });
    wireSim(el);
    redraw();
    toast('New sheet made. The old one no longer works.', { undo: () => { [S.sheetCode, S.sheetMade] = before; redraw(); } });
  });
  const err = root.querySelector('#st-err');
  const bind = (id, key, check) => root.querySelector(`#${id}`).addEventListener('change', (e) => {
    const val = e.target.value.trim();
    const bad = check?.(val);
    if (bad) { err.textContent = bad; e.target.focus(); return; }
    err.textContent = '';
    B[key] = val;
    toast('Saved');
  });
  bind('st-name', 'business', (v) => (v ? '' : 'Enter your business name.'));
  bind('st-phone', 'phone', (v) => (v.replace(/\D/g, '').length >= 10 ? '' : 'Enter a 10-digit phone number, like (555) 010-0123.'));
  bind('st-email', 'email', (v) => (!v || /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v) ? '' : 'Enter an email like name@example.com, or leave it blank.'));
  bind('st-web', 'website', (v) => (!v || /^(https?:\/\/)?[^\s.]+\.[^\s]+$/.test(v) ? '' : 'Enter a web address like example.com, or leave it blank.'));
  root.querySelector('#st-logo').addEventListener('change', (e) => {
    const f = e.target.files?.[0];
    if (!f) return;
    const img = new Image();
    img.onload = () => {
      const c = document.createElement('canvas');
      const n = 256, k = Math.min(n / img.width, n / img.height, 1);
      c.width = Math.round(img.width * k); c.height = Math.round(img.height * k);
      c.getContext('2d').drawImage(img, 0, 0, c.width, c.height);
      B.logo = c.toDataURL('image/png');
      URL.revokeObjectURL(img.src);
      redraw();
      toast('Logo saved');
    };
    img.src = URL.createObjectURL(f);
  });
  root.querySelector('[data-act=rm-logo]')?.addEventListener('click', () => {
    const was = B.logo;
    B.logo = '';
    redraw();
    toast('Logo removed', { undo: () => { B.logo = was; redraw(); } });
  });
}

export const settings = { title: 'Settings', render, mount };
