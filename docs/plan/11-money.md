# 11. Money

## 11.1 The transaction ledger
**Transaction:** `id`, `client_id` (whose charges it applies to), `paid_by_client_id` (who paid, e.g. a guardian), `appointment_id?`, `sale_id?`, `type` (deposit, payment, tip, refund, deposit_forfeit, gift_card_redeem, adjustment, write_off), `amount`, `method` (cash, Cash App, Zelle, Venmo, Apple Cash, card, gift card), `at`, `status` (pending / recorded / voided), `source` (`recorded_by_stylist`; `imported` or `processor_confirmed` only if those are ever built), `reconciled_at`, `reference`, `reverses_id` (refunds and corrections), `idempotency_key`.

- Split and partial payments are separate rows.
- A correction is a **void plus a new row**, never an edit, so the original history stays intact.
- A payment can exist without an appointment (retail, a prepaid deposit).
- **Recorded doesn't mean verified.** HairLove never sees the money. A payment she enters shows as **Recorded** ("Recorded by you: $100 Cash App"), never as "Verified" or "Confirmed". Only a real payment-processor integration, if one is ever added, could mark a payment as confirmed by the processor.
- **Write-off:** a balance she gives up collecting gets a `write_off` row, so the balance closes without implying money arrived.
- Each appointment's money panel explains itself in a plain sentence ("$50 deposit recorded Mar 2, applied to this visit; $185 still owed"), so she never has to read ledger rows.
- **Appointment balance (computed):** charges (service + hair + add-ons − discount) + tip − recorded payments (net of refunds). Example: charges $235 + tip $15 = $250; deposit $50 + Cash App $100 + cash $100 = $250; balance $0. A deposit counts once, toward the balance, and is never counted again when the remainder is collected.

## 11.2 Deposits
- Required per service (`deposit_amount`), optionally only for new clients.
- The stylist's payment methods (§26) are shown, and she records the deposit when it arrives. Card links (Stripe, Square) may come later.
- A deposit for a future appointment is a **held deposit**: cash received but not yet earned. At completion it applies to the balance. After a no-show or late cancellation, a `deposit_forfeit` makes it earned.

## 11.3 Four separate concepts
1. **Cash movement:** money received or paid (deposits, payments, tips, refunds, expenses, inventory purchases).
2. **Inventory purchases:** the cost of acquiring stock (a Purchase, recorded once as a cash outflow).
3. **Inventory on hand:** quantity, and value at lot cost, of products still held.
4. **Consumed product cost:** the cost of product actually used on appointments (actual usage × lot unit cost).

These are related but never interchangeable. **An inventory purchase is never subtracted from service or location profitability.** Only consumed product cost is. This avoids counting the same product twice.

Example: she buys $200 of supplies and later uses $40 on appointments. The reports show a $200 cash outflow, $40 of consumed cost on those services, and $160 of stock remaining at lot cost. Waste, expiry and count corrections show in the inventory report as losses, not as service cost.

## 11.4 Reports
Every report states its basis (**cash-based** or an **operational estimate**) and its date range. Nothing is presented as a tax-ready accounting result. Reports also:
- separate recorded values from estimates and calculated allocations;
- flag missing data where it materially changes a figure (e.g. "6 completed appointments have no usage recorded; product cost is understated");
- let her tap any figure to see the records behind it.

- **Cash flow:** cash received (by type), cash paid (expenses, including inventory purchases), deposits received and refunded, held deposits, outstanding balances, net cash movement.
- **Earned (operational):** charges of completed appointments + tips + forfeited deposits + retail sales.
- **Service profitability (operational):** service revenue after discounts, consumed product cost, other directly assigned costs where recorded, actual duration, revenue and margin per hour, estimated vs. actual time.
- **Location profitability (operational):** service profitability by location, minus that location's direct overhead (e.g. chair rent). Inventory purchases are excluded here.
- **Inventory:** purchases, quantity by variant and location, adjustments, waste, returns, transfers, value at lot cost. The valuation method is an open decision.
- **Exports:** CSV for each report, plus the detailed ledger and expense list, so her tax preparer can reconcile them.

## 11.5 Tax
- No tax treatment is built in. Expense categories carry an **editable suggested** tax line, and any tax set-aside is a percentage she chooses, labeled as an estimate.
- How cash, inventory and supplies are treated for tax must be confirmed with her tax preparer (an open decision). The app provides the data and exports; it doesn't decide the treatment.
- **Access-selling income** (§14.2, platform release) is reported separately from the hair business.

## 11.6 Checking payments against her own records
- **Check my payments** lists recorded payments by method and date range (e.g. every Cash App payment in March), so she can compare them with her Cash App, Zelle or bank history.
- She marks each payment, or a whole period, as checked (`reconciled_at`). Marking never changes an amount.
- It's manual; there's no bank integration. Payments she hasn't checked stay labeled as recorded only.
