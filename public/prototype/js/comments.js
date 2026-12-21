// S37 Comment mode: the floating button, the "tap anything" strip, catching taps, the outline, the comment
// sheet with a picture, numbered dots on what has comments, and the thread with replies. Plan: §17.5, §18.5.
import { icon, esc, sheet, toast } from './ui.js';
import { state } from './state.js';
import { go } from './main.js';
import { pickPhoto } from './pick-photo.js';
import { ONLINE, canSend, comments, load, sendComment, sendReply, pictureUrl, author, setAuthor, newId, why } from './feedback.js';

const STATUS = { open: ['Open', 'comment'], planned: ['Planned', 'clock'], fixed: ['Fixed', 'checkCircle'], wont: ['Won’t change', 'x'], question: ['Question for you', 'info'] };
export const statusPill = (c) => { const [w, ic] = STATUS[c.status] || STATUS.open; return `<span class="pill ${c.status === 'fixed' ? 'ok' : c.status === 'question' ? 'warn' : ''}">${icon(ic)}${w}${c.fixedIn ? ` in ${esc(c.fixedIn)}` : ''}</span>`; };
const screenName = () => document.body.dataset.screen || '';
let on = false, btn, strip, layer, frame = 0;

// A comment sheet sits above everything and isn't itself something to comment on.
function ownSheet(title, body, opts) {
  const s = sheet(title, body, opts);
  s.el.parentElement.classList.add('cm-ui');
  return s;
}

export function setMode(v) {
  on = v;
  document.body.classList.toggle('cm-on', on);
  btn.setAttribute('aria-pressed', on);
  strip.hidden = !on;
  layer.hidden = !on;
  if (on) { load().catch(() => {}); drawDots(); }
}

export function startComments() {
  btn = document.createElement('button');
  btn.className = 'cm-btn cm-ui';
  btn.dataset.fb = 'comment.toggle';
  btn.setAttribute('aria-label', 'Comment mode');
  btn.setAttribute('aria-pressed', 'false');
  btn.innerHTML = icon('comment');
  btn.addEventListener('click', () => setMode(!on));
  strip = document.createElement('div');
  strip.className = 'cm-strip cm-ui';
  strip.dataset.fb = 'comment.strip';
  strip.hidden = true;
  strip.innerHTML = `<b role="status">Comment mode: tap anything</b><span><button data-cm="list" data-fb="comment.list">My comments</button><button data-cm="done" data-fb="comment.done">Done</button></span>`;
  strip.querySelector('[data-cm=list]').addEventListener('click', () => { setMode(false); go('my-comments'); });
  strip.querySelector('[data-cm=done]').addEventListener('click', () => setMode(false));
  layer = document.createElement('div');
  layer.className = 'cm-dots cm-ui';
  layer.hidden = true;
  document.body.append(strip, layer, btn);
  // Taps don't do anything else while it's on: caught before the screen's own buttons see them.
  for (const ev of ['pointerdown', 'mousedown', 'touchstart', 'pointerup', 'mouseup', 'click', 'change', 'submit']) {
    window.addEventListener(ev, (e) => {
      if (!on || !(e.target instanceof Element) || e.target.closest('.cm-ui')) return;
      e.stopPropagation();
      if (ev !== 'touchstart') e.preventDefault();
      if (ev === 'click') commentOn(e);
    }, { capture: true, passive: ev === 'touchstart' });
  }
  const later = () => { if (on && !frame) frame = requestAnimationFrame(() => { frame = 0; drawDots(); }); };
  addEventListener('scroll', later, { passive: true, capture: true });
  addEventListener('resize', later);
  document.addEventListener('proto:drawn', () => { btn.classList.toggle('low', !document.querySelector('#app .nav, #app .book-bar')); later(); });
  document.addEventListener('proto:comments', later);
}

const pathOf = (el) => {
  const out = [];
  for (let e = el; e && e.id !== 'app' && e !== document.body && out.length < 6; e = e.parentElement) {
    const same = [...(e.parentElement?.children || [])].filter((x) => x.tagName === e.tagName);
    out.unshift(e.tagName.toLowerCase() + (same.length > 1 ? `:nth-of-type(${same.indexOf(e) + 1})` : ''));
  }
  return out.join('>');
};
const pct = (v, from, size) => (size ? Math.round(((v - from) / size) * 1000) / 10 : 50);
// Only plain, short values say which record the screen was on; never a half-filled form.
const smallParams = () => JSON.stringify(Object.fromEntries(Object.entries(state.params || {}).filter(([, v]) => ['string', 'number', 'boolean'].includes(typeof v) && String(v).length <= 40).slice(0, 5)));

function commentOn(e) {
  const el = e.target.closest('[data-fb]'), hit = el || e.target;
  if (!el && !e.target.closest('#app, .sheet')) return;
  const r = hit.getBoundingClientRect();
  const label = (hit.getAttribute('aria-label') || hit.innerText || hit.value || '').replace(/\s+/g, ' ').trim().slice(0, 80);
  openSheet({ el: hit, target: el?.dataset.fb || '', label, path: pathOf(e.target), x: pct(e.clientX, r.left, r.width), y: pct(e.clientY, r.top, r.height) });
}

function openSheet(at) {
  const c = { id: newId(), whole: false, photo: '' };
  document.querySelector('.cm-target')?.classList.remove('cm-target');
  at.el.classList.add('cm-target');
  const { el, close } = ownSheet('Comment', `<p class="cm-what" id="cm-what">${esc(at.label || 'This part')}</p>
    ${author() ? '' : `<label class="field"><span>Your name</span><input id="cm-name" autocomplete="given-name" maxlength="40" data-fb="comment.name"></label>`}
    <label class="field"><span>Comment</span><textarea id="cm-text" maxlength="2000" data-fb="comment.text"></textarea></label>
    <div id="cm-pic"></div>
    <label class="check"><input type="checkbox" id="cm-whole" data-fb="comment.whole">Comment on this whole screen</label>
    <p class="bad-t" id="cm-err" role="alert"></p>
    <button class="btn p block" data-cm="send" data-fb="comment.send">${icon('send')}Send</button>`, { fb: 'comment.sheet', onClose: () => at.el.classList.remove('cm-target') });
  const $ = (id) => el.querySelector(`#${id}`);
  const pic = () => {
    $('cm-pic').innerHTML = c.photo ? `<div class="cm-pic"><img src="${esc(c.photo)}" alt="Your picture"><button class="btn danger sm" data-cm="drop" data-fb="comment.photo.remove">${icon('x')}Remove</button></div>`
      : `<label class="btn o sm file-btn" data-fb="comment.photo">${icon('camera')}Add a picture<input type="file" accept="image/*" class="vh"></label>`;
    $('cm-pic').querySelector('input')?.addEventListener('change', (e) => pickPhoto(e.target, 1200, (src) => { c.photo = src; pic(); }));
    $('cm-pic').querySelector('[data-cm=drop]')?.addEventListener('click', () => { c.photo = ''; pic(); });
  };
  pic();
  (author() ? $('cm-text') : $('cm-name')).focus();
  $('cm-whole').addEventListener('change', (e) => { c.whole = e.target.checked; at.el.classList.toggle('cm-target', !c.whole); $('cm-what').textContent = c.whole ? document.title.split(' · ')[0] : at.label || 'This part'; });
  el.querySelector('[data-cm=send]').addEventListener('click', async (e) => {
    const text = $('cm-text').value.trim(), name = $('cm-name')?.value.trim();
    const say = (m, f) => { $('cm-err').textContent = m; f?.focus(); };
    if (!ONLINE) { say('Review copy: use the artifact’s comments.'); return; }
    if (!canSend) { say('Open the link Jen sent you, then comment.'); return; }
    if ($('cm-name') && !name) { say('Enter your name.', $('cm-name')); return; }
    if (!text && !c.photo) { say('Type a comment or add a picture.', $('cm-text')); return; }
    if (name) setAuthor(name);
    say('');
    e.currentTarget.disabled = true;
    try {
      await sendComment({ id: c.id, screen: screenName(), params: smallParams(), hat: state.hat, text, photo: c.photo || undefined,
        ...(c.whole ? {} : { target: at.target, label: at.label, path: at.path, x: at.x, y: at.y }) });
      close();
      toast('Comment sent');
    } catch (err) { say(why(err)); el.querySelector('[data-cm=send]').disabled = false; }
  });
}

// Where a comment's dot goes now, or null when its part isn't on screen.
function placeOf(c) {
  const el = c.target && document.querySelector(`[data-fb="${CSS.escape(c.target)}"]`);
  if (!el) return null;
  const r = el.getBoundingClientRect();
  return r.width ? { x: r.left + (r.width * (c.x ?? 50)) / 100, y: r.top + (r.height * (c.y ?? 50)) / 100 } : null;
}
function drawDots() {
  const here = comments().filter((c) => c.screen === screenName());
  layer.innerHTML = here.map((c, i) => {
    const p = placeOf(c);
    if (!p) return '';
    const x = Math.min(innerWidth - 22, Math.max(22, p.x));
    return `<button class="cm-dot ${c.status === 'fixed' ? 'done' : ''}" style="left:${x.toFixed(1)}px;top:${p.y.toFixed(1)}px" data-dot="${esc(c.id)}" data-fb="comment.dot" aria-label="Comment ${i + 1}: ${esc((STATUS[c.status] || STATUS.open)[0])}">${i + 1}</button>`;
  }).join('');
  layer.querySelectorAll('[data-dot]').forEach((b) => b.addEventListener('click', () => thread(b.dataset.dot)));
}

export function thread(id) {
  const c = comments().find((x) => x.id === id);
  if (!c) return;
  const say = (who, text) => `<div class="cm-say ${who === 'HairLove' ? 'us' : ''}"><b>${esc(who || 'Comment')}</b><p>${esc(text)}</p></div>`;
  const rid = newId();
  const { el, close } = ownSheet('Comment', `<div>${statusPill(c)}</div>${c.label ? `<p class="cm-what">${esc(c.label)}</p>` : ''}
    ${say(c.author, c.text)}<div id="th-pic"></div>${c.replies.map((r) => say(r.author, r.text)).join('')}
    <label class="field"><span>Reply</span><textarea id="th-text" maxlength="2000" data-fb="thread.text"></textarea></label><p class="bad-t" id="th-err" role="alert"></p>
    <button class="btn p block" data-cm="reply" data-fb="thread.send">${icon('send')}Send</button>`, { fb: 'thread' });
  if (c.photo) pictureUrl(id).then((u) => { el.querySelector('#th-pic').innerHTML = `<img class="cm-big" src="${u}" alt="Picture sent with this comment">`; }).catch(() => {});
  el.querySelector('[data-cm=reply]').addEventListener('click', async (e) => {
    const t = el.querySelector('#th-text'), err = el.querySelector('#th-err'), b = e.currentTarget;
    if (!t.value.trim()) { err.textContent = 'Type a reply.'; t.focus(); return; }
    b.disabled = true;
    try { await sendReply(id, t.value.trim(), rid); close(); toast('Reply sent'); } catch (x) { err.textContent = why(x); b.disabled = false; }
  });
}
