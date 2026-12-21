// My page: what the public page says about her: hero photo, about and policies, and a look at the page.
// Reached from More. Plan: §6.1, decision 59.
import { header, nav, icon, esc, photo, toast, SAMPLE } from '../ui.js';
import { state, save } from '../state.js';
import { go, redraw } from '../main.js';
import { pickPhoto } from '../pick-photo.js';

const PHOTOS = ['hero.jpg', 'hair-braids.jpg', 'hair-curls.jpg', 'hair-waves.jpg'];

function render() {
  const P = state.data.stylist.page, own = P.photo.startsWith('data:') ? [P.photo] : [];
  return `${header({ back: 'More', backTo: 'more' })}<main class="page">
    <h1>My page</h1>
    <button class="btn o block" data-act="view" data-fb="mypage.view">${icon('eye')}View my page</button>
    <section class="sec" data-fb="mypage.photo"><div class="sec-h">Hero photo ${SAMPLE}</div>
      <div class="pr-photos" role="group" aria-label="Hero photo">${[...own, ...PHOTOS].map((f, i) => `<button aria-pressed="${P.photo === f}" data-ph="${esc(f)}" aria-label="Photo ${i + 1}" data-fb="mypage.photo.${i}">${photo(f, '', 'ph-sq', 64)}</button>`).join('')}</div>
      <label class="btn o sm file-btn" data-fb="mypage.photo.add">${icon('download')}Add a photo<input id="mp-file" type="file" accept="image/*" class="vh"></label></section>
    <section class="sec" data-fb="mypage.about"><label class="sec-h" for="mp-about">About ${SAMPLE}</label>
      <textarea id="mp-about" class="input" maxlength="500" rows="4" data-fb="mypage.about.text">${esc(P.about)}</textarea></section>
    <section class="sec" data-fb="mypage.policies"><label class="sec-h" for="mp-policies">Policies ${SAMPLE}</label>
      <textarea id="mp-policies" class="input" maxlength="1000" rows="6" data-fb="mypage.policies.text">${esc(P.policies)}</textarea></section>
  </main>${nav('more')}`;
}

function mount(root) {
  const P = state.data.stylist.page;
  const setPhoto = (src) => { const was = P.photo; P.photo = src; redraw(); toast('Photo saved', { undo: () => { P.photo = was; redraw(); } }); };
  root.querySelector('[data-act=view]').addEventListener('click', () => { state.pubFrom = 'my-page'; go('public'); });
  root.querySelectorAll('[data-ph]').forEach((b) => b.addEventListener('click', () => { if (P.photo !== b.dataset.ph) setPhoto(b.dataset.ph); }));
  root.querySelector('#mp-file').addEventListener('change', (e) => pickPhoto(e.target, 780, setPhoto));
  for (const k of ['about', 'policies']) {
    const x = root.querySelector(`#mp-${k}`);
    x.addEventListener('input', () => { P[k] = x.value; });
    // No redraw: it would swallow the tap that left the field.
    x.addEventListener('change', () => { save(); toast('Saved'); });
  }
}

export const myPage = { title: 'My page', render, mount };
