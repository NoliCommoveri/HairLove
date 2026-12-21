// S39 Questions for Tiff: one question per card, with answer choices or a text box; answers are kept as she
// goes. Plan: §17.3, §18.3 S39, §22.
import { header, icon, esc, toast } from '../ui.js';
import { redraw } from '../main.js';
import { QUESTIONS } from '../question-list.js';
import { saved, keep } from '../feedback.js';

const done = (a) => a && ((a.value.picks || []).length || a.value.text);
const firstOpen = () => { const all = saved('answers'), i = QUESTIONS.findIndex((q) => !done(all[`q${q.id}`])); return i < 0 ? 0 : i; };

function render(p) {
  p.at ??= firstOpen();
  p.at = Math.min(Math.max(0, +p.at || 0), QUESTIONS.length - 1);
  const all = saved('answers'), q = QUESTIONS[p.at], a = all[`q${q.id}`]?.value || {}, n = QUESTIONS.filter((x) => done(all[`q${x.id}`])).length;
  return `${header({ back: 'You are…', backTo: 'you-are' })}<main class="page no-nav">
    <h1>Questions for Tiff</h1>
    <p class="muted" id="q-count">${n} of ${QUESTIONS.length} answered</p>
    <div class="q-bar" role="progressbar" aria-label="Answered" aria-valuemin="0" aria-valuemax="${QUESTIONS.length}" aria-valuenow="${n}"><span style="width:${(n / QUESTIONS.length) * 100}%"></span></div>
    <section class="card q-card" data-fb="questions.q${q.id}"><p class="muted">${p.at + 1} of ${QUESTIONS.length}</p><h2 id="q-h">${esc(q.q)}</h2>${q.note ? `<p>${esc(q.note)}</p>` : ''}
      ${q.go ? `<button class="btn l sm" data-go="${q.go[0]}" data-params='{"from":"more"}' data-fb="questions.q${q.id}.go">${icon('eye')}${esc(q.go[1])}</button>` : ''}
      ${q.a ? `<div class="bk-stack" role="group" aria-labelledby="q-h">${q.a.map((w, i) => `<button class="choice" id="q-a${i}" aria-pressed="${(a.picks || []).includes(w)}" data-pick="${i}" data-fb="questions.q${q.id}.a${i}">${(a.picks || []).includes(w) ? icon('checkCircle') : ''}${esc(w)}</button>`).join('')}</div>` : ''}
      <label class="field"><span>${q.a ? 'Anything else <span class="muted small">(Optional)</span>' : 'Your answer'}</span><textarea id="q-text" maxlength="1500" data-fb="questions.q${q.id}.text">${esc(a.text || '')}</textarea></label></section>
    <div class="btn-row"><button class="btn o" data-by="-1" ${p.at ? '' : 'disabled'} data-fb="questions.back">${icon('back')}Back</button>
      <button class="btn p" data-by="1" data-fb="questions.next">${p.at < QUESTIONS.length - 1 ? `Next${icon('next')}` : `${icon('check')}Done`}</button></div>
  </main>`;
}

function mount(root, p) {
  const q = QUESTIONS[p.at], key = `q${q.id}`, box = root.querySelector('#q-text');
  const store = (picks) => {
    const old = saved('answers')[key]?.value || {}, v = { picks: picks ?? old.picks ?? [], text: box.value.trim() };
    if (JSON.stringify(v) === JSON.stringify({ picks: old.picks || [], text: old.text || '' })) return;
    keep('answers', key, v, `${q.q}\n${[...v.picks, v.text].filter(Boolean).join('\n')}`);
  };
  root.querySelectorAll('[data-pick]').forEach((b) => b.addEventListener('click', () => {
    const w = q.a[+b.dataset.pick], had = saved('answers')[key]?.value.picks || [];
    store(had.includes(w) ? had.filter((x) => x !== w) : q.many ? [...had, w] : [w]);
    redraw();
  }));
  // Kept while she types, so leaving any way loses nothing.
  let t;
  box.addEventListener('input', () => { clearTimeout(t); t = setTimeout(() => store(), 700); });
  box.addEventListener('change', () => { clearTimeout(t); store(); });
  root.querySelectorAll('[data-by]').forEach((b) => b.addEventListener('click', () => {
    clearTimeout(t);
    store();
    if (+b.dataset.by > 0 && p.at === QUESTIONS.length - 1) { toast('Answers saved'); redraw(); return; }
    p.at += +b.dataset.by;
    redraw();
    window.scrollTo(0, 0);
  }));
}
export const questions = { title: 'Questions for Tiff', noNav: true, noProto: true, render, mount };
