// S12 Client profile and S13 Hair & forms, one profile with tabs (Summary / Hair & Forms / History / Family).
// Summary: stat tiles, family with the family balance, recent history. Hair & Forms: hair profile, chemical
// history, patch tests, allergies, dated form answers. Doors: Edit, New appointment, Fill in a form.
// Plan: §18.3 S12/S13, §8.2, §8.4, §3.9, docs/design/mockup-notes.md (S12, S13).
import { header, nav, icon, esc, face, panel, pill, tabs, sheet, toast, SAMPLE } from '../ui.js';
import { state } from '../state.js';
import { redraw } from '../main.js';
import { monDay, monDayYear, time, money, shortDate } from '../fmt.js';
import { archiveClient, restoreClient } from './client-archive.js';
import { client, service, visitsOf, nextOf, lastOf, spentBy, typicalReturn, clientBalance, family, familyBalance, familyOf,
  formsOf, FORMS, charges, STATUS_WORD } from '../model.js';

const TABS = [['summary', 'Summary'], ['hair', 'Hair & Forms'], ['history', 'History'], ['family', 'Family']];
const BACK = { clients: ['Clients', 'clients'], request: ['Request', 'request'], appointment: ['Appointment', 'appointment'], today: ['Today', 'today'] };

const who = (c) => (c.minor ? `Child • Age ${c.age}` : '');
const statusPill = (c) => pill(c.status === 'blocked' || c.status === 'closed' ? 'bad' : c.status === 'new' ? '' : 'ok', c.status === 'blocked' ? 'ban' : 'user', STATUS_WORD[c.status]);

function stat(ic, val, label, fb, extra = '') {
  return `<div class="stat" data-fb="client.stat.${fb}">${icon(ic)}<b>${val}</b><span>${label}</span>${extra}</div>`;
}

function historyRows(c, n) {
  const v = visitsOf(c);
  const rows = (n ? v.slice(0, n) : v).map((a) => `<button class="hist-row" data-go="appointment" data-params='{"id":"${a.id}","from":"today"}' data-fb="client.history.${a.id}">
    <span>${monDay(a.day)}</span><span>${esc(service(a.service).name)}</span><span class="amt">${money(charges(a))}</span>${icon('next', 'chev')}</button>`).join('');
  return rows || '<p class="empty">No visits yet</p>';
}

function familyRows(c) {
  const f = family(c);
  const people = [...f.guardians.map((g) => [g, `Guardian${c.primary === g.id ? ' • Primary' : ''}`]), ...f.children.map((k) => [k, who(k)])];
  if (!people.length) return '<p class="empty">No family linked</p>';
  return people.map(([p, line]) => `<div class="fam-row" data-fb="client.family.${p.id}">${face(p, 56)}
    <span class="kv"><b>${esc(p.name)}</b><span class="muted">${esc(line)}</span></span>
    <button class="btn l sm" data-go="client" data-params='{"id":"${p.id}","from":"clients","tab":"summary"}' data-fb="client.family.${p.id}.view">View Profile${icon('next')}</button></div>`).join('');
}

function summary(c) {
  const visits = visitsOf(c).length, tr = typicalReturn(c), bal = clientBalance(c);
  const fam = familyOf(c).length > 1;
  return `<div class="stats" data-fb="client.stats">
      ${stat('calendar', visits, 'Total Visits', 'visits')}
      ${stat('dollar', money(spentBy(c)), 'Total Spent', 'spent', SAMPLE)}
      ${stat('history', tr ? `${tr} weeks` : '—', 'Typical Return', 'return')}
      ${stat('scale', money(bal), 'Balance', 'balance', SAMPLE)}</div>
    ${fam ? panel('clients', 'Family', `<div class="pb tight">${familyRows(c)}<div class="fam-bal" data-fb="client.family-balance"><span>Family balance</span><span><b>${money(familyBalance(c))}</b> ${SAMPLE}</span></div></div>`, { fb: 'client.family' }) : ''}
    ${panel('history', 'History', `<div class="hist">${historyRows(c, 3)}</div>${visitsOf(c).length > 3 ? `<button class="btn l block see-more" data-tab="history" data-fb="client.see-more">See More${icon('down')}</button>` : ''}`, { fb: 'client.history' })}
    <div class="btn-row">
      <button class="btn o" data-go="new-appointment" data-params='{"client":"${c.id}","from":"today"}' data-fb="client.new-appt">${icon('calendarPlus')}New appointment</button>
      <button class="btn o" data-go="form" data-params='{"client":"${c.id}"}' data-fb="client.new-form">${icon('clipboard')}Fill in a form</button></div>
    ${c.archived ? `<button class="btn o block" data-act="restore" data-fb="client.restore">${icon('undo')}Restore</button>`
      : `<button class="btn o block" data-act="archive" data-fb="client.archive">${icon('box')}Archive</button>`}`;
}

function hairTab(c) {
  const h = c.hair || {};
  const s = c.safety || {};
  const kv = (k, v) => `<div class="kv2"><b>${k}:</b><span>${esc(v || '—')}</span></div>`;
  const hist = (s.history || []).map(([d, what, note]) => `<tr><td>${monDayYear(d)}</td><td>${esc(what)}</td><td>${esc(note || '')}</td></tr>`).join('');
  const patches = (s.patches || []).map(([d, what, res]) => `<tr><td>${monDayYear(d)}</td><td>${esc(what)}</td><td>${res === 'Clear' ? `<span class="ok-t">${icon('checkCircle')}Clear</span>` : `<span class="bad-t">${icon('alert')}${esc(res)}</span>`}</td></tr>`).join('');
  const forms = formsOf(c).map((f) => `<button class="form-row" data-go="form" data-params='{"client":"${c.id}","id":"${f.id}"}' data-fb="client.form.${f.id}">
    <span>${esc(FORMS[f.template].name)}</span><span>${monDayYear(f.day)}</span>${icon('next', 'chev')}</button>`).join('');
  const edit = (act, fb) => `<button class="ph-btn" data-act="${act}" data-fb="${fb}">${icon('edit')}Edit</button>`;
  return `${panel('hair', 'Hair Profile', `<div class="pb tight">${kv('Hair Type', h.type)}${kv('Density', h.density)}${kv('Length', h.length)}${kv('Hair Source', h.source)}</div>`, { fb: 'client.hair-profile', extra: edit('hair', 'client.hair-profile.edit') })}
    ${panel('flask', 'Chemical History', hist ? `<table class="tbl"><thead><tr><th>Date</th><th>Service</th><th>Notes</th></tr></thead><tbody>${hist}</tbody></table>` : '<p class="empty">None on record</p>', { fb: 'client.chem' })}
    ${panel('shield', 'Patch Tests', `${patches ? `<table class="tbl"><thead><tr><th>Date</th><th>Service</th><th>Result</th></tr></thead><tbody>${patches}</tbody></table>` : '<p class="empty">No patch test on record</p>'}`, { fb: 'client.patch', extra: `<button class="ph-btn" data-act="patch" data-fb="client.patch.add">${icon('plus')}Add</button>` })}
    ${panel('triangle', 'Allergies', `<div class="pb"><p>${esc(s.allergies || 'None known.')}</p></div>`, { fb: 'client.allergies', extra: edit('allergies', 'client.allergies.edit') })}
    ${panel('note', 'Form Answers', `<div class="forms">${forms || '<p class="empty">No forms yet</p>'}</div>`, { fb: 'client.forms', extra: `<button class="ph-btn" data-go="form" data-params='{"client":"${c.id}"}' data-fb="client.forms.add">${icon('plus')}Fill in</button>` })}`;
}

function historyTab(c) {
  const next = state.data.appointments.filter((a) => a.client === c.id && a.status === 'confirmed' && a.day >= state.data.today);
  const up = next.map((a) => `<button class="hist-row" data-go="appointment" data-params='{"id":"${a.id}","from":"today"}' data-fb="client.upcoming.${a.id}">
    <span>${monDay(a.day)}</span><span>${esc(service(a.service).name)} · ${time(a.start)}</span><span></span>${icon('next', 'chev')}</button>`).join('');
  return `${up ? panel('calendar', 'Upcoming', `<div class="hist">${up}</div>`, { fb: 'client.upcoming' }) : ''}
    ${panel('history', 'History', `<div class="hist">${historyRows(c)}</div>`, { fb: 'client.history-all' })}`;
}

function familyTab(c) {
  return `${panel('clients', 'Family', `<div class="pb tight">${familyRows(c)}${familyOf(c).length > 1 ? `<div class="fam-bal" data-fb="client.family-balance"><span>Family balance</span><span><b>${money(familyBalance(c))}</b> ${SAMPLE}</span></div>` : ''}</div>`, { fb: 'client.family' })}
    <button class="btn o block" data-go="client-edit" data-params='{"id":"${c.id}","from":"client"}' data-fb="client.family.edit">${icon('edit')}Edit family</button>`;
}

function render(p) {
  const c = client(p.id) || state.data.clients[0];
  p.id = c.id;
  const tab = p.tab || 'summary';
  const last = lastOf(c), next = nextOf(c);
  const [back, backTo] = BACK[p.from] || BACK.clients;
  const body = { summary, hair: hairTab, history: historyTab, family: familyTab }[tab](c);
  return `${header({ back, backTo, backParams: p.backParams || null })}<main class="page">
    <section class="card prof" data-fb="client.header">
      ${face(c, 104, 'ph-sq prof-ph')}
      <div class="prof-who"><h1>${esc(c.name)}</h1>
        ${c.minor ? `<p class="prof-line">${esc(who(c))}</p>` : statusPill(c)}${c.archived ? pill('', 'box', 'Archived') : ''}
        ${c.minor ? '' : `<p>Last visit: ${last ? monDay(last.day) : 'Never'}</p><p>Next: ${next ? `${monDay(next.day)}, ${time(next.start)}` : 'Not booked'}</p>`}</div>
      <button class="btn o sm prof-edit" data-go="client-edit" data-params='{"id":"${c.id}","from":"client"}' data-fb="client.edit">${icon('edit')}Edit</button>
      ${tabs(TABS, tab, 'client.tabs')}
    </section>
    ${body}
  </main>${nav('clients')}`;
}

function editSheet(title, fields, fb, onSave) {
  const { el, close } = sheet(title, `${fields.map(([id, label, val]) => `<label class="field"><span>${label}</span><input id="${id}" value="${esc(val || '')}" data-fb="${fb}.${id}"></label>`).join('')}
    <button class="btn p block" data-act="save" data-fb="${fb}.save">${icon('check')}Save</button>`, { fb });
  el.querySelector('input')?.focus();
  el.querySelector('[data-act=save]').addEventListener('click', () => {
    onSave(Object.fromEntries(fields.map(([id]) => [id, el.querySelector(`#${id}`).value.trim()])));
    close();
    redraw();
    toast('Saved');
  });
}

function mount(root, p) {
  const c = client(p.id);
  root.querySelectorAll('[data-tab]').forEach((b) => b.addEventListener('click', () => {
    p.tab = b.dataset.tab;
    redraw();
    root.querySelector(`[data-tab=${p.tab}][role=tab]`)?.focus({ preventScroll: true });
  }));
  root.querySelector('[data-act=archive]')?.addEventListener('click', () => archiveClient(c));
  root.querySelector('[data-act=restore]')?.addEventListener('click', () => restoreClient(c));
  root.querySelector('[data-act=hair]')?.addEventListener('click', () => {
    const h = c.hair || {};
    editSheet('Hair Profile', [['hp-type', 'Hair Type', h.type], ['hp-density', 'Density', h.density], ['hp-length', 'Length', h.length], ['hp-source', 'Hair Source', h.source]], 'hairsheet',
      (v) => { c.hair = { type: v['hp-type'], density: v['hp-density'], length: v['hp-length'], source: v['hp-source'] }; });
  });
  root.querySelector('[data-act=allergies]')?.addEventListener('click', () => {
    editSheet('Allergies', [['al-text', 'Allergies or sensitivities', c.safety?.allergies]], 'allergysheet', (v) => { (c.safety ||= {}).allergies = v['al-text']; });
  });
  root.querySelector('[data-act=patch]')?.addEventListener('click', () => {
    const { el, close } = sheet('Add a patch test', `<label class="field"><span>Date</span><input id="pt-day" type="date" value="${state.data.today}" data-fb="patchsheet.day"></label>
      <label class="field"><span>Service</span><input id="pt-what" value="Color" data-fb="patchsheet.service"></label>
      <div class="seg" role="group" aria-label="Result" data-fb="patchsheet.result"><button aria-pressed="true" data-res="Clear" data-fb="patchsheet.clear">Clear</button><button aria-pressed="false" data-res="Reaction" data-fb="patchsheet.reaction">Reaction</button></div>
      <button class="btn p block" data-act="save" data-fb="patchsheet.save">${icon('check')}Save</button>`, { fb: 'patchsheet' });
    let res = 'Clear';
    el.querySelectorAll('[data-res]').forEach((b) => b.addEventListener('click', () => { res = b.dataset.res; el.querySelectorAll('[data-res]').forEach((x) => x.setAttribute('aria-pressed', x === b)); }));
    el.querySelector('[data-act=save]').addEventListener('click', () => {
      const day = el.querySelector('#pt-day').value || state.data.today;
      const s = (c.safety ||= {});
      (s.patches ||= []).unshift([day, el.querySelector('#pt-what').value.trim() || 'Patch test', res]);
      s.patches.sort((a, b) => (a[0] < b[0] ? 1 : -1));
      s.patch = s.patches[0][0];
      close();
      redraw();
      toast(`Patch test added: ${shortDate(day)}`);
    });
  });
}

export const clientProfile = { title: 'Client profile', render, mount };
