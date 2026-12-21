// S35 Owner: a stylist. Usage and diagnostics as counts only, a one-time reset link, change phone, and pause,
// suspend or close with the way back beside each. Her own account shows no reset or shut-off here.
// Never clients, appointments, photos, forms or money. Plan: §14.2, §14.3, §14.5, §3.3, §18.3 S35.
import { header, nav, icon, esc, panel, sheet, toast, wireSim, SIM, SAMPLE } from '../ui.js';
import { state } from '../state.js';
import { redraw } from '../main.js';
import { addDays, monDayYear } from '../fmt.js';
import { statusOf } from './owner.js';
import { notBuilt } from './not-built.js';

const of = (p) => state.data.owner.stylists.find((s) => s.id === p.id);
const ACTIONS = {
  pause: { word: 'Pause', ic: 'clock', to: 'paused', back: 'Resume', done: 'paused', lines: ['Everything can be seen and exported, but not changed.', 'Online booking is off.', 'The page and clients’ links stay up.'] },
  suspend: { word: 'Suspend', ic: 'ban', to: 'suspended', back: 'Lift suspension', done: 'suspended', lines: ['Signed out everywhere, and can’t sign in.', 'The page and clients’ links stay up.'] },
  close: { word: 'Close account', ic: 'x', to: 'closing', back: 'Reopen', done: 'closing', lines: ['The page and clients’ links turn off.', 'An export is offered first.', 'The data is deleted after 60 days. Access payments are kept.'] },
};
const rows = (list) => `<div class="rows">${list.map(([w, v]) => `<div><span>${esc(w)}</span><span class="amt">${v}</span></div>`).join('')}</div>`;

function render(p) {
  const s = of(p);
  if (!s) return notBuilt.render({ name: 'Stylist', back: 'owner' });
  const now = Object.values(ACTIONS).find((a) => a.to === s.status);
  const synced = /^\d{4}-/.test(s.synced) ? monDayYear(s.synced) : s.synced;
  return `${header({ back: 'Owner', backTo: 'owner' })}<main class="page">
    <section class="card own-top" data-fb="owner-stylist.top"><div class="kv"><h1>${esc(s.name)}</h1><span>${esc(s.business)}</span><span class="muted">hairlove.immotus.app/${esc(s.slug)}</span></div>${statusOf(s)}
      ${s.status === 'closing' ? `<p class="bad-t">Deletes ${esc(monDayYear(s.deletes))}</p>` : ''}</section>
    ${panel('grid', 'Usage', rows([['Photos stored', s.photos], ['Requests, last 30 days', s.requests], ['Security emails, last 30 days', s.emails]]), { fb: 'owner-stylist.usage', extra: SAMPLE })}
    ${panel('clipboard', 'Diagnostics', rows([['App version', esc(s.version)], ['Last sync', esc(synced)], ['Failed sends', s.failed ? `<b class="bad-t">${s.failed}</b>` : '0'], ['Error codes', s.codes.length ? esc(s.codes.join(', ')) : 'None']]), { fb: 'owner-stylist.diagnostics', extra: SAMPLE })}
    ${panel('key', 'Account help', `<div class="pb"><div class="own-line"><span class="kv"><b>Phone</b><span>${esc(s.phone)}</span></span><button class="btn o sm" data-act="phone" data-fb="owner-stylist.phone">${icon('edit')}Change</button></div>
      ${s.me ? '' : `<div class="own-line"><span class="kv"><b>Reset link</b><span class="small muted">${s.reset ? `Made ${esc(monDayYear(s.reset))}` : 'None made'}</span></span><button class="btn o sm" data-act="reset" ${s.status === 'suspended' ? 'disabled' : ''} data-fb="owner-stylist.reset">${icon('key')}Make a link</button></div>`}</div>`, { fb: 'owner-stylist.help' })}
    ${s.me ? '' : `<div class="own-acts" data-fb="owner-stylist.access">${now ? `<button class="btn p block" data-back data-fb="owner-stylist.restore">${icon('undo')}${esc(now.back)}</button>` : ''}
      ${Object.entries(ACTIONS).filter(([, a]) => a !== now && s.status !== 'closing').map(([k, a]) => `<button class="btn danger block" data-do="${k}" data-fb="owner-stylist.${k}">${icon(a.ic)}${esc(a.word)}</button>`).join('')}</div>`}
  </main>${nav('more')}`;
}

function setStatus(s, status, said) {
  const was = [s.status, s.deletes];
  s.status = status;
  s.deletes = status === 'closing' ? addDays(state.data.today, 60) : '';
  redraw();
  toast(said, { undo: () => { [s.status, s.deletes] = was; redraw(); } });
}

function mount(root, p) {
  const s = of(p);
  if (!s) return;
  root.querySelector('[data-back]')?.addEventListener('click', () => setStatus(s, 'active', `${s.name} is active`));
  root.querySelectorAll('[data-do]').forEach((b) => b.addEventListener('click', () => {
    const a = ACTIONS[b.dataset.do];
    const { el, close } = sheet(`${a.word}: ${s.name}`, `<ul class="own-ul">${a.lines.map((x) => `<li>${esc(x)}</li>`).join('')}</ul><div class="btn-row"><button class="btn o" data-close data-fb="owner-stylist.confirm.cancel">Cancel</button><button class="btn danger" data-act="yes" data-fb="owner-stylist.confirm.yes">${icon(a.ic)}${esc(a.word)}</button></div>`, { fb: 'owner-stylist.confirm' });
    el.querySelector('[data-act=yes]').addEventListener('click', () => { close(); setStatus(s, a.to, `${s.name} is ${a.done}`); });
  }));
  root.querySelector('[data-act=phone]').addEventListener('click', () => {
    const { el, close } = sheet('Change phone', `<label class="field"><span>Phone</span><input id="op-phone" type="tel" inputmode="tel" value="${esc(s.phone)}" data-fb="owner-stylist.phone.new"></label><p class="bad-t" id="op-err" role="alert"></p><button class="btn p block" data-act="save" data-fb="owner-stylist.phone.save">${icon('check')}Save</button>`, { fb: 'owner-stylist.phone.sheet' });
    el.querySelector('[data-act=save]').addEventListener('click', () => {
      const v = el.querySelector('#op-phone').value.trim(), was = s.phone;
      if (v.replace(/\D/g, '').length < 10) { el.querySelector('#op-err').textContent = 'Enter a 10-digit phone number, like (555) 010-0123.'; el.querySelector('#op-phone').focus(); return; }
      s.phone = v;
      close();
      redraw();
      toast('Phone changed', { undo: () => { s.phone = was; redraw(); } });
    });
  });
  root.querySelector('[data-act=reset]')?.addEventListener('click', () => {
    s.reset = state.data.today;
    redraw();
    const { el } = sheet('Reset link', `<p><b>${esc(s.name)}</b></p><p class="own-link">hairlove.immotus.app/app/reset/SAMPLE ${SIM}</p><p>Works once. Expires in 24 hours.</p><div class="btn-row"><button class="btn o" data-sim="copies the link" data-fb="owner-stylist.reset.copy">${icon('copy')}Copy</button><button class="btn p" data-sim="opens Messages to ${esc(s.name)} with the link" data-fb="owner-stylist.reset.text">${icon('send')}Text it</button></div>`, { fb: 'owner-stylist.reset.sheet' });
    wireSim(el);
  });
}
export const ownerStylist = { title: 'Stylist', render, mount };
