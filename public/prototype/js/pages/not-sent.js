// S45 Not sent: the online/offline badge, the "N not sent" list with each reason, Try again, and a
// conflict to resolve (yours vs. the newer version); nothing overwrites without her choice.
// Plan: §18.3 S45, §2.4.
import { header, nav, icon, esc, toast, pill, SIM } from '../ui.js';
import { state } from '../state.js';
import { redraw } from '../main.js';
import { time } from '../fmt.js';
import { appt } from '../model.js';

function render(p) {
  const D = state.data;
  const online = navigator.onLine;
  const plain = D.drafts.filter((x) => x.kind !== 'conflict');
  const conflicts = D.drafts.filter((x) => x.kind === 'conflict');
  const back = p.from === 'more' ? ['More', 'more'] : ['Today', 'today'];
  return `${header({ back: back[0], backTo: back[1] })}<main class="page">
    <div class="card title-card ns-top" data-fb="not-sent.title"><h1>${D.drafts.length} not sent</h1>
      ${online ? pill('ok', 'checkCircle', 'Online') : pill('bad', 'offline', 'Offline')}</div>
    ${plain.length ? `<section class="panel" data-fb="not-sent.list"><h2 class="ph">${icon('mail')}<span class="grow">Not sent yet</span><span class="count">${plain.length}</span></h2>
      ${plain.map((x) => `<div class="ns-row" data-fb="not-sent.item.${x.id}"><span class="kv"><b>${esc(x.what)}</b><span class="small muted">${time(x.at)} · ${esc(x.reason)}</span></span>
        <button class="btn o sm" data-retry="${x.id}" data-fb="not-sent.item.${x.id}.retry">${icon('refresh')}Try again</button></div>`).join('')}
      <div class="pb"><button class="btn p" data-act="retry-all" data-fb="not-sent.retry-all">${icon('send')}Try all again</button> ${SIM}</div></section>` : ''}
    ${conflicts.map((x) => {
      const a = appt(x.appt);
      return `<section class="panel" data-fb="not-sent.conflict.${x.id}"><h2 class="ph">${icon('triangle')}<span class="grow">Changed in two places</span></h2>
      <div class="pb"><b>${esc(x.what)}</b>
        <div class="versions"><div class="card ver" data-fb="not-sent.conflict.${x.id}.mine"><span class="small muted">Yours, ${time(x.at)}</span><p>${esc(x.mine)}</p></div>
          <div class="card ver" data-fb="not-sent.conflict.${x.id}.theirs"><span class="small muted">Newer version</span><p>${esc(x.theirs)}</p></div></div>
        <div class="btn-row"><button class="btn o" data-keep="mine" data-cid="${x.id}" data-fb="not-sent.conflict.${x.id}.keep-mine">Keep mine</button>
          <button class="btn p" data-keep="theirs" data-cid="${x.id}" data-fb="not-sent.conflict.${x.id}.keep-newer">Keep newer</button></div>
        ${a ? `<button class="link-btn" data-go="appointment" data-params='{"id":"${a.id}","from":"today"}' data-fb="not-sent.conflict.${x.id}.open">Open the appointment</button>` : ''}</div></section>`;
    }).join('')}
    ${D.drafts.length ? '' : `<section class="card empty-card" data-fb="not-sent.empty">${icon('checkCircle')}<p>Everything is sent</p></section>`}
  </main>${nav('today')}`;
}

function mount(root) {
  const D = state.data;
  const remove = (ids, msg) => {
    const before = [...D.drafts];
    D.drafts = D.drafts.filter((x) => !ids.includes(x.id));
    redraw();
    toast(msg, { undo: () => { D.drafts = before; redraw(); } });
  };
  root.querySelectorAll('[data-retry]').forEach((b) => b.addEventListener('click', () => remove([b.dataset.retry], 'Simulated: sent')));
  root.querySelector('[data-act=retry-all]')?.addEventListener('click', () => remove(D.drafts.filter((x) => x.kind !== 'conflict').map((x) => x.id), 'Simulated: all sent'));
  root.querySelectorAll('[data-keep]').forEach((b) => b.addEventListener('click', () => {
    const x = D.drafts.find((d) => d.id === b.dataset.cid);
    const a = appt(x.appt);
    const was = a?.notes;
    if (a) a.notes = b.dataset.keep === 'mine' ? x.mine : x.theirs;
    const before = [...D.drafts];
    D.drafts = D.drafts.filter((d) => d !== x);
    redraw();
    toast(b.dataset.keep === 'mine' ? 'Kept yours' : 'Kept the newer version', { undo: () => { if (a) a.notes = was; D.drafts = before; redraw(); } });
  }));
}

export const notSent = { title: 'Not sent', render, mount };
