// The "these are booked" sheet (decisions 57, 58): lists the visits and requests a change touches, each
// opening; the change is kept or put back. Plan: docs/plan/decisions.md 57–58.
import { icon, esc, sheet } from '../ui.js';
import { shortDate, time } from '../fmt.js';
import { client, apptNotes, requestNotes } from '../model.js';

const row = (go, params, fb, main, sub, ic) => `<button class="list-row" data-go="${go}" data-params='${JSON.stringify(params)}' data-fb="${fb}">${icon(ic)}<span class="kv"><b>${main}</b><span class="small">${sub}</span></span>${icon('next', 'chev')}</button>`;

// lead: a short line under the title; keepLabel / backLabel: the two buttons. withNotes: show what no longer fits.
export function affectedSheet({ title, lead, appts, reqs, keepLabel, backLabel, onKeep, onBack, withNotes = true }) {
  let decided = false;
  const { el, close } = sheet(title, `${lead ? `<p class="bad-t" role="alert">${lead}</p>` : ''}
    ${appts.map((a) => row('appointment', { id: a.id, from: 'today' }, `affected.appt.${a.id}`, `${shortDate(a.day)}, ${time(a.start)} · ${esc(client(a.client)?.name || '')}`, withNotes ? esc(apptNotes(a)[0] || '') : '', 'calendar')).join('')}
    ${reqs.map((r) => row('request', { id: r.id, from: 'requests' }, `affected.req.${r.id}`, `Request: ${esc(client(r.from)?.name || '')}`, withNotes ? esc(requestNotes(r)[0] || '') : r.times.map(([d, t]) => `${shortDate(d)}, ${time(t)}`).join(' · '), 'requests')).join('')}
    <div class="btn-row"><button class="btn o" data-act="back" data-fb="affected.back">${esc(backLabel)}</button>
      <button class="btn p" data-act="keep" data-fb="affected.keep">${icon('check')}${esc(keepLabel)}</button></div>`,
  { fb: 'affected', onClose: () => { if (!decided) onBack(); } });
  // Kept visits carry what no longer fits, shown on the appointment until it fits again.
  el.querySelector('[data-act=keep]').addEventListener('click', () => { decided = true; if (withNotes) appts.forEach((a) => { a.fitNotes = apptNotes(a); }); close(); onKeep(); });
  el.querySelector('[data-act=back]').addEventListener('click', () => { decided = true; close(); onBack(); });
  el.querySelectorAll('[data-go]').forEach((x) => x.addEventListener('click', () => { decided = true; close(); onBack(); }));
}
