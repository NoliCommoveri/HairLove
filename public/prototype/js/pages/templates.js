// S15 Message templates: the list of kinds; one open with its text, placeholder chips (her payment methods
// included, with a door to Payment methods), and a live sample filled in from sample data.
// The {location} placeholder follows the address release rule. Reached from More and To send (decision 46).
// Plan: §18.3 S15, §9.2, §26.3, §7.2.
import { header, nav, icon, esc, toast, SAMPLE } from '../ui.js';
import { state } from '../state.js';
import { redraw } from '../main.js';
import { client, appt, fill, TEMPLATE_KINDS, PLACEHOLDERS } from '../model.js';

const SAMPLE_APPT = 'a3'; // A child's appointment, so {for_name} differs from the person who gets it.

function sampleText(kind, text) {
  const a = appt(SAMPLE_APPT);
  const about = client(a.client);
  const to = about.minor ? client(about.primary) || about : about;
  return fill(text, { to, about, a, kind });
}

function render(p) {
  const D = state.data;
  const back = p.from === 'to-send' ? ['To send', 'to-send'] : ['More', 'more'];
  const open = p.kind;
  return `${header({ back: back[0], backTo: back[1], backParams: { from: 'more' } })}<main class="page">
    <h1>Message templates</h1>
    <section class="panel" data-fb="templates.list"><div class="list">${TEMPLATE_KINDS.map(([k, w]) => {
      const isOpen = k === open;
      return `<button class="list-row" aria-expanded="${isOpen}" data-kind="${k}" data-fb="templates.kind.${k}">${icon('late')}<span>${esc(w)}</span>${icon(isOpen ? 'down' : 'next', 'chev')}</button>
      ${isOpen ? `<div class="tpl-open" data-fb="templates.open">
        <label class="field"><span class="vh">${esc(w)}</span><textarea id="tpl-text" class="input tpl-text" data-fb="templates.text">${esc(D.templates[k])}</textarea></label>
        <div class="chips" role="group" aria-label="Placeholders" data-fb="templates.chips">${PLACEHOLDERS.map((x) => `<button class="chip ph-chip" data-ins="${x}" data-fb="templates.chip.${x}">{${x}}</button>`).join('')}</div>
        <button class="link-btn" data-go="pay-methods" data-params='{"from":"templates"}' data-fb="templates.pay-methods">${icon('wallet')} Payment methods</button>
        <div class="card tpl-sample" data-fb="templates.sample"><span class="small muted">Sample ${SAMPLE}</span><p id="tpl-sample">${esc(sampleText(k, D.templates[k]))}</p></div>
      </div>` : ''}`;
    }).join('')}</div></section>
  </main>${nav('more')}`;
}

function mount(root, p) {
  const D = state.data;
  root.querySelectorAll('[data-kind]').forEach((b) => b.addEventListener('click', () => {
    p.kind = p.kind === b.dataset.kind ? '' : b.dataset.kind;
    redraw();
    root.querySelector(`[data-kind="${b.dataset.kind}"]`)?.focus({ preventScroll: true });
  }));
  const ta = root.querySelector('#tpl-text');
  if (!ta) return;
  const k = p.kind;
  const update = () => { D.templates[k] = ta.value; root.querySelector('#tpl-sample').textContent = sampleText(k, ta.value); };
  ta.addEventListener('input', update);
  ta.addEventListener('change', () => toast('Template saved'));
  root.querySelectorAll('[data-ins]').forEach((b) => b.addEventListener('click', () => {
    const tag = `{${b.dataset.ins}}`;
    const s = ta.selectionStart ?? ta.value.length, e = ta.selectionEnd ?? s;
    ta.value = ta.value.slice(0, s) + tag + ta.value.slice(e);
    ta.focus({ preventScroll: true });
    ta.setSelectionRange(s + tag.length, s + tag.length);
    update();
  }));
}

export const templates = { title: 'Message templates', render, mount };
