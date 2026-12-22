// S18 Locations & hours: one card per location (1 to 3), each Public or Home, with address (private) and
// the area clients see, hours per day with a switch, setup and cleanup steppers, and the address release
// rule (Public / After confirmation / After deposit / Hours before, with the hours); recurring blocks;
// + Location while she has fewer than 3.
// Plan: §18.3 S18, §4 (Location, Block), §7.1, decision 17, docs/design/mockup-notes.md (S18).
import { header, nav, icon, esc, toggle, stepper, info, wireInfo, sheet, toast } from '../ui.js';
import { state } from '../state.js';
import { redraw } from '../main.js';
import { time, shortDate } from '../fmt.js';
import { client, service, notesNow, newlyAffected } from '../model.js';
import { affectedSheet } from './affected.js';

const DAYS = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
const ORDER = [1, 2, 3, 4, 5, 6, 0];
const RELEASE = [['public', 'Public'], ['on_confirm', 'After confirmation'], ['on_deposit', 'After deposit'], ['hours_before', 'Hours before']];
const HELP = {
  'loc.release-info': ['Address release', 'Until the rule allows, clients see only the area: on their page, in messages and in calendar files.'],
};

function timeSel(id, val, fb, label) {
  let o = '';
  for (let m = 6 * 60; m <= 22 * 60; m += 30) o += `<option value="${m}" ${m === val ? 'selected' : ''}>${time(m)}</option>`;
  return `<select id="${id}" class="tsel" aria-label="${esc(label)}" data-fb="${fb}">${o}</select>`;
}

// Picked days with runs of three or more joined: "Tue – Sat", "Mon, Wed – Fri".
function dayRuns(days) {
  const on = ORDER.filter((i) => days.includes(i));
  const runs = [];
  for (const i of on) {
    const last = runs[runs.length - 1];
    if (last && ORDER.indexOf(i) === ORDER.indexOf(last[last.length - 1]) + 1) last.push(i); else runs.push([i]);
  }
  return runs.map((r) => (r.length >= 3 ? `${DAYS[r[0]]} – ${DAYS[r[r.length - 1]]}` : r.map((i) => DAYS[i]).join(', '))).join(', ');
}

// Days with the same hours shown together: "Tue – Sat 9:00 AM – 7:00 PM".
function hoursSummary(L) {
  const runs = [];
  for (const i of ORDER) {
    const h = L.hours[i];
    const key = h ? `${time(h[0])} – ${time(h[1])}` : 'Closed';
    const last = runs[runs.length - 1];
    if (last && last.key === key && ORDER.indexOf(i) === ORDER.indexOf(last.to) + 1) last.to = i;
    else runs.push({ from: i, to: i, key });
  }
  return runs.map((r) => `<div class="hs-row"><span>${DAYS[r.from]}${r.to !== r.from ? ` – ${DAYS[r.to]}` : ''}</span><span>${r.key}</span></div>`).join('');
}
const RELEASE_WORD = (L) => (L.release === 'hours_before' ? `${L.releaseHours} hours before` : RELEASE.find(([k]) => k === L.release)[1]);

function summaryCard(L) {
  const f = `loc.${L.id}`;
  return `<section class="panel" data-fb="${f}"><h2 class="ph">${icon(L.kind === 'home' ? 'home' : 'store')}<span class="grow">${esc(L.name || 'New location')}</span>
      <button class="ph-btn" data-open="${L.id}" data-fb="${f}.edit">${icon('edit')}Edit</button></h2>
    <div class="pb loc-sum">
      <div class="kv2"><b>Type:</b><span>${L.kind === 'home' ? 'Home' : 'Public'}</span></div>
      <div class="kv2"><b>Address:</b><span>${L.kind === 'home' ? icon('lock') : ''}${esc(L.address || '—')}</span></div>
      <div class="kv2"><b>Area:</b><span>${esc(L.area || '—')}</span></div>
      <div class="kv2"><b>Hours:</b><span class="hs">${hoursSummary(L)}</span></div>
      <div class="kv2"><b>Setup:</b><span>${L.setup} min · Cleanup ${L.cleanup} min</span></div>
      <div class="kv2"><b>Address shows:</b><span>${esc(RELEASE_WORD(L))}</span></div>
    </div></section>`;
}

function locCard(L, D) {
  const f = `loc.${L.id}`;
  const days = ORDER.map((i) => {
    const h = L.hours[i];
    return `<div class="day-row" data-fb="${f}.day.${i}"><span>${DAYS[i]}</span>${toggle(`${L.id}-on-${i}`, !!h, `${f}.day.${i}.on`, `${DAYS[i]} open`)}
      ${h ? `${timeSel(`${L.id}-o-${i}`, h[0], `${f}.day.${i}.open`, `${DAYS[i]} opens`)}${timeSel(`${L.id}-c-${i}`, h[1], `${f}.day.${i}.close`, `${DAYS[i]} closes`)}` : '<span class="closed">Closed</span>'}</div>`;
  }).join('');
  return `<section class="panel" data-fb="${f}"><h2 class="ph">${icon(L.kind === 'home' ? 'home' : 'store')}<span class="grow loc-title">${esc(L.name || 'New location')}</span>
      ${D.locations.length > 1 ? `<button class="ph-btn" data-remove="${L.id}" aria-label="Delete location" data-fb="${f}.delete">${icon('trash')}</button>` : ''}<button class="ph-btn" data-done="${L.id}" data-fb="${f}.done">${icon('check')}Done</button></h2>
    <div class="pb loc-edit">
      <div class="loc-top"><label class="field"><span>Name <b class="req-mark">*</b></span><input id="${L.id}-name" value="${esc(L.name)}" autocomplete="off" data-fb="${f}.name"></label>
      <div class="seg" role="group" aria-label="Type" data-fb="${f}.kind"><button aria-pressed="${L.kind === 'public'}" data-kind="public" data-lid="${L.id}" data-fb="${f}.kind.public">${icon('store')}Public</button><button aria-pressed="${L.kind === 'home'}" data-kind="home" data-lid="${L.id}" data-fb="${f}.kind.home">${icon('home')}Home</button></div></div><p class="bad-t" id="${L.id}-name-err" role="alert"></p>
      <label class="field box ic">${icon(L.kind === 'home' ? 'lock' : 'pin', 'fi')}<span>Address</span><input id="${L.id}-addr" value="${esc(L.address)}" data-fb="${f}.address"></label>
      <label class="field box ic">${icon('eye', 'fi')}<span>Area clients see</span><input id="${L.id}-area" value="${esc(L.area)}" data-fb="${f}.area"></label>
      <div class="loc-cols">
        <div class="hours" data-fb="${f}.hours"><b>Hours</b>${days}</div>
        <div class="loc-side">
          <div class="grid2 steps"><div class="field"><span>${icon('clock')} Setup Minutes</span>${stepper(`${L.id}-setup`, L.setup, `${f}.setup`, 'Setup minutes')}</div>
          <div class="field"><span>${icon('sparkle')} Cleanup Minutes</span>${stepper(`${L.id}-cleanup`, L.cleanup, `${f}.cleanup`, 'Cleanup minutes')}</div></div>
          <hr>
          <p><b>${icon('eye')} Address Release Rule</b>${info('loc.release-info', 'address release')}</p>
          <div class="seg wrap4 rel" role="group" aria-label="${esc(L.name)} address release" data-fb="${f}.release">${RELEASE.map(([k, w]) => `<button aria-pressed="${L.release === k}" data-rel="${k}" data-lid="${L.id}" data-fb="${f}.release.${k}">${w}</button>`).join('')}</div>
          ${L.release === 'hours_before' ? `<div class="step-row"><span>Hours before</span>${stepper(`${L.id}-relh`, L.releaseHours, `${f}.release-hours`, 'Hours before')}</div>` : ''}
        </div></div>
    </div></section>`;
}

function render(p) {
  const D = state.data;
  const blocks = D.blocks.filter((b) => b.every);
  const dayText = (b) => (b.days.length === 7 ? 'Every day' : dayRuns(b.days));
  return `${header({ back: 'More', backTo: 'more' })}<main class="page">
    <div class="card title-card" data-fb="locations.title">${icon('pin', 'big')}<h1>Locations &amp; Hours</h1></div>
    ${D.locations.map((L) => (p.open === L.id ? locCard(L, D) : summaryCard(L))).join('')}
    ${D.locations.length < 3 ? `<button class="btn l block" data-act="add-loc" data-fb="locations.add">${icon('plus')}Location</button>` : ''}
    <section class="panel" data-fb="locations.blocks"><h2 class="ph">${icon('calendar')}<span class="grow">Recurring Blocks</span>
      <button class="ph-btn" data-act="add-block" data-fb="locations.blocks.add">${icon('plus')}Add</button></h2>
      ${blocks.map((b) => `<div class="blk-row" data-fb="locations.block.${b.id}"><span class="kv"><b>${esc(b.label)}</b><span class="small">${dayText(b)} • ${time(b.start)} – ${time(b.start + b.minutes)}</span></span>
        <span class="chip">${esc(b.loc ? D.locations.find((l) => l.id === b.loc)?.name || '' : 'All locations')}</span>
        <button class="del" data-editb="${b.id}" aria-label="Edit ${esc(b.label)}" data-fb="locations.block.${b.id}.edit">${icon('edit')}</button>
        <button class="del" data-delb="${b.id}" aria-label="Remove ${esc(b.label)}" data-fb="locations.block.${b.id}.delete">${icon('trash')}</button></div>`).join('') || '<p class="empty">No recurring blocks</p>'}
    </section>
  </main>${nav('more')}`;
}

function blockSheet(b) {
  const D = state.data;
  const isNew = !b;
  const v = b ? { ...b, days: [...b.days] } : { id: `b${Date.now()}`, label: '', start: 12 * 60, minutes: 60, every: true, days: [1, 2, 3, 4, 5], loc: '' };
  const { el, close } = sheet(isNew ? 'Add Recurring Block' : 'Edit Recurring Block', `
    <label class="field"><span>Name</span><input id="bk-label" value="${esc(v.label)}" placeholder="Lunch" data-fb="blocksheet.name"></label>
    <div class="day-chips" role="group" aria-label="Days" data-fb="blocksheet.days">${ORDER.map((i) => `<button class="choice sm" aria-pressed="${v.days.includes(i)}" data-d="${i}" data-fb="blocksheet.day.${i}">${DAYS[i]}</button>`).join('')}</div>
    <div class="grid2"><label class="field"><span>From</span>${timeSel('bk-from', v.start, 'blocksheet.from', 'From')}</label><label class="field"><span>To</span>${timeSel('bk-to', v.start + v.minutes, 'blocksheet.to', 'To')}</label></div>
    <label class="field"><span>Location</span><select id="bk-loc" data-fb="blocksheet.loc"><option value="">All locations</option>${D.locations.map((L) => `<option value="${L.id}" ${v.loc === L.id ? 'selected' : ''}>${esc(L.name)}</option>`).join('')}</select></label>
    <p class="bad-t" id="bk-err" role="alert"></p>
    <button class="btn p block" data-act="ok" data-fb="blocksheet.save">${icon('check')}Save</button>`, { fb: 'blocksheet' });
  el.querySelectorAll('[data-d]').forEach((x) => x.addEventListener('click', () => {
    const d = +x.dataset.d;
    v.days = v.days.includes(d) ? v.days.filter((y) => y !== d) : [...v.days, d];
    x.setAttribute('aria-pressed', v.days.includes(d));
  }));
  el.querySelector('[data-act=ok]').addEventListener('click', () => {
    const from = +el.querySelector('#bk-from').value, to = +el.querySelector('#bk-to').value;
    const label = el.querySelector('#bk-label').value.trim();
    const e = !label ? 'Enter a name, like Lunch.' : !v.days.length ? 'Pick at least one day.' : to <= from ? 'The end time must be after the start time.' : '';
    if (e) { el.querySelector('#bk-err').textContent = e; return; }
    Object.assign(v, { label, start: from, minutes: to - from, loc: el.querySelector('#bk-loc').value });
    const before = notesNow(), was = b ? { ...b, days: [...b.days] } : null;
    if (isNew) D.blocks.push(v); else Object.assign(b, v);
    close();
    redraw();
    const { appts, reqs } = newlyAffected(before);
    if (!appts.length && !reqs.length) { toast(isNew ? 'Block added' : 'Block saved'); return; }
    affectedSheet({ title: 'These are booked', appts, reqs, keepLabel: 'Save anyway', backLabel: 'Cancel',
      onKeep: () => toast(isNew ? 'Block added' : 'Block saved'),
      onBack: () => { if (isNew) D.blocks.splice(D.blocks.indexOf(v), 1); else Object.assign(b, was); redraw(); } });
  });
}

function mount(root, p) {
  const D = state.data;
  root.querySelectorAll('[data-open]').forEach((b) => b.addEventListener('click', () => { p.open = b.dataset.open; p.base = notesNow(); p.hoursWas = JSON.stringify(L(p.open).hours); redraw(); root.querySelector(`[data-done="${p.open}"]`)?.focus({ preventScroll: true }); }));
  const L = (id) => D.locations.find((l) => l.id === id);
  root.querySelectorAll('[data-done]').forEach((b) => b.addEventListener('click', () => {
    const id = p.open;
    if (!L(id).name) { root.querySelector(`#${id}-name-err`).textContent = 'Enter a name.'; root.querySelector(`#${id}-name`).focus({ preventScroll: true }); return; }
    const finish = () => { p.open = ''; redraw(); document.querySelector(`[data-open="${id}"]`)?.focus({ preventScroll: true }); };
    // Hours that no longer fit booked visits or waiting requests ask first (decision 57).
    const { appts, reqs } = p.base ? newlyAffected(p.base) : { appts: [], reqs: [] };
    if (!appts.length && !reqs.length) { finish(); return; }
    affectedSheet({ title: 'These are booked', appts, reqs, keepLabel: 'Save anyway', backLabel: 'Put hours back', onKeep: finish,
      onBack: () => { if (p.hoursWas) L(id).hours = JSON.parse(p.hoursWas); redraw(); } });
  }));
  wireInfo(root, HELP);
  for (const loc of D.locations.filter((l) => l.id === p.open)) {
    const nm = root.querySelector(`#${loc.id}-name`);
    nm.addEventListener('input', () => { loc.name = nm.value.trim(); root.querySelector(`[data-fb="loc.${loc.id}"] .loc-title`).textContent = loc.name || 'New location'; if (loc.name) root.querySelector(`#${loc.id}-name-err`).textContent = ''; });
    nm.addEventListener('change', () => { if (loc.name) toast('Name saved'); });
    root.querySelector(`#${loc.id}-addr`).addEventListener('change', (e) => { loc.address = e.target.value.trim(); toast('Address saved'); });
    root.querySelector(`#${loc.id}-area`).addEventListener('change', (e) => { loc.area = e.target.value.trim(); toast('Area saved'); });
    for (let i = 0; i < 7; i++) {
      root.querySelector(`#${loc.id}-on-${i}`).addEventListener('change', (e) => { loc.hours[i] = e.target.checked ? [9 * 60, 18 * 60] : null; redraw(); });
      root.querySelector(`#${loc.id}-o-${i}`)?.addEventListener('change', (e) => { loc.hours[i][0] = +e.target.value; });
      root.querySelector(`#${loc.id}-c-${i}`)?.addEventListener('change', (e) => { loc.hours[i][1] = +e.target.value; });
    }
  }
  root.querySelectorAll('[data-step]').forEach((b) => b.addEventListener('click', () => {
    const [id, what] = b.dataset.step.split('-');
    const loc = L(id), by = +b.dataset.by;
    if (what === 'relh') loc.releaseHours = Math.max(1, Math.min(168, loc.releaseHours + by * 12));
    else loc[what] = Math.max(0, Math.min(60, loc[what] + by * 5));
    redraw();
  }));
  // Switching Public / Home while visits are booked there lists them first (decision 58).
  root.querySelectorAll('[data-kind]').forEach((b) => b.addEventListener('click', () => {
    const loc = L(b.dataset.lid), to = b.dataset.kind;
    if (loc.kind === to) return;
    const appts = D.appointments.filter((a) => a.loc === loc.id && a.status === 'confirmed' && a.day >= D.today);
    const reqs = D.requests.filter((r) => r.loc === loc.id && r.status === 'requested');
    const sw = () => { loc.kind = to; redraw(); };
    if (!appts.length && !reqs.length) { sw(); return; }
    affectedSheet({ title: `Switch ${loc.name} to ${to === 'home' ? 'Home' : 'Public'}`, withNotes: false,
      lead: to === 'public' ? 'These clients will see the full address.' : 'These clients will see only the area until your release rule allows. Messages already sent keep the address.',
      appts, reqs, keepLabel: 'Switch', backLabel: 'Cancel', onKeep: sw, onBack: () => {} });
  }));
  root.querySelectorAll('[data-rel]').forEach((b) => b.addEventListener('click', () => { L(b.dataset.lid).release = b.dataset.rel; redraw(); }));
  root.querySelectorAll('[data-remove]').forEach((b) => b.addEventListener('click', () => deleteLocation(L(b.dataset.remove), p)));
  root.querySelector('[data-act=add-loc]')?.addEventListener('click', () => {
    const used = D.locations.map((l) => l.color);
    D.locations.push({ id: `L${Date.now() % 100000}`, name: '', kind: 'public', color: [1, 2, 3].find((c) => !used.includes(c)), setup: 15, cleanup: 15,
      hours: [null, [540, 1080], [540, 1080], [540, 1080], [540, 1080], [540, 1080], null], address: '', area: '', release: 'public', releaseHours: 48 });
    p.open = D.locations[D.locations.length - 1].id;
    redraw();
    root.querySelector(`#${p.open}-name`)?.focus();
    toast('Location added');
  });
  root.querySelector('[data-act=add-block]').addEventListener('click', () => blockSheet(null));
  root.querySelectorAll('[data-editb]').forEach((b) => b.addEventListener('click', () => blockSheet(D.blocks.find((x) => x.id === b.dataset.editb))));
  root.querySelectorAll('[data-delb]').forEach((b) => b.addEventListener('click', () => {
    const i = D.blocks.findIndex((x) => x.id === b.dataset.delb), was = D.blocks[i];
    D.blocks.splice(i, 1);
    redraw();
    toast(`${was.label} removed`, { undo: () => { D.blocks.splice(i, 0, was); redraw(); } });
  }));
}

// Delete: blocked while upcoming appointments or waiting requests are there (they're listed, each opens);
// otherwise the location leaves her list, freeing its slot, and stays only for past visits' names. Undo restores it,
// with its blocks and its place on services (decision 53).
function deleteLocation(Lc, p) {
  const D = state.data;
  const appts = D.appointments.filter((a) => a.loc === Lc.id && a.status === 'confirmed' && a.day >= D.today)
    .sort((a, b) => (a.day + String(a.start).padStart(4, '0') > b.day + String(b.start).padStart(4, '0') ? 1 : -1));
  const reqs = D.requests.filter((r) => r.loc === Lc.id && r.status === 'requested');
  if (appts.length || reqs.length) {
    const row = (go, params, fb, main, sub) => `<button class="list-row" data-go="${go}" data-params='${JSON.stringify(params)}' data-fb="${fb}">${icon(go === 'request' ? 'requests' : 'calendar')}<span class="kv"><b>${main}</b><span class="small">${sub}</span></span>${icon('next', 'chev')}</button>`;
    const { el, close } = sheet(`Delete ${Lc.name}`, `<p class="bad-t" role="alert">Move or cancel these first.</p>
      ${appts.length ? `<h3>Upcoming appointments</h3>${appts.map((a) => row('appointment', { id: a.id, from: 'locations' }, `locdel.appt.${a.id}`, `${shortDate(a.day)}, ${time(a.start)}`, `${esc(client(a.client)?.name || '')} · ${esc(service(a.service)?.name || '')}`)).join('')}` : ''}
      ${reqs.length ? `<h3>Requests waiting</h3>${reqs.map((r) => row('request', { id: r.id, from: 'locations' }, `locdel.req.${r.id}`, esc(client(r.from)?.name || ''), r.times.map(([d, t]) => `${shortDate(d)}, ${time(t)}`).join(' · '))).join('')}` : ''}`, { fb: 'locdel' });
    el.querySelectorAll('[data-go]').forEach((x) => x.addEventListener('click', close));
    return;
  }
  const before = JSON.stringify({ locations: D.locations, oldLocations: D.oldLocations || [], blocks: D.blocks, services: D.services });
  D.oldLocations = [...(D.oldLocations || []), Lc];
  D.locations = D.locations.filter((l) => l.id !== Lc.id);
  D.blocks = D.blocks.filter((x) => x.loc !== Lc.id);
  D.services.forEach((s) => { if (s.locs) s.locs = s.locs.filter((id) => id !== Lc.id); });
  p.open = '';
  redraw();
  toast(`${Lc.name} deleted`, { undo: () => { Object.assign(D, JSON.parse(before)); redraw(); } });
}

export const locations = { title: 'Locations & hours', render, mount };
