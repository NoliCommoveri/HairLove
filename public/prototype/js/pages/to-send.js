// S14 To send (Outbox): what's due, grouped (confirmations, 48-hour reminders, aftercare, rebook nudges),
// each with Text / Email / Share / Copy, then "Sent it? Yes / Not yet"; Skip; a group message stepping
// through today's clients with Next client →. Doors to Message templates (decision 46).
// Plan: §18.3 S14, §9.1, §9.3, §3.9 (messages about a child go to the primary guardian).
import { header, nav, icon, esc, face, sheet, toast, SIM } from '../ui.js';
import { state } from '../state.js';
import { redraw } from '../main.js';
import { shortDate, time } from '../fmt.js';
import { client, appt, fill } from '../model.js';

// A long group shows its first items and See more (§18 height rule).
const FIRST = 2;
const shown = new Set();
const GROUPS = [['confirm', 'Confirmations', 'checkCircle'], ['remind48', '48-hour reminders', 'clock'], ['aftercare', 'Aftercare', 'hair'], ['rebook', 'Rebook nudges', 'calendarPlus']];

export function messageFor(o) {
  const to = client(o.to), about = client(o.about), a = o.appt ? appt(o.appt) : null;
  return fill(state.data.templates[o.kind] || '', { to, about, a, kind: o.kind });
}

function item(o) {
  const to = client(o.to), about = client(o.about), a = o.appt ? appt(o.appt) : null;
  const opened = o.status === 'opened';
  const email = to.contactBy === 'email' && to.email;
  return `<div class="ob-item" data-fb="tosend.item.${o.id}">
    <div class="ob-who">${face(about, 48)}<span class="kv"><b>${esc(to.name)}</b>
      ${about !== to ? `<span class="small muted">About ${esc(about.name)}</span>` : ''}
      ${a ? `<span class="small">${esc(shortDate(a.day))}, ${time(a.start)}</span>` : ''}</span>
      <button class="link-btn ob-tpl" data-go="templates" data-params='{"kind":"${o.kind}","from":"to-send"}' data-fb="tosend.item.${o.id}.template">Template</button></div>
    <p class="ob-msg">${esc(messageFor(o))}</p>
    ${opened ? `<div class="sent-it" role="group" aria-label="Sent it?" data-fb="tosend.item.${o.id}.sent"><b>Sent it?</b>
        <button class="btn p sm" data-yes="${o.id}" data-fb="tosend.item.${o.id}.yes">${icon('check')}Yes</button>
        <button class="btn o sm" data-notyet="${o.id}" data-fb="tosend.item.${o.id}.not-yet">Not yet</button></div>`
    : `<div class="ob-btns">
        ${email ? `<button class="btn p sm" data-open="${o.id}" data-how="Email" data-fb="tosend.item.${o.id}.email">${icon('mail')}Email</button>` : `<button class="btn p sm" data-open="${o.id}" data-how="Text" data-fb="tosend.item.${o.id}.text">${icon('late')}Text</button>`}
        <button class="btn o sm" data-open="${o.id}" data-how="Share" data-fb="tosend.item.${o.id}.share">${icon('send')}Share</button>
        <button class="btn o sm" data-copy="${o.id}" data-fb="tosend.item.${o.id}.copy">${icon('copy')}Copy</button>
        <button class="link-btn" data-skip="${o.id}" data-fb="tosend.item.${o.id}.skip">Skip</button></div>`}
  </div>`;
}

function render(p) {
  const D = state.data;
  const live = D.outbox.filter((o) => o.status === 'waiting' || o.status === 'opened');
  const back = p.from === 'more' ? ['More', 'more'] : ['Today', 'today'];
  const todays = D.appointments.filter((a) => a.day === D.today && a.status === 'confirmed');
  return `${header({ back: back[0], backTo: back[1] })}<main class="page">
    <div class="title-row"><h1>To send</h1>
      <button class="btn l sm" data-go="templates" data-params='{"from":"to-send"}' data-fb="tosend.templates">${icon('late')}Templates</button></div>
    ${GROUPS.map(([k, w, ic]) => {
      const list = live.filter((o) => o.kind === k);
      return list.length ? `<section class="panel" data-fb="tosend.group.${k}"><h2 class="ph">${icon(ic)}<span class="grow">${w}</span><span class="count">${list.length}</span></h2>${(shown.has(k) ? list : list.slice(0, FIRST)).map(item).join('')}${!shown.has(k) && list.length > FIRST ? `<button class="link-btn see-more" data-more="${k}" data-fb="tosend.group.${k}.more">See more (${list.length - FIRST})</button>` : ''}</section>` : '';
    }).join('') || `<section class="card empty-card" data-fb="tosend.empty">${icon('checkCircle')}<p>Nothing to send</p></section>`}
    ${todays.length ? `<button class="btn o block" data-act="group" data-fb="tosend.group-message">${icon('clients')}Message today's clients (${todays.length})</button>` : ''}
  </main>${nav(p.from === 'more' ? 'more' : 'today')}`;
}

async function copy(text) {
  try { await navigator.clipboard.writeText(text); toast('Copied'); } catch { toast('Copy did not work here. Select the text and copy it.'); }
}

function groupSheet() {
  const D = state.data;
  const people = D.appointments.filter((a) => a.day === D.today && a.status === 'confirmed').sort((a, b) => a.start - b.start)
    .map((a) => { const c = client(a.client); return { a, to: c.minor ? client(c.primary) || c : c, about: c }; });
  const g = { i: -1, text: D.templates.late };
  const body = () => {
    if (g.i < 0) {
      return `<label class="field"><span>Message</span><textarea id="gm-text" class="input" data-fb="groupmsg.text">${esc(g.text)}</textarea></label>
        <p class="small muted">${people.length} clients</p>
        <button class="btn p block" data-act="start" data-fb="groupmsg.start">${icon('send')}Start</button>`;
    }
    const x = people[g.i];
    const msg = fill(g.text, { to: x.to, about: x.about, a: x.a });
    return `<p class="muted">${g.i + 1} of ${people.length}</p>
      <div class="ob-who">${face(x.about, 48)}<span class="kv"><b>${esc(x.to.name)}</b>${x.to !== x.about ? `<span class="small muted">About ${esc(x.about.name)}</span>` : ''}</span></div>
      <p class="ob-msg">${esc(msg)}</p>
      <button class="btn p block" data-act="text" data-fb="groupmsg.send">${icon('late')}Text ${esc(x.to.name.split(' ')[0])} ${SIM}</button>
      ${g.i < people.length - 1 ? `<button class="btn o block" data-act="next" data-fb="groupmsg.next">Next client →</button>` : `<button class="btn o block" data-close data-fb="groupmsg.done">Done</button>`}`;
  };
  const { el } = sheet('Message today\'s clients', `<div class="gm-body">${body()}</div>`, { fb: 'groupmsg' });
  const box = el.querySelector('.gm-body');
  const wire = () => {
    box.querySelector('[data-act=start]')?.addEventListener('click', () => { g.text = box.querySelector('#gm-text').value; g.i = 0; box.innerHTML = body(); wire(); box.querySelector('[data-act=text]').focus(); });
    box.querySelector('[data-act=text]')?.addEventListener('click', () => toast(`Simulated: opens Messages to ${people[g.i].to.name} with the text filled in`));
    box.querySelector('[data-act=next]')?.addEventListener('click', () => { g.i += 1; box.innerHTML = body(); wire(); box.querySelector('[data-act=text]').focus(); });
  };
  wire();
}

function mount(root) {
  const D = state.data;
  const find = (id) => D.outbox.find((o) => o.id === id);
  root.querySelectorAll('[data-open]').forEach((b) => b.addEventListener('click', () => {
    const o = find(b.dataset.open), to = client(o.to);
    o.status = 'opened';
    const where = { Text: `opens Messages to ${to.name}`, Email: `opens Mail to ${to.name}`, Share: 'opens the share sheet' }[b.dataset.how];
    redraw();
    root.querySelector(`[data-yes="${o.id}"]`)?.focus({ preventScroll: true });
    toast(`Simulated: ${where} with the text filled in`);
  }));
  root.querySelectorAll('[data-copy]').forEach((b) => b.addEventListener('click', () => {
    const o = find(b.dataset.copy);
    copy(messageFor(o));
    o.status = 'opened';
    redraw();
  }));
  const settle = (id, status, msg) => {
    const o = find(id), was = o.status;
    o.status = status;
    redraw();
    toast(msg, { undo: () => { o.status = was; redraw(); } });
  };
  root.querySelectorAll('[data-yes]').forEach((b) => b.addEventListener('click', () => settle(b.dataset.yes, 'done', 'Marked sent')));
  root.querySelectorAll('[data-skip]').forEach((b) => b.addEventListener('click', () => settle(b.dataset.skip, 'skipped', 'Skipped')));
  root.querySelectorAll('[data-notyet]').forEach((b) => b.addEventListener('click', () => { find(b.dataset.notyet).status = 'waiting'; redraw(); }));
  root.querySelector('[data-act=group]')?.addEventListener('click', groupSheet);
  root.querySelectorAll('[data-more]').forEach((b) => b.addEventListener('click', () => { shown.add(b.dataset.more); redraw(); }));
}

export const toSend = { title: 'To send', render, mount };
