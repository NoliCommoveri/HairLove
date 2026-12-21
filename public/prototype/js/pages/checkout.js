// S10 Checkout, opened from an appointment: charges (service, options, add-ons, hair, discount), tip,
// the deposit already recorded, split payment rows (method, amount, who paid), the balance, and Finish.
// Payments saved here read "Recorded". Plan: §18.3 S10, §11.1, docs/design/mockup-notes.md.
import { header, nav, icon, esc, panel, toast, SAMPLE } from '../ui.js';
import { state, save } from '../state.js';
import { go, redraw } from '../main.js';
import { money, monDay } from '../fmt.js';
import { client, appt, charges, depositRow, paymentsFor, tipOf } from '../model.js';
import { METHODS, payerOptions, TYPE_WORD } from './payment-sheet.js';

const num = (s) => { const n = Number(String(s ?? '').replace(/[$,\s]/g, '')); return Number.isFinite(n) && n > 0 ? n : 0; };

function totals(a, co) {
  const ch = charges(a), disc = num(co.discount), tip = num(co.tip) + tipOf(a);
  const recorded = paymentsFor(a).reduce((t, x) => t + (x.type === 'refund' ? -x.amount : x.type === 'deposit_forfeit' ? 0 : x.amount), 0);
  const entered = co.rows.reduce((t, r) => t + num(r.amount), 0);
  const bal = Math.round((ch - disc + tip - recorded - entered) * 100) / 100;
  return { ch, disc, tip, recorded, entered, bal };
}

function render(p) {
  const a = appt(p.id) || state.data.appointments[0];
  p.id = a.id;
  const c = client(a.client);
  const payers = payerOptions(c);
  if (!p.co) {
    const t0 = totals(a, { discount: 0, tip: 0, rows: [] });
    p.co = { discount: '', tip: '', rows: [{ method: 'Cash App', amount: t0.bal > 0 ? String(t0.bal) : '', paidBy: payers[payers.length - 1].id }] };
  }
  const co = p.co;
  const t = totals(a, co);
  const recorded = paymentsFor(a);

  const chargesP = panel('receipt', 'Charges', `<div class="rows">
      ${a.items.map(([label, price]) => `<div><span>${esc(label)}</span><span class="amt">${money(price)}</span></div>`).join('')}
      <div><label for="co-discount">Discount</label><span class="amt money-in">−$<input id="co-discount" class="input" inputmode="decimal" value="${esc(co.discount)}" placeholder="0" data-fb="checkout.discount"></span></div>
      <div class="total"><span>Charges ${SAMPLE}</span><span class="amt" id="co-charges">${money(t.ch - t.disc)}</span></div></div>`, { fb: 'checkout.charges' });

  const tipP = panel('dollar', 'Tip', `<div class="rows">
      <div><label for="co-tip">Tip</label><span class="amt money-in">$<input id="co-tip" class="input" inputmode="decimal" value="${esc(co.tip)}" placeholder="0" data-fb="checkout.tip"></span></div></div>`, { fb: 'checkout.tip-panel' });

  const recRows = recorded.map((x) => `<div class="pay-row" data-fb="checkout.recorded.${x.id}"><div class="kv"><b>${TYPE_WORD[x.type]} · ${money(x.amount)} ${esc(x.method)}</b>
      <span class="small muted">Recorded by you · ${monDay(x.day)} · ${esc(client(x.paidBy)?.name || '')}</span></div><span class="pill">${icon('check')}Recorded</span></div>`).join('');
  const newRows = co.rows.map((r, i) => `<div class="pay-edit card" data-fb="checkout.payment.${i}">
      <div class="grid2">
        <label class="field"><span>Method</span><select id="co-m-${i}" data-row="${i}" data-k="method" data-fb="checkout.payment.${i}.method">${METHODS.map((m) => `<option ${m === r.method ? 'selected' : ''}>${m}</option>`).join('')}</select></label>
        <label class="field"><span>Amount</span><input id="co-a-${i}" inputmode="decimal" data-row="${i}" data-k="amount" value="${esc(r.amount)}" data-fb="checkout.payment.${i}.amount"></label></div>
      <div class="pay-who">
        <label class="field"><span>Who paid</span><select id="co-w-${i}" data-row="${i}" data-k="paidBy" data-fb="checkout.payment.${i}.who">${payers.map((x) => `<option value="${x.id}" ${x.id === r.paidBy ? 'selected' : ''}>${esc(x.name)}${x.id === c.id ? '' : ' (guardian)'}</option>`).join('')}</select></label>
        <button class="btn o sm icon-only" data-del="${i}" aria-label="Remove payment ${i + 1}" data-fb="checkout.payment.${i}.remove">${icon('trash')}</button></div></div>`).join('');
  const payP = panel('wallet', 'Payments', `<div class="pb">${recRows}${newRows}
      <button class="btn l sm" data-act="add" data-fb="checkout.add-payment">${icon('plus')}Add payment</button></div>`, { fb: 'checkout.payments' });

  const sumP = `<section class="panel" data-fb="checkout.balance">${summary(a, t)}</section>`;
  return `${header({ back: 'Appointment', backTo: 'appointment', backParams: { id: a.id, from: p.from || 'today' } })}<main class="page">
    <div class="card title-card" data-fb="checkout.title"><h1>Checkout</h1><p class="muted">${esc(c.name)}</p></div>
    ${chargesP}${tipP}${payP}${sumP}
    <button class="btn p block" data-act="finish" data-fb="checkout.finish">${icon('check')}Finish</button>
  </main>${nav(p.from === 'calendar' ? 'calendar' : 'today', { requests: state.data.counts.requests })}`;
}

function summary(a, t) {
  const dep = depositRow(a);
  return `<div class="rows">
      <div><span>Charges</span><span class="amt">${money(t.ch - t.disc)}</span></div>
      ${t.tip ? `<div><span>Tip</span><span class="amt">${money(t.tip)}</span></div>` : ''}
      ${dep ? `<div><span>Deposit recorded</span><span class="amt">${money(-dep.amount)}</span></div>` : ''}
      ${t.recorded - (dep ? dep.amount : 0) ? `<div><span>Paid earlier</span><span class="amt">${money(-(t.recorded - (dep ? dep.amount : 0)))}</span></div>` : ''}
      ${t.entered ? `<div><span>Payments now</span><span class="amt">${money(-t.entered)}</span></div>` : ''}
      <div class="total"><span>Balance</span><span class="amt">${money(t.bal)}</span></div></div>`;
}

function mount(root, p) {
  const co = p.co, a = appt(p.id);
  // Typing updates the totals in place, so a tap right after typing is never lost to a redraw.
  const totalsNow = () => {
    const t = totals(a, co);
    root.querySelector('#co-charges').textContent = money(t.ch - t.disc);
    root.querySelector('[data-fb="checkout.balance"]').innerHTML = summary(a, t);
    save();
  };
  root.querySelector('#co-discount').addEventListener('input', (e) => { co.discount = e.target.value; totalsNow(); });
  root.querySelector('#co-tip').addEventListener('input', (e) => { co.tip = e.target.value; totalsNow(); });
  root.querySelectorAll('[data-row]').forEach((el) => el.addEventListener(el.tagName === 'SELECT' ? 'change' : 'input', () => { co.rows[+el.dataset.row][el.dataset.k] = el.value; totalsNow(); }));
  root.querySelectorAll('[data-del]').forEach((b) => b.addEventListener('click', () => {
    const i = +b.dataset.del, r = co.rows[i];
    co.rows.splice(i, 1);
    redraw();
    toast('Payment removed', { undo: () => { co.rows.splice(i, 0, r); redraw(); } });
  }));
  root.querySelector('[data-act=add]').addEventListener('click', () => {
    const t = totals(a, co), payers = payerOptions(client(a.client));
    co.rows.push({ method: 'Cash', amount: t.bal > 0 ? String(t.bal) : '', paidBy: payers[payers.length - 1].id });
    redraw();
    root.ownerDocument.getElementById(`co-a-${co.rows.length - 1}`)?.focus({ preventScroll: true });
  });
  root.querySelector('[data-act=finish]').addEventListener('click', () => {
    const D = state.data;
    const t = totals(a, co);
    if (t.disc) a.items = [...a.items, ['Discount', -t.disc]];
    if (num(co.tip)) D.tips[a.id] = tipOf(a) + num(co.tip);
    const stamp = Date.now();
    co.rows.filter((r) => num(r.amount)).forEach((r, i) => D.payments.push({ id: `t${stamp}${i}`, appt: a.id, client: a.client, paidBy: r.paidBy, type: 'payment', amount: num(r.amount), method: r.method, day: D.today, status: 'recorded' }));
    if (a.status !== 'done') a.status = 'done';
    const from = p.from || 'today';
    go('appointment', { id: a.id, from });
    toast(t.bal > 0 ? `Checkout finished · ${money(t.bal)} still owed` : 'Checkout finished');
  });
}

export const checkout = { title: 'Checkout', render, mount };
