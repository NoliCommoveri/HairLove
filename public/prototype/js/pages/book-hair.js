// S29 Book 2, hair: for each person, bringing hair or the stylist provides it (when the service uses
// any, and only while she has I provide hair on in Settings; decision 66), how much to buy (when she has set
// a number; decision 68), a photo of the packs or a link, current-hair photos (front, back, sides,
// edges), inspiration, and consultation forms anyone may answer (decision 63).
// Plan: §18.3 S29, §6.2, §4 (Photo kinds, FormTemplate), decision 64 (no photo consent step yet).
import { icon, esc, photo, sheet, toast, SAMPLE } from '../ui.js';
import { go, redraw } from '../main.js';
import { state } from '../state.js';
import { money } from '../fmt.js';
import { service, providesHair, packText, FORMS } from '../model.js';
import { draft, personEst, personName, formsFor, missing1, missing2, SLOTS } from '../booking.js';
import { pickPhoto } from '../pick-photo.js';
import { frame, sec, err, people, wirePeople, again, advance } from './book-parts.js';

const OPT = '<span class="muted small">(Optional)</span>';
const MAX_INSPO = 3;

// A square to tap: empty with its label, or the photo with a remove button.
function tile(key, label, src) {
  const fb = `book.photo.${key}`;
  return src ? `<div class="bk-tile" data-fb="${fb}">${photo(src, label, 'ph-sq', 72)}<button class="bk-x" data-drop="${key}" aria-label="Remove photo: ${esc(label)}" data-fb="${fb}.remove">${icon('x')}</button><span>${esc(label)}</span></div>`
    : `<label class="bk-tile add" data-fb="${fb}"><span class="bk-plus">${icon('plus')}</span><span>${esc(label)}</span><input type="file" accept="image/*" class="vh" aria-label="Add photo: ${esc(label)}" data-photo="${key}"></label>`;
}

function render() {
  const v = draft();
  if (!v.people.length) return frame(v, 2, '', '');
  const i = v.at, p = v.people[i], s = service(p.service), e = personEst(v, p), who = esc(state.data.stylist.name);
  const choices = [['client', 'I’m bringing my hair'], ...(providesHair() ? [['stylist', `${state.data.stylist.name} provides it`]] : []), ...(s?.hair === 'optional' ? [['own', 'No added hair']] : [])];
  const hair = s && s.hair !== 'none' ? sec(0, choices.length > 1 ? 'Hair' : 'Hair to bring', `${choices.length > 1 ? `<div class="bk-stack">${choices.map(([k, w]) => `<button class="choice" aria-pressed="${p.hair === k}" data-hair="${k}" data-fb="book.hair.${k}">${p.hair === k ? icon('checkCircle') : ''}${esc(w)}</button>`).join('')}</div>` : ''}${err(v, `hair:${i}`)}
    ${p.hair === 'client' ? `${e.packs ? `<p class="est">${icon('box')}How much to buy: ${packText(e.packs)} ${SAMPLE}</p>` : ''}<div class="bk-bring"><div>${tile('bring', 'Your packs', p.bring)}</div><label class="field"><span>Or a link</span><input id="bk-link" type="url" inputmode="url" maxlength="300" value="${esc(p.link)}" data-fb="book.hair.link"></label></div>` : ''}
    ${p.hair === 'stylist' && e.packs ? `<p class="est">${icon('box')}${packText(e.packs)}: ${money(e.hair)} ${SAMPLE}</p>` : ''}`, 'hair') : '';
  const inspo = [...p.inspo.map((src, k) => tile(`inspo-${k}`, `Photo ${k + 1}`, src)), ...(p.inspo.length < MAX_INSPO ? [tile('inspo', 'Add photo', '')] : [])];
  return frame(v, 2, `${v.people.length > 1 ? `<section class="card" data-fb="book.person">${people(v, (x) => !!x.hair)}</section>` : ''}
    ${hair}
    ${sec(0, `Current hair ${OPT}`, `<div class="bk-tiles">${SLOTS.map(([k, w]) => tile(k, w, p.pics[k])).join('')}</div>`, 'current')}
    ${sec(0, `Inspiration ${OPT}`, `<div class="bk-tiles">${inspo.join('')}</div>`, 'inspiration')}
    ${sec(0, `Questions from ${who} ${OPT}`, formsFor(v, p).map((t) => {
    const done = (p.answers[t] || []).some((a) => a.trim());
    return `<div class="bk-form" data-fb="book.form.${t}"><span>${done ? `<span class="ok-t">${icon('checkCircle')}</span> ` : ''}${esc(FORMS[t].name)}</span><button class="btn o sm" data-form="${t}" data-fb="book.form.${t}.open">${icon(done ? 'edit' : 'plus')}${done ? 'Edit answers' : 'Add answers'}</button></div>`;
  }).join(''), 'forms')}`,
  `<button class="btn p" data-act="next" data-fb="book.next">Next${icon('next')}</button>`);
}

function formSheet(root, v, p, t) {
  const F = FORMS[t], had = p.answers[t] || [];
  const { el, close } = sheet(`${F.name} form`, `${v.people.length > 1 ? `<p><b>${esc(personName(v, p, v.at))}</b></p>` : ''}${F.q.map((q, k) => `<label class="field"><span>${esc(q)}</span><textarea class="input notes-1" rows="1" maxlength="500" data-q="${k}" data-fb="bookform.${k}">${esc(had[k] || '')}</textarea></label>`).join('')}
    <p>${SAMPLE}</p><button class="btn p block" data-act="save" data-fb="bookform.save">${icon('check')}Save answers</button>`, { fb: 'bookform' });
  el.querySelector('textarea').focus();
  el.querySelector('[data-act=save]').addEventListener('click', () => {
    p.answers[t] = [...el.querySelectorAll('[data-q]')].map((x) => x.value);
    close();
    again(root, `[data-form=${t}]`);
  });
}

function mount(root) {
  const v = draft(), p = v.people[v.at];
  if (v.sent) { go('book-when'); return; }
  // Opened without step 1 filled in (a reload, or a menu change since): back to step 1.
  if (Object.keys(missing1(v)).length) { go('book'); return; }
  wirePeople(root, v);
  root.querySelectorAll('[data-hair]').forEach((b) => b.addEventListener('click', () => { p.hair = b.dataset.hair; delete v.errs[`hair:${v.at}`]; again(root, `[data-hair=${p.hair}]`); }));
  root.querySelector('#bk-link')?.addEventListener('input', (e) => { p.link = e.target.value; });
  root.querySelectorAll('[data-photo]').forEach((x) => x.addEventListener('change', () => pickPhoto(x, 360, (src) => {
    const k = x.dataset.photo;
    if (k === 'inspo') p.inspo.push(src); else if (k === 'bring') p.bring = src; else p.pics[k] = src;
    redraw();
  })));
  root.querySelectorAll('[data-drop]').forEach((b) => b.addEventListener('click', () => {
    const k = b.dataset.drop, was = JSON.stringify([p.pics, p.bring, p.inspo]);
    if (k.startsWith('inspo-')) p.inspo.splice(+k.slice(6), 1); else if (k === 'bring') p.bring = ''; else delete p.pics[k];
    redraw();
    toast('Photo removed', { undo: () => { [p.pics, p.bring, p.inspo] = JSON.parse(was); redraw(); } });
  }));
  root.querySelectorAll('[data-form]').forEach((b) => b.addEventListener('click', () => formSheet(root, v, p, b.dataset.form)));
  root.querySelector('[data-act=next]').addEventListener('click', () => advance(root, v, missing2(v), 'book-when'));
}

export const bookHair = { title: 'Book: hair', render, mount };
