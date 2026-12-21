// More tab: Menu, Locations & hours, To send, Message templates, My page (decision 59), Print studio and Settings (decision 46),
// Owner for the owner's own sign-in (§14.1), plus Lock now. Plan: decision 19, decision 46, §3.2.
import { header, nav, icon, esc, toast } from '../ui.js';
import { state } from '../state.js';
import { go } from '../main.js';
import { counts } from '../model.js';

const ITEMS = [
  ['menu', 'Menu', 'scissors'],
  ['locations', 'Locations & hours', 'pin'],
  ['to-send', 'To send', 'send'],
  ['templates', 'Message templates', 'late'],
  ['my-page', 'My page', 'store'],
  ['print', 'Print studio', 'printer'],
  ['settings', 'Settings', 'more'],
];

function render() {
  const n = counts();
  return `${header()}<main class="page">
    <h1>More</h1>
    <section class="panel" data-fb="more.list"><div class="list">${ITEMS.map(([k, label, ic]) => `<button class="list-row" data-go="${k}" data-params='{"from":"more"}' data-fb="more.${k}">${icon(ic)}<span>${esc(label)}${k === 'to-send' && n.toSend ? ` <span class="count-pill">${n.toSend}</span>` : ''}</span>${icon('next', 'chev')}</button>`).join('')}
      ${state.hat === 'owner' ? `<button class="list-row" data-go="owner" data-params='{"from":"more"}' data-fb="more.owner">${icon('shield')}<span>Owner</span>${icon('next', 'chev')}</button>` : ''}
      <button class="list-row" data-act="lock" data-fb="more.lock">${icon('lock')}<span>Lock now</span>${icon('next', 'chev')}</button></div></section>
  </main>${nav('more')}`;
}

function mount(root) {
  root.querySelector('[data-act=lock]').addEventListener('click', () => { state.signedIn = false; go('locked'); toast('Locked'); });
}

export const more = { title: 'More', render, mount };
