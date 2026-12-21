// The Cancel sheet on the Appointment screen: who cancelled, the reason, and the cancellation policy
// applied (late-cancel window, deposit kept or refunded). Undo restores it. Plan: §18.3 S09, §8.3, §11.2.
import { sheet, toast, esc, icon, SAMPLE } from '../ui.js';
import { state } from '../state.js';
import { redraw } from '../main.js';
import { money, fromKey } from '../fmt.js';
import { depositRow } from '../model.js';

const LATE_WINDOW_H = 48; // Sample policy

function hoursUntil(a) {
  const start = fromKey(a.day);
  start.setMinutes(a.start);
  return Math.round((start - new Date()) / 36e5);
}

export function cancelSheet(a) {
  const dep = depositRow(a);
  const hrs = hoursUntil(a);
  const late = hrs < LATE_WINDOW_H;
  const v = { who: 'client', reason: '', deposit: late ? 'keep' : 'refund' };
  const startsIn = hrs < 0 ? 'Already started' : hrs < 1 ? 'Less than 1 hour' : `${hrs} hours`;

  const body = () => `
    <div class="seg" role="group" aria-label="Who cancelled" data-fb="cancel.who">
      <button aria-pressed="${v.who === 'client'}" data-who="client" data-fb="cancel.who.client">Client cancelled</button>
      <button aria-pressed="${v.who === 'stylist'}" data-who="stylist" data-fb="cancel.who.stylist">I cancelled</button></div>
    <label class="field"><span>Reason</span><input id="cancel-reason" value="${esc(v.reason)}" data-fb="cancel.reason"></label>
    <section class="panel" data-fb="cancel.policy"><h3 class="ph">${icon('scale')}<span class="grow">Cancellation Policy</span></h3>
      <div class="rows">
        <div><span>Late-cancel window: ${SAMPLE}</span><span class="amt">${LATE_WINDOW_H} hours</span></div>
        <div><span>Starts in:</span><span class="amt">${startsIn}</span></div>
        <div><span>Deposit recorded:</span><span class="amt">${dep ? money(dep.amount) : '—'}</span></div>
      </div>
      ${dep ? `<div class="pb"><div class="seg" role="group" aria-label="Deposit" data-fb="cancel.deposit">
        <button aria-pressed="${v.deposit === 'keep'}" data-dep="keep" data-fb="cancel.deposit.keep">Keep deposit</button>
        <button aria-pressed="${v.deposit === 'refund'}" data-dep="refund" data-fb="cancel.deposit.refund">Refund deposit</button></div>
        <p class="small muted">${late && v.who === 'client' ? 'Late cancellation: policy keeps the deposit' : 'Policy refunds the deposit'}</p></div>` : ''}
    </section>
    <div class="btn-row">
      <button class="btn o" data-close data-fb="cancel.keep-appointment">Keep appointment</button>
      <button class="btn danger" data-act="confirm" data-fb="cancel.confirm">Cancel appointment</button></div>`;

  const { el, close } = sheet('Cancel appointment', `<div class="cancel-body">${body()}</div>`, { fb: 'cancel' });
  const box = el.querySelector('.cancel-body');
  const wire = () => {
    box.querySelectorAll('[data-who]').forEach((b) => b.addEventListener('click', () => {
      v.who = b.dataset.who;
      v.deposit = v.who === 'client' && late ? 'keep' : 'refund';
      refresh();
    }));
    box.querySelectorAll('[data-dep]').forEach((b) => b.addEventListener('click', () => { v.deposit = b.dataset.dep; refresh(); }));
    box.querySelector('#cancel-reason').addEventListener('input', (e) => { v.reason = e.target.value; });
    box.querySelector('[data-act=confirm]').addEventListener('click', confirm);
  };
  const refresh = () => {
    const focus = document.activeElement?.dataset?.fb;
    box.innerHTML = body();
    wire();
    if (focus) box.querySelector(`[data-fb="${focus}"]`)?.focus();
  };
  const confirm = () => {
    const D = state.data;
    const before = { status: a.status, cancelReason: a.cancelReason };
    const added = [];
    if (dep) {
      const row = { id: `t${Date.now()}`, appt: a.id, client: a.client, paidBy: dep.paidBy, amount: dep.amount, method: dep.method, day: D.today, status: 'recorded',
        type: v.deposit === 'keep' ? 'deposit_forfeit' : 'refund' };
      D.payments.push(row);
      added.push(row);
    }
    a.status = v.who === 'client' ? 'cancelled-client' : 'cancelled-stylist';
    a.cancelReason = v.reason;
    close();
    redraw();
    toast('Appointment cancelled', { undo: () => {
      Object.assign(a, before);
      D.payments = D.payments.filter((t) => !added.includes(t));
      redraw();
    } });
  };
  wire();
}
