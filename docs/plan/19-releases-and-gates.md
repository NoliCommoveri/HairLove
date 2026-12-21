# 19. Releases and gates
Each release is usable on its own. Tiff's own use comes first. Selling to other stylists comes only after the pilot review (§1.5).

**P0: Prototype** (§17, §18), before any real code.
- The MVP is **R1 and R2**. The first rounds cover their screens (§18.3), focusing on the flows that are expensive to change later:
  - Today → appointment → client record;
  - request → review → accept, adjust or decline;
  - appointment → checkout → split payment and balance;
  - client profile → hair history and consultation information.
- Later rounds, each just before its phase, add the next phase's screens:
  - before R3: client link → what a link holder can and can't do, families included;
  - before R4: product usage → stock;
  - before the platform release: the owner's selling parts (renewals, grants) and the invite screens.
- *Gate before finalizing the MVP mockups:* HairLove branding confirmed; route structure confirmed; the family view in booking and in the client profile shown; the address hidden or revealed according to §7; simulated actions visibly labeled; §18.6 checks passing.
- *Gate before finalizing the R3 mockups:* both client access levels and the family view on the client page shown.

**Before R1 coding:** Tiff's answers to the R1 items in §22, her real menu, and the ledger, tenancy and address-release rules written as tests first.

**R1: Tiff's own operations (no public pages)**
- Stylist accounts with tenancy (§2.3), tested with two sample stylists; passkey sign-in, lock and recovery (§3.1–3.3); forced update (§2.5); the Home Screen card.
- Locations, availability and blocks; menu, options, add-ons and presets.
- Clients, families (guardians and dependents, §3.9) and private notes; built-in consultation forms with dated answers; the chemical-safety panel.
- Manual appointments, walk-ins and the calendar with every §5.4 check; Start/Done times.
- Charges, the ledger with Recorded labels and write-offs, balances and family balances; ChangeLog; offline read and drafts (§2.4).
- Full export (§14.6); `docs/operations.md` (§20.1); a restore drill that passes §20.2.
- → *Tiff runs her current business in it.*

**R2: Online booking**
- The public page (without the portfolio, which comes in R3) and `/<slug>/book`, including family requests.
- Booking requests with options and presets; time and price estimate; hair source and photo or link uploads; Turnstile and rate limits.
- Holds under §6.4, with its abuse and concurrency tests passing.
- The request inbox (confirm / adjust / consult / decline) with web push.
- The address release rule across every channel (§7).
- Her payment methods (§26): the Settings list, Pay buttons in confirmation and deposit texts, deposit methods on booking's last step, and Checkout using her list.
- Share-button messages, Outbox and templates (§9), except the link and lost-link texts, which start in R3. No calendar files until R3: every client gets the 48-hour reminder text.
- The QR and print studio (§15) for her own use.
- The early parts of the Owner section (§14.1): account help, usage, diagnostics, email panel. Security email (§10) for stylist recovery and alerts.
- → *New clients request appointments online.*

**R3: Client portal**
- *Gate before starting:* the client credential model, the client passkey lifecycle (§3.6), and link permissions and revocation are settled.
- `/c/<token>` with the §3.5 access levels and family view; client passkeys.
- Rotate client link; Reset client sign-in; View as client.
- Reschedule and cancel requests from links (§6.5).
- Texting clients their link (the link and lost-link templates); Add to my calendar (`.ics` files) and the calendar feed (Subscribe), which live on the client page.
- Lost-link recovery and client email verification; contact changes through the stylist.
- History, receipts, aftercare, Book again.
- Receipts and invoices (§25): made from Checkout, the Appointment and the client profile, shared as a PDF; receipts on the client page.
- Photo consent, portfolio controls and the portfolio on the public page; the retention sweeps; deletion requests.
- → *Clients manage their own visits, and parents manage their children's.*

**R4: Business management**
- *Gate before starting:* the §11.3 definitions and the inventory valuation method settled; operational figures clearly separated from accounting exports.
- Products, variants, lots and product states; expected vs. actual usage; purchase → stock + one expense; transfers, waste and counts.
- Recurring chair rent; mileage.
- The §11.4 reports and Check my payments (§11.6); CSV exports; retail if needed.
- → *Tiff sees what makes money.*

**Pilot review**
After Tiff has used R1–R4 for a meaningful period (Jen sets the length), review:
- which features she uses, avoids, misunderstands, or still handles outside HairLove;
- support issues;
- hold and abandoned-request counts.

Decide what changes, and whether and when the platform release starts.

**Platform release: selling to other stylists** (§1.5)
- Invites, access grants, renewals, access income, grace and paused (§14.2–14.4); quota enforcement; the stylist's own usage page (§20).
- The support policy (§14.8) and the shutdown procedure (§14.9).
- The selling parts of S34 and S35, and S36, in the prototype first.
- Optionally, comment mode in the real app behind a beta setting.
- *Gate before the first paying stylist:*
  - tenant-isolation tests passing on every route;
  - the export documented, parsed and reconciled in a test;
  - closure, incident, support and shutdown procedures written;
  - the support-access rule settled;
  - email and hosting usage monitoring live;
  - terms of service and a privacy policy in place;
  - `docs/operations.md` followable by someone other than Jen.

**R5: Growth** (§16), after the pilot, in whatever order actual use justifies.
