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
25. **The prototype build is three sessions** (Jen, Dec 21 2026): S03a builds the stylesheet, frame, switcher, sample data and the stylist's day (sign-in, Today, Calendar, New appointment, Appointment, Checkout, Record a payment) and publishes the artifact; S03b the rest of the stylist screens; S03c the client side, owner, comment mode, phone check and Questions for Tiff. Changed in `docs/sessions/`.
26. **Prototype pictures are cut from the guide images** (Jen, Dec 21 2026): the Sign in portrait, client portraits, hair, hair-pack and service photos are crops of the twelve guide images. Changed in §18.5 and the design notes.
27. **Readable text size** (Jen, Dec 21 2026): the prototype keeps 15–19 px text rather than the guide images' ~11 px, so screens can run longer than the images. Changed in the design notes.
28. **Icons in the appointment form's fields** (Jen, Dec 21 2026): the date, time, Service and Hair Source fields carry their icon on the left, as in the S08 guide image. Changed in the design notes.
29. **Artifact link in CLAUDE.md** (Jen, Dec 21 2026): the "HairLove Prototype" artifact's address is in CLAUDE.md §4 as well as README.
