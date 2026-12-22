# 18.3 Screen list (57 screens)

Each screen fits within 1600 pt at 390 pt wide. Where a list could run longer, the screen shows the first items and **See more**. Where a screen has two states, they may be one image side by side or separate images (`S31a`, `S31b`).

**Phase** is the release that first builds the screen (§19). **Later:** names parts of the screen that a later release adds. Mockups are made per phase (§18.1).

## Mockups per phase

The MVP is R1 and R2 (§19): its mockups are the Every round, R1 and R2 rows.

| Phase | Screens |
|---|---|
| Every round | S00, S37, S38, S39 |
| R1 | S01, S02, S06–S13, S16–S18, S25, S26, S40–S46 |
| R2 | S03–S05, S14, S15, S23, S24, S27–S30, S34, S35, S55, S56 |
| R3 | S31–S33, S47–S51, S54 |
| R4 | S19–S22, S52, S53 |
| Platform | S36 |

A screen first built in one phase gets its **Later:** parts added to its mockup before that later phase.

## Prototype shell
- `S00` **You are…** · Every round: the switcher, a line about each role, and the prototype version. Tiff the stylist's line: "Runs her day and her business: appointments, requests, clients, menu, messages, print." (Jen, Dec 21 2026) Roles appear with their phase: Tiff the stylist (R1); a new client and a parent booking for her children (R2); a returning client (R3); Tiff the owner (R2); a stylist being invited (Platform).

## Stylist app
- `S01` **Sign in** · R1: HairLove logo, Sign in with Face ID, Use my recovery sheet; the locked state (Unlock with Face ID, §3.2). **Later:** Email me a code (R2).
- `S02` **Today** · R1: date; today's appointments by location (time, client, service, hair source, deposit status); Not sent count (§2.4); bottom navigation (Today / Calendar / Requests / Clients / More). **Later:** requests waiting (count), To send (count) (R2); low stock (R4).
- `S03` **Requests** · R2: pending request cards (client, new or returning, service + size/length, estimate, requested times, "came from", photo thumbnails, hold expiry or "Not held"). A family request shows each person. **Later:** reschedule and cancel requests from client links, and deletion requests (R3).
- `S04` **Request detail** · R2: client photos (current hair, hair to bring, inspiration); hair source and amount; form answers; the chemical-safety panel when relevant; estimate breakdown (base + options + add-ons + buffers); price range; her notes; Confirm / Adjust time / Adjust price / Needs consult / Decline.
- `S05` **Adjust time** (sheet) · R2: minutes stepper, new end time, and the "doesn't fit anymore" state with the nearest 3 times that do.
- `S06` **Calendar: week** · R1: 7 days, colored by location, blocks shaded. **Later:** holds dashed (R2).
- `S07` **Calendar: day** · R1: hour grid with appointments, blocks and buffers, a "now" line, and **+**. **Later:** holds dashed with expiry, Release hold, Block this number (R2).
- `S08` **New appointment** · R1: client picker, Preset picker, service/options/add-ons, location (only hers; no choice shown when she has one), start time, estimated length, hair source, and a conflict warning with Override (reason).
- `S09` **Appointment** · R1: client, services, the **chemical-safety panel** (§8.4) for chemical services, prep checklist, hair to bring (with photo), notes, Start / Done, actual times with **Edit times** (enter or fix them afterwards, §5.2; Jen, Dec 21 2026), money panel sentence (§11.1); **Reschedule** (opens S08 filled in) and **Cancel** (a sheet: reason, and the cancellation policy applied: deposit forfeit, late-cancel window). **Later:** Text: running late (R2); Invoice, for a deposit or balance still owed (R3, S54).
- `S10` **Checkout** · R1: charges (service, hair, add-ons, discount), tip, deposit already received, balance; split payment rows (method, amount, who paid), each labeled Recorded; Finish. **Later:** payment rows use her methods from S55 (R2); Receipt after Finish (R3, S54); expected vs. actual usage with steppers (R4).
- `S11` **Clients** · R1: search; filters (All / Overdue for touch-up / New / Balance due); rows with last visit and next appointment.
- `S12` **Client profile** · R1: summary (visits, total spent, typical return, balance, next), family (guardians or children, with the family balance), history, Edit. **Later:** a "More ▾" menu with Text link / New link / View as client / Reset client sign-in (R3); receipts and invoices, each with Share PDF (R3, S54).
- `S13` **Client hair & forms** · R1: hair profile, chemical history with dates, patch tests, allergies, dated form answers. **Later:** before/after photo timeline with consent badges (R3).
- `S14` **To send** (Outbox) · R2: grouped items (confirmations, 48-hour reminders, aftercare, rebook nudges) with Text / Email / Share / Copy, the "Sent it? Yes / Not yet" state, and a group message stepping through clients with **Next client →** (§9.3). **Later:** links and lost-link resends (R3); renewals (Platform).
- `S15` **Message templates** · R2 (from More and To send): list of kinds; one template open with placeholder chips (including her payment methods, §26.3) and a live sample.
- `S16` **Menu** · R1: services by category with time and "from" price; + Service.
- `S17` **Service editor** · R1: name, category, base minutes, price; size × length grid (+minutes, +price, and the full number of hair packs, blank for no number); a Packs field when there are no sizes or lengths; add-ons; prep and aftercare; deposit; consult rule; chemical flag; allowed locations. **Later:** expected usage (R4).
- `S18` **Locations & hours** · R1: her 1 to 3 locations, each **Public** or **Home** type (any mix), + Location while she has fewer than 3; for each: name, type, hours, setup and cleanup minutes, recurring blocks. **Later:** **address release rule** (§7) (R2).
- `S19` **Inventory** · R4: stock by location (a tab per location), low-stock badges, product state, Shopping list with supplier links.
- `S20` **Receive a purchase** · R4: receipt photo, vendor, variant lines (color, length, pack) and quantities, total, "adds stock + one expense".
- `S21` **Money** · R4: month picker; **Cash** (received, paid, held deposits, outstanding) clearly separated from **Operational** (earned, profit by location with chair rent, by service with consumed product cost and $/hour, tips); tax set-aside labeled as an estimate; Check my payments; Export CSV. Every figure carries its basis and date range, with missing-data notes.
- `S22` **Expenses** · R4: list by category, recurring chair rent, + Expense with receipt photo, mileage trips (optional).
- `S23` **Print studio: pick** · R2 (from More and Settings): template thumbnails (station sign, table tent, business card, print-at-home sheet) in her branding.
- `S24` **Print studio: edit** · R2: live preview with trim, bleed and safe-area lines; fields, colors, photo; short-link source; Check the QR; Download PDF; Share.
- `S25` **Settings** · R1: sign-in (passkey list, recovery sheet, Test it), Lock HairLove after, I provide hair (off by default), Export my data, Add to Home Screen card, business details (name, logo, phone, email, website; email and website optional). **Later:** Payment methods (R2, S55); the note on receipts and invoices, blank by default (R3, §25.1); My HairLove access and My usage (photos stored, requests this month, warning near limits) (Platform).
- `S26` **Updating / Needs update** · R1: the full-screen "Updating HairLove…" and the blocking Update now popup, side by side.
- `S40` **First sign-in setup** · R1: add a passkey with Face ID → recovery sheet (code written out and as a QR, Print, Save) → Test my recovery sheet (§3.3).
- `S41` **Recover access** · R1: Use my recovery sheet (type or scan the code; the wait after wrong codes), then add a new passkey and get a fresh sheet; an owner reset link opened (§3.3). **Later:** Email me a code with the 6-digit code entry, and the over-budget message (R2).
- `S42` **Client editor** · R1: name, phone, email, contact by, marketing yes/no, pronouns, birthday, referred by, tags, status (incl. Blocked), minor; family: add a child or guardian, primary guardian, remove a guardianship, split off at 18 (§3.9).
- `S43` **Consultation form** · R1: a built-in form (new client, chemical, install, braiding, big change, minor) filled in for a client, with the date and who answered, plus her follow-up notes.
- `S44` **Record a payment** (sheet) · R1: deposit or payment outside checkout (method, amount, who paid), refund, void and re-enter, write-off; each labeled Recorded (§11.1).
- `S45` **Not sent** · R1: online/offline badge, the "N not sent" list with reasons, and a conflict to resolve (yours vs. the newer version) (§2.4).
- `S46` **Time vs. menu** · R1: per service and option combination, menu time vs. actual times ("last 5 took 6h10–7h05; the menu says 6h"), **Update menu time** (§5.2). Opens from a button on Menu and from the Service editor (Jen, Dec 21 2026).
- `S47` **Change request** · R3: a reschedule or cancel request from a client link: current and proposed times, hold, cancellation policy applied (deposit forfeit, late-cancel window), Approve / Decline (§6.5).
- `S48` **New link / Reset client sign-in** (sheet) · R3: what it cuts off (old link, sessions, calendar feed; for reset, every passkey), then Text the new link (§3.4, §3.6).
- `S51` **Portfolio & consent** · R3: which photos and services are public, portfolio order, each image's consent status; record consent (store / public use, method, guardian for minors); withdrawn consent with the promo copies to take down (§13).
- `S52` **Check my payments** · R4: recorded payments by method and date range, mark each or a whole period as checked (§11.6).
- `S53` **Figure detail** · R4: the records behind any report figure, with its basis and date range (§11.4).
- `S54` **Receipt / invoice** · R3: the document (header with her business details, number, date, client; lines; totals; payment box on an invoice; her note if she wrote one), lines to leave off, Share PDF (Download PDF on a computer), Back (§25).
- `S55` **Payment methods** · R2: her methods in order (↑ ↓), each with kind, her details, instructions, Deposits and At the visit ticks, and an on/off switch; + Method (§26).
- `S56` **My page** · R2 (from More): the public page's hero photo, about and policies; View my page (§6.1).

## Client side
- `S27` **Public page** (`/janedoe`) · R2: hero photo, name, area, about, menu with "from" prices, policies summary, Book. **Later:** portfolio grid and Lost your link? (R3); reviews (R5).
- `S28` **Book 1: what** · R2: location, "Have you been to [stylist] before?", who it's for (me / my child / several people, with Add another person), then service → size and length → add-ons, with running time and price range; a "Consult first" tag where one applies.
- `S29` **Book 2: hair** · R2: "I'm bringing my hair / [stylist] provides it" (the second only with I provide hair on in Settings), how much to buy (when she has set a number), photo of the packs or a link; current-hair photo slots (front, back, sides, edges); inspiration; consultation forms, optional.
- `S30` **Book 3: when** · R2: available times, name and phone (email optional), policies checkbox, Send request, then "Request sent; [stylist] will text you" with her deposit methods and the deposit amount (§26.3).
- `S31` **Client page: upcoming** · R3, in two states:
  - **Link level:** a person switcher for families (me / each child); the next appointment for each person; location area (address shown only when released); prep, what to bring, deposit instructions, and the deposit's invoice while it's owed (§25.4); Add to my calendar, Subscribe; Ask to reschedule / Ask to cancel; Lock with Face ID.
  - **Minimal** (passkey enrolled, not unlocked): first name, next appointment date and time, Unlock with Face ID.
- `S32` **Client page: past visits** · R3, in two states: link level (date, service, receipt, and the invoice for a balance still owed) and unlocked (after photos, products, aftercare, receipt, invoice, Book this again).
- `S33` **Lost your link?** · R3: phone or email, and the always-the-same reply.
- `S49` **Client page: photos & forms** · R3: Who is this for?; upload current-hair and hair-to-bring photos (upload only at link level); fill in a consultation form; earlier answers shown only when unlocked.
- `S50` **Client page: my sign-in** · R3: my passkeys (unlocked; name, created, last used, remove), Verify my email with the code entry, Ask to delete my information.

## Owner
- `S34` **Owner: stylists** · R2: each stylist's status, and the shared email budget ("23 of 80 today", with the trend, refusals by kind). **Later:** renewals due and access-until (Platform).
- `S35` **Owner: a stylist** · R2: usage, diagnostics, one-time reset link, change phone, pause / suspend / close. **Later:** grant months (amount, method, date, months) and grant history with void (Platform).
- `S36` **Invite** · Platform: the owner's invite form, then the stylist's welcome → slug (`/janedoe`, with the "taken" suggestion) → Face ID setup → recovery sheet. One image with the steps side by side, or `S36a`–`S36d`.

## Prototype only
- `S37` **Comment mode** · Every round: "tap anything" strip, an outlined element, the comment sheet, numbered dots, My comments with statuses.
- `S38` **Phone check** · Every round: each check with pass/fail; checks join as their phase needs them (§17.4).
- `S39` **Questions for Tiff** · Every round: one question per card, with answer choices or a text box.
