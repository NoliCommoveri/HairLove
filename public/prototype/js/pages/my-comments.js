// S37 My comments: every comment sent from this link with its status and replies. Plan: §17.5.
import { header, icon, esc } from '../ui.js';
import { go } from '../main.js';
import { ONLINE, canSend, comments, load } from '../feedback.js';
import { statusPill, thread, setMode } from '../comments.js';
import { PAGES } from './index.js';

const list = () => comments().slice().reverse();
const empty = () => (!ONLINE ? 'Review copy: use the artifact’s comments.' : canSend ? 'No comments yet' : 'Open the link Jen sent you to see comments.');
const rows = () => {
  const L = list();
  return L.length ? L.map((c) => `<article class="card cm-card" data-fb="comments.item"><div class="cm-top"><b>${esc(PAGES[c.screen]?.title || c.screen)}</b>${statusPill(c)}</div>
    ${c.label ? `<p class="cm-what">${esc(c.label)}</p>` : ''}<p class="cm-text">${esc(c.text || 'Picture')}</p>
    ${c.replies.length ? `<p class="small muted">${c.replies.length} ${c.replies.length === 1 ? 'reply' : 'replies'}</p>` : ''}
    <div class="btn-row"><button class="btn o sm" data-thread="${esc(c.id)}" data-fb="comments.open">${icon('comment')}Open</button>${PAGES[c.screen] ? `<button class="btn l sm" data-show="${esc(c.id)}" data-fb="comments.show">${icon('eye')}See the screen</button>` : ''}</div></article>`).join('')
    : `<p class="empty">${empty()}</p>`;
};
function wire(root) {
  root.querySelectorAll('[data-thread]').forEach((b) => b.addEventListener('click', () => thread(b.dataset.thread)));
  root.querySelectorAll('[data-show]').forEach((b) => b.addEventListener('click', () => {
    const c = comments().find((x) => x.id === b.dataset.show);
    let p = {};
    try { p = JSON.parse(c.params) || {}; } catch { /* no record to open */ }
    go(c.screen, p);
    setMode(true);
  }));
}
export const myComments = {
  title: 'My comments', noNav: true, noProto: true,
  render: () => `${header({ back: 'You are…', backTo: 'you-are' })}<main class="page no-nav"><h1>My comments</h1><div class="stack" id="cm-list">${rows()}</div></main>`,
  mount(root) {
    wire(root);
    const again = () => {
      const el = document.getElementById('cm-list');
      if (!el) { document.removeEventListener('proto:comments', again); return; }
      el.innerHTML = rows();
      wire(el);
    };
    document.addEventListener('proto:comments', again);
    load().catch(() => {});
  },
};
