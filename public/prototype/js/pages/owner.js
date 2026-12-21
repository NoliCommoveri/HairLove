// S34 Owner: stylists. Each stylist's status, and the security email everyone shares: today against the limit,
// the trend, and what was refused by kind. Renewals and access dates come with the platform release.
// Plan: §14.1–§14.3, §10.2, §18.3 S34.
import { header, nav, icon, esc, panel, info, wireInfo, SAMPLE } from '../ui.js';
import { state } from '../state.js';
import { redraw } from '../main.js';
import { addDays, monDay, dow } from '../fmt.js';

const STATUS = { active: ['Active', 'check', 'ok'], paused: ['Paused', 'clock', 'warn'], suspended: ['Suspended', 'ban', 'bad'], closing: ['Closing', 'x', 'bad'] };
export const statusOf = (s) => { const [w, ic, k] = STATUS[s.status]; return `<span class="pill ${k}">${icon(ic)}${w}</span>`; };
const HELP = {
  'owner.email-info': ['Security email', 'Sign-in codes and security alerts only. Clients’ emails can use at most 40 of the 80. To raise the limit, move the Resend account to a paid plan, then ask for a higher limit here.'],
};

function render(p) {
  const O = state.data.owner, E = O.email, span = p.span === 30 ? 30 : 7, days = E.days.slice(-span), today = E.days.at(-1), top = Math.max(...days, 1);
  const label = (i) => { const k = addDays(state.data.today, i - span + 1); return span === 7 ? dow(k) : monDay(k); };
  return `${header({ back: 'More', backTo: 'more' })}<main class="page">
    <h1>Owner</h1>
    ${panel('clients', 'Stylists', `<div class="list">${O.stylists.map((s) => `<button class="list-row own-row" data-go="owner-stylist" data-params='${esc(JSON.stringify({ id: s.id }))}' data-fb="owner.stylist.${s.id}">${icon('user')}<span class="kv"><b>${esc(s.name)}</b><span class="small muted">${esc(s.business)}</span></span>${statusOf(s)}${icon('next', 'chev')}</button>`).join('')}</div>`, { fb: 'owner.stylists' })}
    ${panel('mail', 'Security email', `<div class="pb"><p class="own-big"><b>${today} of ${E.cap}</b> today ${SAMPLE}</p>
      <div class="q-bar ${today >= E.warn ? 'hot' : ''}" role="img" aria-label="${today} of ${E.cap} used today"><span style="width:${Math.min(100, (today / E.cap) * 100)}%"></span></div>
      ${today >= E.warn ? `<p class="warn-t">${icon('triangle')} Close to today’s limit</p>` : ''}<p class="muted">Shared by all stylists</p>
      <div class="seg" role="group" aria-label="Days shown" data-fb="owner.email.span">${[7, 30].map((n) => `<button id="own-${n}" aria-pressed="${span === n}" data-span="${n}" data-fb="owner.email.span.${n}">${n} days</button>`).join('')}</div>
      <ol class="own-bars n${span}" aria-label="Sent each day">${days.map((n, i) => `<li title="${esc(label(i))}: ${n}"><span class="vh">${esc(label(i))}: ${n}</span>${span === 7 || n === top ? `<span class="own-n" aria-hidden="true">${n}</span>` : ''}<i style="height:${Math.max(3, (n / top) * 84).toFixed(0)}px"></i>${span === 7 ? `<span class="own-d" aria-hidden="true">${esc(label(i))}</span>` : ''}</li>`).join('')}</ol>
      ${span === 30 ? `<p class="own-ends small muted" aria-hidden="true"><span>${esc(label(0))}</span><span>Today</span></p>` : ''}</div>
      <table class="tbl"><thead><tr><th>Today</th><th>Sent</th><th>Refused</th></tr></thead><tbody>${E.kinds.map(([k, s, r]) => `<tr><td>${esc(k)}</td><td>${s}</td><td>${r ? `<b class="bad-t">${r}</b>` : '0'}</td></tr>`).join('')}</tbody></table>`, { fb: 'owner.email', extra: info('owner.email-info', 'Security email') })}
  </main>${nav('more')}`;
}
export const owner = {
  title: 'Owner', render,
  mount(root, p) {
    wireInfo(root, HELP);
    root.querySelectorAll('[data-span]').forEach((b) => b.addEventListener('click', () => { p.span = +b.dataset.span; redraw(); }));
  },
};
