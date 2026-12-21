# Decisions

Jen's answers, numbered and dated, newest at the bottom. Each answer is also written into the plan file it belongs to.

1. **Who uses HairLove, and how the app addresses them** (Jen, Dec 21 2026): stylists (Tiff first) and their clients. Words in the app speak to them as "you". Recorded in `CLAUDE.md`.
2. **Prototype address** (Jen, Dec 21 2026): `/prototype/`, lowercase, as in `CLAUDE.md`. Other casings redirect to it. Changed in §2.2, §17.2 and §18.
3. **Prototype artifact name** (Jen, Dec 21 2026): "HairLove Prototype", as in `CLAUDE.md`. Changed in §18.5.
4. **Deploys** (Jen, Dec 21 2026): Cloudflare builds and deploys from `main` on every push, as in `CLAUDE.md`. One Worker serves the app, the prototype and the API; no GitHub Action or Cloudflare API token. Changed in §17.2 and §20.
5. **Coding habits in `CLAUDE.md` §6** (Jen, Dec 21 2026): no CDN (vendor libraries); escape every typed value before `innerHTML`; never log tokens, codes or message bodies; run the service-worker build and its test before every commit.
6. **App rules in `CLAUDE.md` §9** (Jen, Dec 21 2026): the seven hard rules from the plan: no invented business values; tenant isolation; owner never sees client content; address release everywhere; link alone shows no hair history, forms or private photos; no minor's photo published without guardian consent; no server texts, security email only.
7. **Mockups per phase** (Jen, Dec 21 2026): mockups are made only for the screens the next phase needs; the rest are made just before their own phase. The screen list moved to `18-screen-list.md`, with a phase on each screen. Changed in §17.3, §18.1, §18.3 and §22 #36.
8. **The MVP is R1 and R2** (Jen, Dec 21 2026): the first mockups and prototype rounds cover the Every round, R1 and R2 screens. Client link rounds come before R3, stock before R4, owner and invite before the platform release. Changed in §18.3 and §19.
9. **Owner screens in R2** (Jen, Dec 21 2026): S34 and S35 are built in R2 with their R2 parts (account help incl. the reset link, usage, diagnostics, email budget) and are in the MVP mockups. Their selling parts and S36 wait for the platform release. Changed in §17.3 and §19.
10. **No portfolio in R2** (Jen, Dec 21 2026): the R2 public page has no portfolio. Photo consent, portfolio controls (S51) and the portfolio grid come in R3. MVP mockups: 39. Changed in §6.1, §18.3 and §19.
11. **Link texts start in R3** (Jen, Dec 21 2026): R2 sends no client links; the link and lost-link texts, and the calendar feed that belongs to the link, come in R3 with the client page. Changed in §9.2 and §19.
12. **No calendar files until R3** (Jen, Dec 21 2026): in R2 every client gets the 48-hour reminder text from the Outbox; Add to my calendar and the feed come with the client page in R3. Changed in §9.3 and §19.
13. **Reviews wait for R5** (Jen, Dec 21 2026): no reviews on the public page before R5; where they come from is decided when R5 is planned. Changed in §6.1, §13.2, §16 and §18.3.
14. **Stylist usage page in the platform release** (Jen, Dec 21 2026): until then Tiff is the only stylist and `/ops` shows free-tier usage. Shown in Settings (S25) from then. Changed in §18.3, §19 and §20.
15. **Mockups show placement, not data** (Jen, Dec 21 2026): mockups show where and how things are displayed; their sample values aren't the prototype's data. Mockups aren't regenerated for misses: the build adds what the plan lists, per `docs/design/mockup-notes.md`. Changed in §18.4.
16. **A design guide, not a mockup per screen** (Jen, Dec 21 2026): the stylist side isn't mocked screen by screen. Twelve images (`docs/design/mockups/`) set the look; every stylist screen is built in it, with content from the plan. Notes: `docs/design/mockup-notes.md`. Changed in §18.1, §18.4 and S02.
17. **One to three locations** (Jen, Dec 21 2026): a stylist has 1 to 3 locations, each Public or Home type, in any mix. Only her own locations appear anywhere, so a stylist with no home studio never sees one. Mobile isn't a type (§22 #40). Changed in §4, §5, §7, §12, §18.3, §21, §22 and the design notes.
18. **Short header** (Jen, Dec 21 2026): every stylist screen uses the short header with the back label (guide images S09–S18). Sign in keeps its branded top. Changed in the design notes.
19. **Bottom navigation** (Jen, Dec 21 2026): Today / Calendar / Requests / Clients / More. Checkout opens from an appointment; More holds Menu, Locations & hours, To send and Settings. Changed in §18.3 and the design notes.
20. **Header icons** (Jen, Dec 21 2026): no bell and no menu (☰) in the stylist header; the ⋮ only on screens with extra actions. Changed in the design notes.
21. **No more mockups** (Jen, Dec 21 2026): client, owner and prototype-only screens follow the same design guide as the stylist side. The ChatGPT brief is retired. Changed in §18.1 and the design notes.
22. **Reschedule and cancel from the Appointment screen** (Jen, Dec 21 2026): Reschedule opens the appointment form filled in; Cancel is a sheet with the reason and the cancellation policy applied. No separate screens. Changed in §18.3 and the design notes.
23. **No count tiles on the week calendar** (Jen, Dec 21 2026): the counts stay on Today; the grid takes the room. Changed in the design notes.
24. **Sign in ends at its three buttons** (Jen, Dec 21 2026): no "Need help signing in? ⓘ" and no "or" divider. Changed in the design notes.
25. **Receipts and invoices** (Jen, Dec 21 2026): the plan has both. Each is made as a PDF on the phone and printed or sent from the iPhone share sheet (**Share PDF**), attached to a text or email there, because Print doesn't open reliably from the home-screen app. Clients also get their receipts on the client page. New plan file `25-receipts-and-invoices.md`; its questions are answered in 26–32.
26. **What invoices are for** (Jen, Dec 21 2026): both a deposit before a visit and a balance still owed after one. Changed in §25.1.
27. **Receipt and invoice header** (Jen, Dec 21 2026): business name, logo, phone, email and website. Email and website are optional fields in Settings' business details and are left off when blank. Changed in §25.1 and S25.
28. **Receipts and invoices arrive in R3** (Jen, Dec 21 2026): with the client page, not R1. Their screens join the round of prototype screens before R3. Changed in §19 and §25.7.
29. **Invoices on the client page** (Jen, Dec 21 2026): clients see their invoices as well as receipts: a deposit's on the upcoming appointment, a balance's on the past visit. Changed in §8.1, §25.4, S31 and S32.
30. **Her note on receipts and invoices** (Jen, Dec 21 2026): one optional note in Settings, printed at the bottom of every receipt and invoice, blank by default. Changed in §25.1, S25 and S54.
31. **A voided payment on a receipt** (Jen, Dec 21 2026): the receipt keeps the line, marked Voided, with totals updated; the corrected payment gets a new receipt. Changed in §25.1.
32. **No "Sent it?" after Share PDF** (Jen, Dec 21 2026): nothing tracks whether a receipt or invoice was sent, and none goes in To send. Changed in §25.3.
33. **Payment methods with her details** (Jen, Dec 21 2026): the plan gets a payment methods list with her details and Pay buttons. Tiff takes Apple Cash, not card payments, and has no card reader. New plan file `26-payment-methods.md`; its questions are answered in 34–39.
34. **Payment method kinds** (Jen, Dec 21 2026): Cash, Cash App, Venmo, Zelle, Apple Cash, PayPal, and Other (a name and instructions she writes). Changed in §26.2 and §26.5.
35. **Deposits and At the visit ticks** (Jen, Dec 21 2026): each payment method has both ticks, on by default; a deposit shows only deposit methods, a balance only visit methods. Changed in §26.1 and §26.5.
36. **Payment methods at booking** (Jen, Dec 21 2026): booking's last step shows her deposit methods and the deposit amount; the public page doesn't show them. Changed in §26.3 and S30.
37. **No Pay buttons before she confirms** (Jen, Dec 21 2026): booking's last step shows her deposit methods as details only; Pay buttons come once she confirms. Changed in §26.3.
38. **No built-in Card method** (Jen, Dec 21 2026): Checkout offers only her own payment methods (and gift card); a stylist who takes cards adds an Other for it. Changed in §11.1 and §26.4.
39. **Payment methods arrive in R2** (Jen, Dec 21 2026): with booking. R1 Checkout uses a fixed list of kinds; R1 payments are linked to her methods when she adds them. New screen S55 in the R2 round. Changed in §19, §26.7 and the screen list.
