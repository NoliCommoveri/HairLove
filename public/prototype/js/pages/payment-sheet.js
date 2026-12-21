// S44 Record a payment (sheet): a deposit or payment outside checkout (method, amount, who paid), a refund,
// a write-off, and void-and-re-enter for a row already recorded. Every row reads "Recorded", never verified.
// Plan: §11.1, §11.2, §18.3 S44.
import { sheet, toast, esc, icon, SIM } from '../ui.js';
import { state } from '../state.js';
import { redraw } from '../main.js';
import { money, monDay } from '../fmt.js';
import { appt, client, guardianOf, paymentsFor, balance } from '../model.js';

export const METHODS = ['Cash', 'Cash App', 'Zelle', 'Venmo', 'Apple Cash', 'Card', 'Gift card'];
const TYPES = [['deposit', 'Deposit'], ['payment', 'Payment'], ['refund', 'Refund'], ['write_off', 'Write-off']];
export const TYPE_WORD = { deposit: 'Deposit', payment: 'Payment', refund: 'Refund', write_off: 'Write-off', deposit_forfeit: 'Deposit kept', tip: 'Tip' };

export function payerOptions(c) {
  const g = guardianOf(c);
  return [c, g].filter(Boolean);
}

function rowLine(t) {
  const by = client(t.paidBy);
  const voided = t.status === 'voided';
  return `<div class="pay-row ${voided ? 'is-void' : ''}" data-fb="pay.row.${t.id}">
    <div class="kv"><b>${TYPE_WORD[t.type]} · ${money(t.amount)}${t.type === 'write_off' ? '' : ` ${esc(t.method)}`}</b>
      <span class="small muted">${voided ? 'Voided' : 'Recorded by you'} · ${monDay(t.day)}${by ? ` · ${esc(by.name)}` : ''}</span></div>
    ${voided ? '' : `<button class="btn o sm" data-void="${t.id}" data-fb="pay.void.${t.id}">Void and re-enter</button>`}</div>`;
}

// opts: { apptId } for an appointment; or { clientId, type, onSave } where the caller keeps the row.
export function paymentSheet(opts) {
  const a = opts.apptId ? appt(opts.apptId) : null;
  const c = client(a ? a.client : opts.clientId);
  const payers = payerOptions(c);
  const v = { type: opts.type || (a && balance(a) > 0 ? 'payment' : 'deposit'), method: 'Cash App', amount: a && balance(a) > 0 ? String(balance(a)) : '', paidBy: payers[payers.length - 1].id, err: '' };

  const body = () => {
    const rows = a ? state.data.payments.filter((t) => t.appt === a.id) : [];
    return `
    <div class="seg wrap4" role="group" aria-label="Kind" data-fb="pay.type">${TYPES.map(([k, w]) => `<button aria-pressed="${v.type === k}" data-type="${k}" data-fb="pay.type.${k}">${w}</button>`).join('')}</div>
    <div class="grid2">
      <label class="field"><span>Amount</span><input id="pay-amount" inputmode="decimal" value="${esc(v.amount)}" data-fb="pay.amount"></label>
      ${v.type === 'write_off' ? '' : `<label class="field"><span>Method</span><select id="pay-method" data-fb="pay.method">${METHODS.map((m) => `<option ${m === v.method ? 'selected' : ''}>${m}</option>`).join('')}</select></label>`}
    </div>
    ${v.type === 'write_off' ? '' : `<label class="field"><span>${v.type === 'refund' ? 'Refunded to' : 'Who paid'}</span><select id="pay-by" data-fb="pay.who">${payers.map((p) => `<option value="${p.id}" ${p.id === v.paidBy ? 'selected' : ''}>${esc(p.name)}${p.id === c.id ? '' : ' (guardian)'}</option>`).join('')}</select></label>`}
    ${v.err ? `<p class="bad-t" role="alert">${esc(v.err)}</p>` : ''}
    <button class="btn p block" data-act="save" data-fb="pay.save">${icon('check')}Save as Recorded</button>
    ${rows.length ? `<h3>Recorded</h3><div class="pay-list">${rows.map(rowLine).join('')}</div>` : ''}`;
  };

  const { el, close } = sheet('Record a payment', `<p class="small muted">${esc(c.name)} ${SIM}</p><div class="pay-body">${body()}</div>`, { fb: 'pay' });
  const box = el.querySelector('.pay-body');
  const keep = () => {
    v.amount = box.querySelector('#pay-amount')?.value ?? v.amount;
    v.method = box.querySelector('#pay-method')?.value ?? v.method;
    v.paidBy = box.querySelector('#pay-by')?.value ?? v.paidBy;
  };
  const refresh = () => { box.innerHTML = body(); wire(); };
  const wire = () => {
    box.querySelectorAll('[data-type]').forEach((b) => b.addEventListener('click', () => { keep(); v.type = b.dataset.type; refresh(); box.querySelector(`[data-type=${v.type}]`).focus(); }));
    box.querySelectorAll('[data-void]').forEach((b) => b.addEventListener('click', () => {
      keep();
      const t = state.data.payments.find((x) => x.id === b.dataset.void);
      t.status = 'voided';
      Object.assign(v, { type: t.type, amount: String(t.amount), method: t.method, paidBy: t.paidBy, err: '' });
      redraw();
      refresh();
      box.querySelector('#pay-amount').focus();
      toast('Voided. Enter it again below.', { undo: () => { t.status = 'recorded'; redraw(); refresh(); } });
    }));
    box.querySelector('[data-act=save]').addEventListener('click', () => {
      keep();
      const amount = Number(String(v.amount).replace(/[$,\s]/g, ''));
      if (!(amount > 0)) { v.err = 'Enter an amount above $0, like 50 or 50.00.'; refresh(); box.querySelector('#pay-amount').focus(); return; }
      const row = { id: `t${Date.now()}`, appt: a?.id, client: c.id, paidBy: v.type === 'write_off' ? null : v.paidBy, type: v.type, amount,
        method: v.type === 'write_off' ? '' : v.method, day: state.data.today, status: 'recorded' };
      if (opts.onSave) opts.onSave(row); else state.data.payments.push(row);
      close();
      redraw();
      toast(`${TYPE_WORD[row.type]} recorded: ${money(amount)}${row.method ? ` ${row.method}` : ''}`, opts.onSave ? {} : { undo: () => {
        state.data.payments = state.data.payments.filter((t) => t !== row);
        redraw();
      } });
    });
  };
  wire();
  return { close };
}
