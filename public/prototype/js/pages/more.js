// More tab: Menu, Locations & hours, To send and Settings, plus Lock now. Plan: decision 19, §3.2.
import { header, nav, icon, esc, toast } from '../ui.js';
import { state } from '../state.js';
import { go } from '../main.js';

const ITEMS = [
  ['menu', 'Menu', 'scissors'],
  ['locations', 'Locations & hours', 'pin'],
  ['to-send', 'To send', 'send'],
  ['settings', 'Settings', 'more'],
];

function render() {
  return `${header()}<main class="page">
    <h1>More</h1>
    <section class="panel" data-fb="more.list"><div class="list">${ITEMS.map(([k, label, ic]) => `<button class="list-row" data-go="not-built" data-params='{"name":"${esc(label)}","back":"more"}' data-fb="more.${k}">${icon(ic)}<span>${esc(label)}</span>${icon('next', 'chev')}</button>`).join('')}
      <button class="list-row" data-act="lock" data-fb="more.lock">${icon('lock')}<span>Lock now</span>${icon('next', 'chev')}</button></div></section>
  </main>${nav('more', { requests: state.data.counts.requests })}`;
}

function mount(root) {
  root.querySelector('[data-act=lock]').addEventListener('click', () => { state.signedIn = false; go('locked'); toast('Locked'); });
}

export const more = { title: 'More', render, mount };
