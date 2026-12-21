# 26. Payment methods

How a client pays her: the methods she takes, each with her details filled in, shown wherever a client is asked to pay. HairLove never touches the money (§11.1). A **Pay** button only opens her Cash App, Venmo or PayPal page; she still records the payment when it arrives.

Borrowed from KennelOS's How families pay (`shared/data/payMethods.js`, §24).

## 26.1 Her list (Settings → Payment methods, S55)
- One row per method she takes, in the order clients see them, each with an on/off switch. Turning one off hides it everywhere at once; past payments recorded with it keep their method. **Delete** in its Edit sheet takes it off the list for good, with Undo right after; past payments keep its name (Jen, Dec 21 2026).
- Each row has two ticks, **Deposits** and **At the visit**, both on by default (Jen, Dec 21 2026). A deposit's invoice, message or client-page box shows only methods ticked for deposits; a balance's shows only those ticked for the visit.
- Each row has her details for that method and an optional short line of instructions she writes (blank by default). Nothing is filled in for her: no sample handles outside sample data (`CLAUDE.md` §9).
- **Tiff takes Apple Cash, not card payments; there's no card reader** (Jen, Dec 21 2026). Card links (Stripe, Square) stay out of the plan (§11.2).

## 26.2 What each kind holds, and what the client gets
Seven kinds (Jen, Dec 21 2026):

| Kind | She enters | The client sees |
|---|---|---|
| Cash | nothing | "Cash" and her instructions |
| Cash App | $cashtag | **Pay with Cash App** opening `cash.app/$cashtag/<amount>` |
| Venmo | username | **Pay with Venmo** opening her Venmo with the amount filled in |
| Zelle | the phone or email her Zelle uses | that phone or email, with **Copy** (Zelle has no pay link) |
| Apple Cash | the phone or email her Apple Cash uses | that phone or email, with **Copy**; the client sends it from Messages |
| PayPal | her PayPal.Me name | **Pay with PayPal** opening `paypal.me/<name>/<amount>` |
| Other | a name she gives it (up to 30 characters) | that name and her instructions |

- The amount filled in is what's owed for that payment (the deposit, or the balance). Where a link can't carry an amount, the amount is the heading and the button only names the method.
- **No note goes with a Venmo, Cash App or PayPal payment.** Venmo notes are public by default, so nothing about the client or the service is sent; the client can add their own.
- Every handle is checked when she saves it (a cashtag starts with `$`, a username has no spaces or `@`), and escaped wherever it's shown.
- Links open the app on a phone that has it and the website otherwise. Each kind is checked on Tiff's iPhone in the phone check (§17.4).

## 26.3 Where clients see them
- **Invoice** payment box (§25.1): the methods that are on, each with its button or details.
- **Client page** (R3): with the deposit's invoice on an upcoming appointment, and the balance's on a past visit (§25.4).
- **Messages:** a placeholder that writes her methods out as text, for the confirmation and deposit templates (§9.2).
- **Booking's last step** (S30, after Send request; Jen, Dec 21 2026): her methods ticked for deposits, and the deposit amount when the service has one. Details only, no Pay buttons, since she hasn't confirmed yet (Jen, Dec 21 2026); Pay buttons come with the confirmation text, the invoice and the client page. Not on the public page (S27).

## 26.4 Recording a payment
- Checkout's payment rows (S10) and Record a deposit offer her methods that are on, in her order, then any she has turned off under **Other methods**, so an old way of paying can still be recorded.
- Checkout has no built-in Card (Jen, Dec 21 2026): a stylist who takes cards adds an Other named for it.
- A Transaction's `method` is the method row it was paid with, or gift card (§11.1); Check my payments (§11.6) groups by it.

## 26.5 Data
- **PaymentMethod:** `id`, `stylist_id`, `kind` (cash, cash_app, venmo, zelle, apple_cash, paypal, other), `label` (Other only), `handle`, `instructions`, `on`, `for_deposits`, `for_visit`, `position`. It replaces `Stylist.payment_handles` (§4).
- Tenancy as everywhere (§2.3): one stylist's methods never reach another's pages.

## 26.6 Tests
- Each kind's link or text, with and without an amount; a handle with odd characters is refused or escaped, never put raw into a link or `innerHTML`.
- A deposit shows only deposit methods, a balance only visit methods.
- A method turned off shows nowhere a client looks, and still shows on payments already recorded with it.
- No client name, service or note goes into a pay link.
- Tenancy: another stylist's methods never appear.

## 26.7 Release
R2, with booking (Jen, Dec 21 2026). In R1, Checkout's method is a fixed list of the kinds in §26.2 (Other as "Other"), with no handles and no Pay buttons. When she adds her list in R2, payments recorded in R1 are linked to her method of the same kind. The payment box on invoices and the client page comes in R3 (§25).
