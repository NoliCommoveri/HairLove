// S43 Consultation form: a built-in form (new client, chemical, install, braiding, big change, minor)
// filled in for a client, with the date and who answered (a guardian for a minor), plus her follow-up
// notes. Saved answers are dated and never overwritten; only her follow-up notes change.
// Plan: §18.3 S43, §4 (FormTemplate, FormResponse), §3.9 (forms for minors).
import { header, nav, icon, esc, face, toast, SAMPLE } from '../ui.js';
import { state } from '../state.js';
import { go, redraw } from '../main.js';
import { monDayYear } from '../fmt.js';
import { client, guardianOf, FORMS } from '../model.js';

function render(p) {
  const c = client(p.client) || state.data.clients[0];
  p.client = c.id;
  const saved = p.id && state.data.forms.find((f) => f.id === p.id);
  const back = `${header({ back: 'Client', backTo: 'client', backParams: { id: c.id, from: 'clients', tab: 'hair' } })}`;
  const top = `<section class="card form-top" data-fb="form.client">${face(c, 56)}<div class="kv"><h1>${esc(c.name)}</h1>${c.minor ? `<span class="muted">Child • Age ${esc(c.age)}</span>` : ''}</div></section>`;

  if (saved) {
    const t = FORMS[saved.template], by = client(saved.by);
    return `${back}<main class="page form">${top}
      <section class="panel" data-fb="form.answers"><h2 class="ph">${icon('note')}<span class="grow">${esc(t.name)} form</span></h2>
        <div class="pb"><p class="muted">${monDayYear(saved.day)} · Answered by ${esc(by ? by.name : 'Unknown')}</p>
        ${t.q.map((q, i) => `<div class="kv qa"><b>${esc(q)}</b><span>${esc(saved.answers[i] || '—')}</span></div>`).join('')}
        <span>${SAMPLE}</span></div></section>
      <section class="sec" data-fb="form.follow-up"><div class="sec-h">${icon('edit')}Your follow-up notes</div>
        <textarea id="fm-notes" class="input" aria-label="Your follow-up notes" data-fb="form.follow-up.text">${esc(saved.followUp)}</textarea>
        <button class="btn p" data-act="notes" data-fb="form.follow-up.save">${icon('check')}Save notes</button></section>
      <button class="btn o block" data-act="again" data-fb="form.again">${icon('plus')}Fill in again</button>
    </main>${nav('clients')}`;
  }

  const g = guardianOf(c);
  p.draft ||= { template: p.template || (c.minor ? 'minor' : 'new'), by: g ? g.id : c.id, answers: [], followUp: '' };
  const v = p.draft;
  const t = FORMS[v.template];
  const answerers = [c, g].filter(Boolean).filter((x) => !x.minor || !g);
  return `${back}<main class="page form">${top}
    <section class="sec" data-fb="form.template"><div class="sec-h"><span class="n">1</span>Form</div>
      <div class="choices">${Object.entries(FORMS).map(([k, f]) => `<button class="choice" aria-pressed="${v.template === k}" data-tpl="${k}" data-fb="form.template.${k}">${esc(f.name)}</button>`).join('')}</div></section>
    <section class="sec" data-fb="form.who"><div class="sec-h"><span class="n">2</span>Answered by</div>
      <div class="grid2"><label class="field"><span>Who</span><select id="fm-by" data-fb="form.by">${answerers.map((x) => `<option value="${x.id}" ${x.id === v.by ? 'selected' : ''}>${esc(x.name)}${g && x.id === g.id ? ' (guardian)' : ''}</option>`).join('')}</select></label>
      <label class="field"><span>Date</span><input id="fm-day" type="date" value="${state.data.today}" data-fb="form.day"></label></div></section>
    <section class="sec" data-fb="form.questions"><div class="sec-h"><span class="n">3</span>${esc(t.name)} questions ${SAMPLE}</div>
      ${t.q.map((q, i) => `<label class="field"><span>${esc(q)}</span><textarea id="fm-a${i}" class="input notes-1" rows="1" data-fb="form.answer.${i}">${esc(v.answers[i] || '')}</textarea></label>`).join('')}</section>
    <section class="sec" data-fb="form.follow-up"><div class="sec-h"><span class="n">4</span>Your follow-up notes</div>
      <textarea id="fm-notes" class="input" aria-label="Your follow-up notes" data-fb="form.follow-up.text">${esc(v.followUp)}</textarea></section>
    <div class="btn-row">
      <button class="btn o" data-go="client" data-params='{"id":"${c.id}","from":"clients","tab":"hair"}' data-fb="form.cancel">${icon('x')}Cancel</button>
      <button class="btn p" data-act="save" data-fb="form.save">${icon('check')}Save answers</button></div>
  </main>${nav('clients')}`;
}

function mount(root, p) {
  const D = state.data;
  const saved = p.id && D.forms.find((f) => f.id === p.id);
  if (saved) {
    root.querySelector('[data-act=notes]').addEventListener('click', () => { saved.followUp = root.querySelector('#fm-notes').value; toast('Notes saved'); });
    root.querySelector('[data-act=again]').addEventListener('click', () => go('form', { client: p.client, template: saved.template }));
    return;
  }
  const v = p.draft;
  const t = () => FORMS[v.template];
  const keep = () => {
    v.answers = t().q.map((_, i) => root.querySelector(`#fm-a${i}`)?.value || '');
    v.followUp = root.querySelector('#fm-notes').value;
    v.by = root.querySelector('#fm-by').value;
  };
  root.querySelectorAll('[data-tpl]').forEach((b) => b.addEventListener('click', () => {
    keep();
    if (v.template !== b.dataset.tpl) v.answers = [];
    v.template = b.dataset.tpl;
    redraw();
  }));
  root.querySelector('[data-act=save]').addEventListener('click', () => {
    keep();
    if (!v.answers.some((a) => a.trim())) { toast('Answer at least one question.'); root.querySelector('#fm-a0').focus(); return; }
    const f = { id: `f${Date.now()}`, client: p.client, template: v.template, day: root.querySelector('#fm-day').value || D.today, by: v.by, answers: v.answers.map((a) => a.trim()), followUp: v.followUp };
    D.forms.push(f);
    toast('Answers saved', { undo: () => { D.forms = D.forms.filter((x) => x !== f); redraw(); } });
    go('client', { id: p.client, from: 'clients', tab: 'hair' });
  });
}

export const consultForm = { title: 'Consultation form', render, mount };
