// S38 Phone check: what the real phone has to do (Face ID, Home Screen, alerts, photos, keyboard, pickers, PDF,
// share, Messages, Mail), each with its result kept and sent. Checks that need the Worker wait for the online
// copy. Calendar checks join with the client link in R3. Plan: §17.4, §18.3 S38.
import { header, icon, esc, info, wireInfo, toast } from '../ui.js';
import { redraw } from '../main.js';
import { saved, keep, api, canSend, ONLINE } from '../feedback.js';
import { makePasskey, usePasskey } from '../passkey-test.js';
import { pickPhoto } from '../pick-photo.js';
import { pdfFile, download } from './print.js';

const installed = () => matchMedia('(display-mode: standalone)').matches || !!navigator.standalone;
const HELP = {
  'phone-check.faceid.info': ['Face ID', 'Your iPhone saves this as “HairLove prototype test” in the Passwords app. You can delete it once the real app is out.'],
  'phone-check.home.info': ['Home Screen', 'Tap Share, then Add to Home Screen. Then open HairLove from there and come back to this page.'],
};
let step = null, draft = {}, pdf = null; // the passkey between its two taps, and the pickers' values

const CHECKS = [
  { id: 'faceid', name: 'Face ID', ic: 'face', server: true, info: true, act: () => [['faceid', step ? 'Sign in with it' : 'Make a passkey']] },
  { id: 'home', name: 'Home Screen', ic: 'phoneDevice', info: true, act: () => [['home', 'Check']] },
  { id: 'alert', name: 'Alerts', ic: 'requests', server: true, act: () => [['alert', 'Send a test alert']], ask: 'Did the alert show?' },
  { id: 'photo', name: 'Photos', ic: 'camera', server: true, file: 'Take or choose a photo' },
  { id: 'edges', name: 'Screen edges', ic: 'phoneDevice', ask: 'Is every button clear of the camera and the home bar?', always: true },
  { id: 'keyboard', name: 'Keyboard', ic: 'edit', type: 'Type here' },
  { id: 'pickers', name: 'Date and time', ic: 'calendar', pickers: true },
  { id: 'pdf', name: 'PDF', ic: 'download', act: () => [['pdf', 'Download a PDF']], ask: 'Did it open?' },
  { id: 'share', name: 'Share', ic: 'send', act: () => [['share', 'Share a PDF']] },
  { id: 'text', name: 'Messages', ic: 'requests', act: () => [['text', 'Open Messages']], ask: 'Did Messages open with the words filled in?' },
  { id: 'mail', name: 'Mail', ic: 'mail', act: () => [['mail', 'Open Mail']], ask: 'Did Mail open with the words filled in?' },
];

const result = (r, id) => (!r || (id === 'home' && !r.value.ok) ? `<span class="pill">${r ? 'Not yet' : 'Not checked'}</span>` : r.value.ok ? `<span class="pill ok">${icon('check')}Works</span>` : `<span class="pill bad">${icon('x')}Doesn’t work</span>`);

function row(c) {
  const r = saved('checks')[c.id], off = c.server && !canSend, fb = `phone-check.${c.id}`;
  const asking = c.ask && (c.always || draft[c.id] === 'ask');
  return `<section class="card pc" data-fb="${fb}"><div class="pc-top">${icon(c.ic)}<h2>${esc(c.name)}</h2>${c.info ? info(`${fb}.info`, c.name) : ''}${result(r, c.id)}</div>
    ${off ? `<p class="muted">${ONLINE ? 'Open the link Jen sent you.' : 'Works in the online copy.'}</p>` : `
    ${c.act ? `<div class="btn-row">${c.act().map(([k, w]) => `<button class="btn o sm" id="pc-${k}" data-run="${k}" data-fb="${fb}.run">${esc(w)}</button>`).join('')}</div>` : ''}
    ${c.file ? `<label class="btn o sm file-btn" data-fb="${fb}.pick">${icon('camera')}${esc(c.file)}<input id="pc-photo" type="file" accept="image/*" class="vh"></label>` : ''}
    ${c.type ? `<label class="field"><span>${esc(c.type)}</span><input id="pc-keys" autocomplete="off" data-fb="${fb}.type"></label>` : ''}
    ${c.pickers ? `<div class="grid2"><label class="field"><span>Date</span><input id="pc-date" type="date" value="${esc(draft.date || '')}" data-fb="${fb}.date"></label><label class="field"><span>Time</span><input id="pc-time" type="time" value="${esc(draft.time || '')}" data-fb="${fb}.time"></label></div>` : ''}
    ${asking ? `<p id="pc-q-${c.id}">${esc(c.ask)}</p><div class="btn-row" role="group" aria-labelledby="pc-q-${c.id}"><button class="btn l sm" id="pc-y-${c.id}" data-say="${c.id}" data-ok="1" data-fb="${fb}.yes">Yes</button><button class="btn l sm" id="pc-n-${c.id}" data-say="${c.id}" data-ok="" data-fb="${fb}.no">No</button></div>` : ''}`}
    ${r && !r.value.ok && r.value.why ? `<p class="bad-t">${esc(r.value.why)}</p>` : ''}</section>`;
}

const insets = () => { const s = getComputedStyle(document.documentElement); return `top ${s.getPropertyValue('--safe-top').trim()}, bottom ${s.getPropertyValue('--safe-bottom').trim()}, ${innerWidth}x${innerHeight}, ${installed() ? 'Home Screen' : 'browser'}`; };
function mark(id, ok, why = '', detail = '') {
  keep('checks', id, { ok, why }, [ok ? 'Works' : id === 'home' ? 'Not yet' : 'Doesn’t work', why, detail].filter(Boolean).join(' · '));
  redraw();
}

const RUN = {
  async faceid() {
    if (!window.PublicKeyCredential) return mark('faceid', false, 'This browser has no passkeys.');
    try {
      if (!step) { step = await makePasskey(); redraw(); return; }
      await usePasskey(step);
      step = null;
      mark('faceid', true);
    } catch (e) { step = null; mark('faceid', false, e.name === 'NotAllowedError' ? 'Face ID was cancelled or timed out.' : 'The passkey didn’t work.', e.name); }
  },
  home() { mark('home', installed(), installed() ? '' : 'This is open in the browser.'); },
  async alert() {
    if (!('serviceWorker' in navigator) || !('PushManager' in window) || !('Notification' in window)) return mark('alert', false, 'Open HairLove from the Home Screen first.');
    // Asked first, straight from the tap, or iPhone refuses.
    if ((await Notification.requestPermission()) !== 'granted') return mark('alert', false, 'Alerts are turned off for HairLove.');
    try {
      const reg = await navigator.serviceWorker.register('sw.js');
      await navigator.serviceWorker.ready;
      const { key } = await (await api('push')).json();
      const raw = Uint8Array.from(atob(key.replace(/-/g, '+').replace(/_/g, '/')), (c) => c.charCodeAt(0));
      const sub = await reg.pushManager.subscribe({ userVisibleOnly: true, applicationServerKey: raw });
      const r = await (await api('push', { method: 'POST', body: sub.toJSON() })).json();
      if (!r.ok) return mark('alert', false, 'The alert wasn’t accepted.', String(r.status));
      draft.alert = 'ask';
      redraw();
    } catch (e) { mark('alert', false, 'The alert couldn’t be sent.', e.name); }
  },
  async pdf() {
    try { download(await pdfFile('card')); draft.pdf = 'ask'; redraw(); } catch (e) { mark('pdf', false, 'The PDF couldn’t be made.', e.name); }
  },
  async share() {
    try {
      pdf ||= await pdfFile('card');
      if (!navigator.canShare?.({ files: [pdf] })) return mark('share', false, 'This browser can’t share a PDF.');
      await navigator.share({ files: [pdf], title: pdf.name });
      mark('share', true);
    } catch (e) { if (e.name === 'AbortError') mark('share', true, '', 'closed without sending'); else mark('share', false, 'Tap Share a PDF again.', e.name); }
  },
  text() {
    const ios = /iPhone|iPad|iPod/.test(navigator.userAgent) || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1);
    location.href = `sms:+15550100142${ios ? '&' : '?'}body=${encodeURIComponent('Hi Jasmine, this is a test from HairLove.')}`;
    draft.text = 'ask';
    redraw();
  },
  mail() {
    location.href = `mailto:jasmine@example.com?subject=${encodeURIComponent('HairLove test')}&body=${encodeURIComponent('Hi Jasmine, this is a test from HairLove.')}`;
    draft.mail = 'ask';
    redraw();
  },
};

export const phoneCheck = {
  title: 'Phone check', noNav: true, noProto: true,
  render: () => `${header({ back: 'You are…', backTo: 'you-are' })}<main class="page no-nav"><h1>Phone check</h1>${CHECKS.map(row).join('')}</main>`,
  mount(root) {
    wireInfo(root, HELP);
    root.querySelectorAll('[data-run]').forEach((b) => b.addEventListener('click', async () => { b.disabled = true; await RUN[b.dataset.run](); b.disabled = false; }));
    root.querySelectorAll('[data-say]').forEach((b) => b.addEventListener('click', () => { draft[b.dataset.say] = ''; mark(b.dataset.say, !!b.dataset.ok, '', b.dataset.say === 'edges' ? insets() : ''); }));
    root.querySelector('#pc-photo')?.addEventListener('change', (e) => pickPhoto(e.target, 1600, async (src) => {
      try {
        const r = await (await api('photo-check', { method: 'POST', raw: await (await fetch(src)).blob() })).json();
        mark('photo', !r.gps, r.gps ? 'The photo still says where it was taken.' : '', `${Math.round(r.bytes / 1024)} KB`);
        toast(r.gps ? 'The location is still in the photo' : 'Photo sent. Its location was removed.');
      } catch { mark('photo', false, 'The photo couldn’t be sent.'); }
    }));
    // The box has to stay above the keyboard once it's open.
    root.querySelector('#pc-keys')?.addEventListener('input', (e) => {
      const v = window.visualViewport, r = e.target.getBoundingClientRect(), covered = v && r.bottom > v.offsetTop + v.height;
      if (e.target.value.length === 3) keep('checks', 'keyboard', { ok: !covered, why: covered ? 'The keyboard covers the box.' : '' }, `${covered ? 'Doesn’t work · covers the box' : 'Works'} · ${v ? Math.round(v.height) : '?'} of ${innerHeight}`);
    });
    root.querySelector('#pc-keys')?.addEventListener('change', () => redraw());
    for (const k of ['date', 'time']) root.querySelector(`#pc-${k}`)?.addEventListener('change', (e) => { draft[k] = e.target.value; if (draft.date && draft.time) mark('pickers', true, '', `${draft.date} ${draft.time}`); });
  },
};
