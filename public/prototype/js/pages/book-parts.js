// What booking's three steps share: the small branded top with Back, the step row, the person chips
// for several people, the bar with the running time and price range, and errors beside their field.
// Plan: §6.2, §5.1 (ranges), §18.3 S28–S30.
import { icon, esc, SAMPLE } from '../ui.js';
import { length, money } from '../fmt.js';
import { redraw, go } from '../main.js';
import { state } from '../state.js';
import { total, personName } from '../booking.js';
import { heroTop } from './public.js';

const STEPS = [['book', 'What'], ['book-hair', 'Hair'], ['book-when', 'When']];

export function frame(v, n, body, next) {
  const [back, label] = n === 1 ? ['public', esc(state.data.stylist.business)] : [STEPS[n - 2][0], STEPS[n - 2][1]];
  const t = total(v);
  return `${heroTop({ small: true, back: `<button class="back pub-back" data-go="${back}" data-fb="book.back">${icon('back')}${label}</button>` })}
  <main class="page pub"><h1 class="vh">Book: ${STEPS[n - 1][1]}</h1>
    <ol class="book-steps" data-fb="book.steps">${STEPS.map(([r, w], i) => `<li><button ${i + 1 === n ? 'aria-current="step"' : ''} ${i + 1 > n ? 'disabled' : ''} data-go="${r}" data-fb="book.step.${i + 1}"><span class="n">${i + 1 < n ? icon('check') : i + 1}</span>${w}</button></li>`).join('')}</ol>
    ${body}</main>
  <div class="book-bar"><p class="book-est" role="status" data-fb="book.estimate">${t.minutes ? `<b>${length(t.minutes)} – ${length(t.most)}</b><span>${money(t.price)} – ${money(t.high)} ${SAMPLE}</span>` : ''}</p>${next}</div>`;
}

export const sec = (n, title, body, fb) => `<section class="sec" data-fb="book.${fb}"><h2 class="sec-h">${n ? `<span class="n">${n}</span>` : ''}<span>${title}</span></h2>${body}</section>`;
export const err = (v, k) => (v.errs[k] ? `<p class="bad-t" role="alert">${esc(v.errs[k])}</p>` : '');
export const pick = (on, attrs, label, fb, extra = '') => `<button class="choice sm" aria-pressed="${on}" ${attrs} data-fb="${esc(fb)}">${on ? icon('check') : ''}${esc(label)}${extra}</button>`;

// Which person this part is about, when there are several.
export function people(v, ok) {
  if (v.people.length < 2) return '';
  return `<div class="addon-chips" role="group" aria-label="Person" data-fb="book.people">${v.people.map((p, i) => `<button class="choice sm" aria-pressed="${v.at === i}" data-at="${i}" data-fb="book.person.${i}">${icon(ok(p, i) ? 'checkCircle' : 'user')}${esc(personName(v, p, i))}</button>`).join('')}</div>`;
}
export function wirePeople(root, v) {
  root.querySelectorAll('[data-at]').forEach((b) => b.addEventListener('click', () => { v.at = +b.dataset.at; again(root, `[data-at="${v.at}"]`); }));
}
// Redraw and keep the keyboard on what was tapped.
export function again(root, sel) { redraw(); if (sel) root.querySelector(sel)?.focus({ preventScroll: true }); }

// Next: go on, or show what's missing (on the person it's missing for) and put the keyboard there.
export function advance(root, v, missing, to) {
  v.errs = missing;
  const first = Object.keys(missing)[0];
  if (!first) { go(to); return; }
  const at = first.split(':')[1];
  if (at !== undefined) v.at = +at;
  redraw();
  const box = root.querySelector('[role=alert]')?.closest('.field, .sec');
  box?.querySelector('input, select, textarea, button:not([data-at])')?.focus({ preventScroll: true });
  root.querySelector('[role=alert]')?.scrollIntoView({ block: 'center' });
}
