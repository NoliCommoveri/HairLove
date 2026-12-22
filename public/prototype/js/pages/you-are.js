// S00 You are…: pick who you are and where to start, the prototype version, and Reset sample data.
// Tiff the stylist, a new client, a parent, Tiff the owner; and the review tools:
// Questions for Tiff, Phone check, My comments (decision 52). Plan: §17.3, §18.3 S00.
import { icon, esc, toast, RIBBONS } from '../ui.js';
import { wordmark } from '../brand.js';
import { state, save, resetData, VERSION } from '../state.js';
import { go, redraw } from '../main.js';

const STARTS = [
  ['today', 'Today', 'home', true],
  ['sign-in', 'Sign in', 'face', false],
  ['locked', 'Locked', 'lock', false],
  ['first-setup', 'First sign-in', 'key', false],
  ['recover-reset', 'Owner reset link opened', 'key', false],
  ['updating', 'Updating HairLove…', 'refresh', false],
  ['needs-update', 'Needs update', 'refresh', true],
];
const CLIENTS = [
  ['new', 'A new client', 'Finds Tiff’s page and asks for a booking'],
  ['parent', 'A parent booking for her children', 'Books for herself and two children'],
];
const REVIEW = [
  ['questions', 'Questions for Tiff', 'note'],
  ['phone-check', 'Phone check', 'phoneDevice'],
  ['my-comments', 'My comments', 'comment'],
];

function render() {
  return `<header class="hdr proto-hdr"><div></div>${wordmark('wm')}<div></div>${RIBBONS}</header>
  <main class="page no-nav">
    <div class="title-card card" data-fb="youare.title"><h1>You are…</h1><p class="muted">Prototype ${VERSION}</p></div>
    <section class="panel" data-fb="youare.stylist"><h2 class="ph">${icon('scissors')}<span class="grow">Tiff the stylist</span></h2>
      <div class="pb"><p>Runs her day and her business: appointments, requests, clients, menu, messages, print.</p>
      <div class="start-list">${STARTS.map(([r, label, ic, signed]) => `<button class="btn ${r === 'today' ? 'p' : 'o'} block" data-start="${r}" data-signed="${signed}" data-fb="youare.start.${r}">${icon(ic)}${esc(label)}</button>`).join('')}</div></div></section>
    ${CLIENTS.map(([k, who, line]) => `<section class="panel" data-fb="youare.${k}"><h2 class="ph">${icon(k === 'new' ? 'user' : 'clients')}<span class="grow">${esc(who)}</span></h2>
      <div class="pb"><p>${esc(line)}</p><button class="btn p block" data-client="${k}" data-fb="youare.start.${k}">${icon('store')}Tiff’s page</button></div></section>`).join('')}
    <section class="panel" data-fb="youare.owner"><h2 class="ph">${icon('shield')}<span class="grow">Tiff the owner</span></h2>
      <div class="pb"><p>Account help, usage, diagnostics, email budget</p><button class="btn p block" data-act="owner" data-fb="youare.start.owner">${icon('clients')}Stylists</button></div></section>
    <section class="panel" data-fb="youare.review"><div class="list">${REVIEW.map(([k, label, ic]) => `<button class="list-row" data-go="${k}" data-fb="youare.${k}">${icon(ic)}<span>${esc(label)}</span>${icon('next', 'chev')}</button>`).join('')}</div></section>
    <button class="btn o block" data-act="reset" data-fb="youare.reset">${icon('refresh')}Reset sample data</button>
  </main>`;
}

function mount(root) {
  root.querySelectorAll('[data-start]').forEach((b) => b.addEventListener('click', () => {
    state.hat = 'stylist';
    state.signedIn = b.dataset.signed === 'true';
    go(b.dataset.start, b.dataset.start === 'first-setup' ? { step: 1 } : {});
  }));
  // Starting as a client starts a new booking.
  root.querySelectorAll('[data-client]').forEach((b) => b.addEventListener('click', () => {
    Object.assign(state, { hat: b.dataset.client, signedIn: false, book: null, pubFrom: '' });
    go('public');
  }));
  root.querySelector('[data-act=owner]').addEventListener('click', () => { Object.assign(state, { hat: 'owner', signedIn: true }); go('owner'); });
  root.querySelector('[data-act=reset]').addEventListener('click', () => {
    const before = JSON.stringify(state);
    resetData();
    redraw();
    toast('Sample data reset', { undo: () => { Object.assign(state, JSON.parse(before)); save(); redraw(); } });
  });
}

export const youAre = { title: 'You are…', noNav: true, noProto: true, render, mount };
