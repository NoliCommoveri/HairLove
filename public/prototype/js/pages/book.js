// S28 Book 1, what: location first (decision 60), been before or not (62), who it's for (me, my child,
// several people), then for each person a service, its size and length, and add-ons, with the running
// time and price range below. Plan: §18.3 S28, §6.2, §3.9, §5.1.
import { icon, esc, photo, toast } from '../ui.js';
import { go, redraw } from '../main.js';
import { length, money } from '../fmt.js';
import { service, locationText } from '../model.js';
import { state } from '../state.js';
import { draft, bookLocs, publicServices, newPerson, personName, lengthsFor, missing1, AGES, ADULT } from '../booking.js';
import { serviceRow, consultTag } from './public.js';
import { frame, sec, err, pick, people, wirePeople, again, advance } from './book-parts.js';

const WHO = [['me', 'Me'], ['child', 'My child'], ['several', 'Several people']];

function otherRow(v, p, i) {
  const child = v.whoFor === 'child';
  return `<div class="bk-person" data-fb="book.who.${i}"><label class="field"><span>${child ? 'Child’s name' : 'Name'}</span><input id="bk-n-${p.id}" value="${esc(p.name)}" maxlength="60" autocomplete="off" data-name="${i}" data-fb="book.who.${i}.name">${err(v, `name:${i}`)}</label>
    <label class="field"><span>Age</span><select id="bk-a-${p.id}" data-age="${i}" data-fb="book.who.${i}.age"><option value="">Choose</option>${AGES.filter((a) => !child || a !== ADULT).map((a) => `<option ${a === p.age ? 'selected' : ''}>${a}</option>`).join('')}</select>${err(v, `age:${i}`)}</label>
    ${child ? '' : `<button class="btn danger sm icon-only" data-rm="${i}" aria-label="Remove ${esc(personName(v, p, i))}" data-fb="book.who.${i}.remove">${icon('trash')}</button>`}</div>`;
}

function serviceBody(v) {
  const i = v.at, p = v.people[i], s = service(p.service);
  const chips = people(v, (x, k) => !Object.keys(missing1(v)).some((e) => e.endsWith(`:${k}`)));
  if (!s) {
    const list = publicServices(v.loc);
    return `${chips}${err(v, `service:${i}`)}<div class="bk-list" data-fb="book.services">${[...new Set(list.map((x) => x.category))].map((c) => `<h3 class="pub-cat">${esc(c)}</h3>${list.filter((x) => x.category === c).map((x) => serviceRow(x, `data-svc="${esc(x.id)}"`, `book.service.${x.id}`, v.been)).join('')}`).join('')}</div>`;
  }
  const opts = (label, key, list) => (list.length ? `<div class="field" data-fb="book.${key}"><span>${label}</span><div class="addon-chips">${list.map(([n]) => pick(p[key] === n, `data-${key}="${esc(n)}"`, n, `book.${key}.${n}`)).join('')}</div>${err(v, `${key}:${i}`)}</div>` : '');
  return `${chips}<div class="bk-chosen" data-fb="book.chosen">${photo(s.photo, '', 'ph-sq', 56)}<span class="kv"><b>${esc(s.name)}</b><span>${length(s.minutes)} · From ${money(s.price)}</span>${consultTag(s, v.been)}</span>
      <button class="btn l sm" data-act="change" data-fb="book.service.change">Change</button></div>
    ${opts('Size', 'size', s.sizes)}${opts('Length', 'len', lengthsFor(s, p.size))}
    ${s.addons.length ? `<div class="field" data-fb="book.addons"><span>Add-ons</span><div class="addon-chips">${s.addons.map(([id, n, m, pr]) => pick(p.addons.includes(id), `data-addon="${esc(id)}"`, n, `book.addon.${id}`, ` <span class="small">+${length(m)} +${money(pr)}</span>`)).join('')}</div></div>` : ''}`;
}

function render() {
  const v = draft(), locs = bookLocs(), me = v.people.find((p) => p.who === 'me');
  const where = locs.length === 1 ? `<p>${icon(locs[0].kind === 'home' ? 'home' : 'store')} ${esc(locationText(locs[0]))}</p>`
    : `<div class="choices">${locs.map((l) => `<button class="choice bk-loc" aria-pressed="${v.loc === l.id}" data-loc="${esc(l.id)}" data-fb="book.loc.${esc(l.id)}">${icon(l.kind === 'home' ? 'home' : 'store')}<span class="kv"><b>${esc(l.name)}</b><span class="small">${esc(l.area)}</span></span></button>`).join('')}</div>`;
  const others = v.people.map((p, i) => (p.who === 'me' ? '' : otherRow(v, p, i))).join('');
  return frame(v, 1, `
    ${sec(1, 'Location', where + err(v, 'loc'), 'location')}
    ${sec(2, `Have you been to ${esc(state.data.stylist.name)} before?`, `<div class="seg" role="group" aria-label="Have you been before?">${[['yes', 'Yes'], ['no', 'No']].map(([k, w]) => `<button aria-pressed="${v.been === k}" data-been="${k}" data-fb="book.been.${k}">${w}</button>`).join('')}</div>${err(v, 'been')}`, 'been')}
    ${sec(3, 'Who is it for?', `<div class="seg bk-who" role="group" aria-label="Who is it for?">${WHO.map(([k, w]) => `<button aria-pressed="${v.whoFor === k}" data-who="${k}" data-fb="book.who-for.${k}">${w}</button>`).join('')}</div>${err(v, 'who')}
      ${v.whoFor === 'several' ? `<label class="check"><input type="checkbox" id="bk-me" ${me ? 'checked' : ''} data-fb="book.who.me">Me</label>` : ''}${others}
      ${v.whoFor === 'several' ? `<button class="btn l sm" data-act="add" data-fb="book.who.add">${icon('plus')}Add another person</button>` : ''}`, 'who')}
    ${v.loc && v.people.length ? sec(4, 'Service', serviceBody(v), 'service') : ''}`,
  `<button class="btn p" data-act="next" data-fb="book.next">Next${icon('next')}</button>`);
}

function mount(root) {
  const v = draft();
  if (v.sent) { go('book-when'); return; }
  const all = (sel, f) => root.querySelectorAll(sel).forEach((b) => b.addEventListener('click', () => f(b)));
  const clear = (k) => { delete v.errs[k]; };
  const P = () => v.people[v.at];
  wirePeople(root, v);
  all('[data-loc]', (b) => { v.loc = b.dataset.loc; clear('loc'); again(root, `[data-loc="${v.loc}"]`); });
  all('[data-been]', (b) => { v.been = b.dataset.been; v.people.forEach((p) => { delete p.isNew; }); clear('been'); again(root, `[data-been=${v.been}]`); });
  all('[data-who]', (b) => {
    const k = b.dataset.who;
    if (k !== v.whoFor) {
      // Each choice keeps what was filled in, so switching back and forth loses nothing.
      const had = v.people;
      if (v.whoFor) v.sets[v.whoFor] = had;
      v.people = v.sets[k] || (k === 'me' ? [had.find((p) => p.who === 'me') || newPerson('me')] : k === 'child' ? [newPerson()] : [had.find((p) => p.who === 'me') || newPerson('me'), had.find((p) => p.who !== 'me') || newPerson()]);
      Object.assign(v, { whoFor: k, at: 0, errs: {} });
    }
    again(root, `[data-who=${k}]`);
  });
  root.querySelector('#bk-me')?.addEventListener('change', (e) => {
    if (e.target.checked) v.people.unshift(v.sets.off || newPerson('me'));
    else v.sets.off = v.people.shift();
    Object.assign(v, { at: 0, errs: {} });
    if (!v.people.length) v.people.push(newPerson());
    again(root, '#bk-me');
  });
  root.querySelectorAll('[data-name]').forEach((x) => {
    x.addEventListener('input', () => { v.people[+x.dataset.name].name = x.value; });
    // The chips under Service show the name. Wait for the tap that left the field to land first.
    x.addEventListener('change', () => { clear(`name:${x.dataset.name}`); const i = x.dataset.name, c = root.querySelector(`[data-at="${i}"]`); if (c) c.lastChild.textContent = personName(v, v.people[+i], +i); });
  });
  root.querySelectorAll('[data-age]').forEach((x) => x.addEventListener('change', () => { v.people[+x.dataset.age].age = x.value; clear(`age:${x.dataset.age}`); redraw(); }));
  all('[data-act=add]', () => { v.people.push(newPerson()); again(root); root.querySelector(`[data-name="${v.people.length - 1}"]`)?.focus({ preventScroll: true }); });
  all('[data-rm]', (b) => {
    const i = +b.dataset.rm, [was] = v.people.splice(i, 1), list = v.people;
    if (!list.length) list.push(newPerson());
    Object.assign(v, { at: 0, errs: {} });
    redraw();
    toast(`${was.name.trim() || 'Person'} removed`, { undo: () => { list.splice(i, 0, was); redraw(); } });
  });
  all('[data-svc]', (b) => { Object.assign(P(), { service: b.dataset.svc, size: '', len: '', addons: [], hair: '' }); clear(`service:${v.at}`); again(root, '[data-act=change]'); });
  all('[data-act=change]', () => { Object.assign(P(), { service: '', size: '', len: '', addons: [], hair: '' }); again(root, '[data-svc]'); });
  for (const key of ['size', 'len']) all(`[data-${key}]`, (b) => { P()[key] = b.dataset[key]; clear(`${key}:${v.at}`); again(root, `[data-${key}="${CSS.escape(b.dataset[key])}"]`); });
  all('[data-addon]', (b) => { const p = P(), id = b.dataset.addon; p.addons = p.addons.includes(id) ? p.addons.filter((x) => x !== id) : [...p.addons, id]; again(root, `[data-addon="${id}"]`); });
  all('[data-act=next]', () => advance(root, v, missing1(v), 'book-hair'));
}

export const book = { title: 'Book: what', render, mount };
