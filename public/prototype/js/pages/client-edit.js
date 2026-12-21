// S42 Client editor: name, phone, email, contact by, marketing, pronouns, birthday, referred by, tags,
// status (incl. Blocked), minor, private notes; family: add a child or guardian, primary guardian,
// remove a guardianship (with Undo), split off at 18. Also used for + Client.
// Plan: §18.3 S42, §3.8, §3.9, §3.10, §4 (Client, Guardianship).
import { AGES } from '../booking.js';
import { header, nav, icon, esc, face, toggle, sheet, toast } from '../ui.js';
import { state } from '../state.js';
import { go, redraw } from '../main.js';
import { client, STATUS_WORD } from '../model.js';

const blankForm = () => ({ name: '', phone: '', email: '', contactBy: 'text', marketingOk: false, pronouns: '', birthday: '', referredBy: '', tags: '', status: 'new', minor: false, age: '', notes: '', errs: {} });

function formOf(c) {
  return { name: c.name, phone: c.phone, email: c.email, contactBy: c.contactBy, marketingOk: c.marketingOk, pronouns: c.pronouns, birthday: c.birthday,
    referredBy: c.referredBy, tags: (c.tags || []).join(', '), status: c.status, minor: !!c.minor, age: c.age || '', notes: c.notes, errs: {} };
}

const field = (id, label, val, fb, extra = '') => `<label class="field"><span>${label}</span><input id="${id}" value="${esc(val)}" data-fb="client-edit.${fb}" ${extra}></label>`;
const err = (v, k) => (v.errs[k] ? `<p class="bad-t" role="alert">${esc(v.errs[k])}</p>` : '');

function familySection(c) {
  if (!c) return '';
  if (c.minor) {
    const gs = (c.guardians || []).map(client).filter(Boolean);
    return `<section class="sec" data-fb="client-edit.family"><div class="sec-h">${icon('clients')}Guardians</div>
      ${gs.map((g) => `<div class="fam-row" data-fb="client-edit.guardian.${g.id}">${face(g, 44)}<span class="kv"><b>${esc(g.name)}</b>
        <label class="check small"><input type="radio" name="primary" value="${g.id}" ${c.primary === g.id ? 'checked' : ''} data-fb="client-edit.primary.${g.id}">Primary</label></span>
        <button class="btn danger sm" data-unlink="${g.id}" data-fb="client-edit.unlink.${g.id}">Remove</button></div>`).join('') || '<p class="empty">No guardian linked</p>'}
      <button class="btn l sm" data-act="add-guardian" data-fb="client-edit.add-guardian">${icon('plus')}Add a guardian</button>
      <button class="btn o sm" data-act="split" data-fb="client-edit.split">${icon('user')}Split off at 18</button></section>`;
  }
  const kids = (c.children || []).map(client).filter(Boolean);
  return `<section class="sec" data-fb="client-edit.family"><div class="sec-h">${icon('clients')}Children</div>
    ${kids.map((k) => `<div class="fam-row" data-fb="client-edit.child.${k.id}">${face(k, 44)}<span class="kv"><b>${esc(k.name)}</b><span class="muted small">Age ${esc(k.age)}${k.primary === c.id ? ' • Primary guardian' : ''}</span></span>
      <button class="btn danger sm" data-unlink="${k.id}" data-fb="client-edit.unlink.${k.id}">Remove</button></div>`).join('') || '<p class="empty">No children linked</p>'}
    <button class="btn l sm" data-act="add-child" data-fb="client-edit.add-child">${icon('plus')}Add a child</button></section>`;
}

function render(p) {
  const c = p.id ? client(p.id) : null;
  p.form ||= c ? formOf(c) : blankForm();
  const v = p.form;
  const back = c ? ['Client', 'client', { id: c.id, from: 'clients' }] : ['Clients', 'clients', null];
  const others = state.data.clients.filter((x) => x.id !== c?.id && !x.minor);
  return `${header({ back: back[0], backTo: back[1], backParams: back[2] })}<main class="page form">
    <div class="card title-card" data-fb="client-edit.title"><h1>${c ? 'Edit Client' : 'New Client'}</h1></div>
    <section class="sec" data-fb="client-edit.contact"><div class="sec-h">${icon('user')}Contact</div>
      ${field('ce-name', 'Name <b class="req-mark">*</b>', v.name, 'name', 'autocomplete="off"')}${err(v, 'name')}
      <div class="grid2">${field('ce-phone', `Phone${v.minor ? '' : ' <b class="req-mark">*</b>'}`, v.phone, 'phone', 'type="tel" inputmode="tel"')}${field('ce-pronouns', 'Pronouns', v.pronouns, 'pronouns')}</div>${err(v, 'phone')}
      ${field('ce-email', 'Email', v.email, 'email', 'type="email" inputmode="email"')}${err(v, 'email')}
      <div class="field"><span>Contact by</span><div class="seg" role="group" aria-label="Contact by" data-fb="client-edit.contact-by">
        <button aria-pressed="${v.contactBy === 'text'}" data-cb="text" data-fb="client-edit.contact-by.text">${icon('late')}Text</button>
        <button aria-pressed="${v.contactBy === 'email'}" data-cb="email" data-fb="client-edit.contact-by.email">${icon('mail')}Email</button></div></div>
      <label class="sw-row" data-fb="client-edit.marketing"><span>Marketing messages</span>${toggle('ce-marketing', v.marketingOk, 'client-edit.marketing.switch')}</label>
    </section>
    <section class="sec" data-fb="client-edit.about"><div class="sec-h">${icon('note')}About</div>
      <div class="grid2">${field('ce-birthday', 'Birthday', v.birthday, 'birthday', 'type="date"')}
        <label class="field"><span>Referred by</span><select id="ce-ref" data-fb="client-edit.referred-by"><option value="">None</option>${others.map((x) => `<option value="${x.id}" ${x.id === v.referredBy ? 'selected' : ''}>${esc(x.name)}</option>`).join('')}</select></label></div>
      ${field('ce-tags', 'Tags', v.tags, 'tags', 'placeholder="Braids, Silk press"')}
      <div class="field"><span>Status</span><div class="seg wrap4" role="group" aria-label="Status" data-fb="client-edit.status">${Object.entries(STATUS_WORD).map(([k, w]) => `<button aria-pressed="${v.status === k}" data-st="${k}" data-fb="client-edit.status.${k}">${k === 'blocked' ? icon('ban') : ''}${w}</button>`).join('')}</div></div>
      <div class="grid2 minor-row"><label class="sw-row" data-fb="client-edit.minor"><span>Minor</span>${toggle('ce-minor', v.minor, 'client-edit.minor.switch')}</label>
        ${v.minor ? field('ce-age', 'Age', v.age, 'age', 'type="number" inputmode="numeric" min="0" max="17"') : ''}</div>
      <label class="field"><span>Private notes</span><textarea id="ce-notes" data-fb="client-edit.notes">${esc(v.notes)}</textarea></label>
    </section>
    ${familySection(c)}
    <div class="btn-row">
      <button class="btn o" data-go="${back[1]}" ${back[2] ? `data-params='${JSON.stringify(back[2])}'` : ''} data-fb="client-edit.cancel">${icon('x')}Cancel</button>
      <button class="btn p" data-act="save" data-fb="client-edit.save">${icon('check')}Save</button></div>
  </main>${nav('clients')}`;
}

function keep(root, v) {
  const val = (id) => root.querySelector(`#${id}`)?.value;
  Object.assign(v, { name: val('ce-name'), phone: val('ce-phone'), email: val('ce-email'), pronouns: val('ce-pronouns'), birthday: val('ce-birthday'),
    referredBy: val('ce-ref'), tags: val('ce-tags'), notes: val('ce-notes') });
  if (root.querySelector('#ce-age')) v.age = val('ce-age');
}

function pickPerson(title, list, fb, onPick) {
  const { el, close } = sheet(title, `<div class="pick-list">${list.map((x) => `<button class="pick-row" data-pid="${x.id}" data-fb="${fb}.${x.id}">${face(x, 44)}<span>${esc(x.name)}</span>${icon('next')}</button>`).join('') || '<p class="empty">No one to add</p>'}</div>
    <label class="field"><span>Or a new person</span><input id="pp-name" placeholder="Name" data-fb="${fb}.new-name"></label>
    <button class="btn o block" data-act="new" data-fb="${fb}.new">${icon('plus')}Add new</button>`, { fb });
  el.querySelectorAll('[data-pid]').forEach((b) => b.addEventListener('click', () => { close(); onPick(client(b.dataset.pid)); }));
  el.querySelector('[data-act=new]').addEventListener('click', () => {
    const name = el.querySelector('#pp-name').value.trim();
    if (!name) { el.querySelector('#pp-name').focus(); toast('Type a name first.'); return; }
    close();
    onPick(null, name);
  });
}

function mount(root, p) {
  const v = p.form;
  const c = p.id ? client(p.id) : null;
  const D = state.data;
  root.querySelectorAll('[data-cb]').forEach((b) => b.addEventListener('click', () => { keep(root, v); v.contactBy = b.dataset.cb; redraw(); }));
  root.querySelectorAll('[data-st]').forEach((b) => b.addEventListener('click', () => { keep(root, v); v.status = b.dataset.st; redraw(); }));
  root.querySelector('#ce-marketing').addEventListener('change', (e) => { v.marketingOk = e.target.checked; });
  root.querySelector('#ce-minor').addEventListener('change', (e) => { keep(root, v); v.minor = e.target.checked; redraw(); });
  root.querySelectorAll('[name=primary]').forEach((r) => r.addEventListener('change', () => { c.primary = r.value; toast('Primary guardian changed'); }));

  root.querySelectorAll('[data-unlink]').forEach((b) => b.addEventListener('click', () => {
    keep(root, v);
    const other = client(b.dataset.unlink);
    const [kid, g] = c.minor ? [c, other] : [other, c];
    const before = { guardians: [...(kid.guardians || [])], primary: kid.primary, children: [...(g.children || [])] };
    kid.guardians = (kid.guardians || []).filter((x) => x !== g.id);
    g.children = (g.children || []).filter((x) => x !== kid.id);
    if (kid.primary === g.id) kid.primary = kid.guardians[0] || '';
    redraw();
    toast(`${g.name} is no longer ${kid.name}'s guardian`, { undo: () => { kid.guardians = before.guardians; kid.primary = before.primary; g.children = before.children; redraw(); } });
  }));

  const link = (kid, g) => {
    kid.guardians = [...new Set([...(kid.guardians || []), g.id])];
    kid.primary ||= g.id;
    g.children = [...new Set([...(g.children || []), kid.id])];
  };
  const newClient = (name, minor) => {
    const x = { id: `c${Date.now()}`, name, photo: '', phone: '', status: 'new', since: new Date().getFullYear(), email: '', contactBy: 'text', marketingOk: false,
      pronouns: '', birthday: '', referredBy: '', tags: [], notes: '', hair: null, minor, age: minor ? '' : undefined };
    D.clients.push(x);
    return x;
  };
  root.querySelector('[data-act=add-child]')?.addEventListener('click', () => {
    keep(root, v);
    pickPerson('Add a child', D.clients.filter((x) => !x.archived && !x.pending && x.minor && !(c.children || []).includes(x.id)), 'addchild', (kid, name) => {
      kid ||= newClient(name, true);
      link(kid, c);
      redraw();
      toast(`${kid.name} added`);
    });
  });
  root.querySelector('[data-act=add-guardian]')?.addEventListener('click', () => {
    keep(root, v);
    pickPerson('Add a guardian', D.clients.filter((x) => !x.archived && !x.pending && !x.minor && !(c.guardians || []).includes(x.id)), 'addguardian', (g, name) => {
      g ||= newClient(name, false);
      link(c, g);
      redraw();
      toast(`${g.name} added as a guardian`);
    });
  });
  root.querySelector('[data-act=split]')?.addEventListener('click', () => {
    keep(root, v);
    const { el, close } = sheet('Split off at 18', `<p><b>${esc(c.name)}</b></p>
      <label class="field"><span>Their own phone <b class="req-mark">*</b></span><input id="sp-phone" type="tel" inputmode="tel" data-fb="split.phone"></label>
      <p class="bad-t" id="sp-err" role="alert"></p>
      <button class="btn p block" data-act="go" data-fb="split.go">Split off</button>`, { fb: 'split' });
    el.querySelector('#sp-phone').focus();
    el.querySelector('[data-act=go]').addEventListener('click', () => {
      const phone = el.querySelector('#sp-phone').value.trim();
      if (phone.replace(/\D/g, '').length < 10) { el.querySelector('#sp-err').textContent = 'Enter a 10-digit phone number, like (555) 010-0123.'; return; }
      const before = JSON.stringify({ kid: c, gs: (c.guardians || []).map((id) => [id, [...(client(id).children || [])]]) });
      (c.guardians || []).forEach((id) => { const g = client(id); g.children = (g.children || []).filter((x) => x !== c.id); });
      Object.assign(c, { minor: false, guardians: [], primary: '', phone, age: undefined });
      p.form = formOf(c);
      close();
      redraw();
      toast(`${c.name} now has their own record`, { undo: () => {
        const b = JSON.parse(before);
        Object.assign(c, b.kid);
        b.gs.forEach(([id, kids]) => { client(id).children = kids; });
        p.form = formOf(c);
        redraw();
      } });
    });
  });

  root.querySelector('[data-act=save]').addEventListener('click', () => {
    keep(root, v);
    v.errs = {};
    if (!v.name.trim()) v.errs.name = 'Enter a name.';
    if (!v.minor && v.phone.replace(/\D/g, '').length < 10) v.errs.phone = 'Enter a 10-digit phone number, like (555) 010-0123.';
    if (v.email.trim() && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v.email.trim())) v.errs.email = 'Enter an email like name@example.com, or leave it blank.';
    if (v.contactBy === 'email' && !v.email.trim()) v.errs.email = 'Add an email, or contact by text.';
    if (Object.keys(v.errs).length) { redraw(); document.getElementById({ name: 'ce-name', phone: 'ce-phone', email: 'ce-email' }[Object.keys(v.errs)[0]])?.focus(); toast(Object.values(v.errs)[0]); return; }
    const fields = { name: v.name.trim(), phone: v.phone.trim(), email: v.email.trim(), contactBy: v.contactBy, marketingOk: v.marketingOk, pronouns: v.pronouns.trim(),
      birthday: v.birthday, referredBy: v.referredBy, tags: v.tags.split(',').map((t) => t.trim()).filter(Boolean), status: v.status, minor: v.minor,
      age: v.minor ? +v.age || (AGES.includes(c?.age) ? c.age : '') : undefined, notes: v.notes };
    let id = p.id;
    if (c) Object.assign(c, fields);
    else {
      const x = newClient(fields.name, fields.minor);
      Object.assign(x, fields);
      id = x.id;
    }
    toast(c ? 'Client saved' : 'Client added');
    go('client', { id, from: 'clients' });
  });
}

export const clientEdit = { title: 'Client editor', render, mount };
