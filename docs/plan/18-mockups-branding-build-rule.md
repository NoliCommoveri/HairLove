# 18. Mockups, branding and the build rule

## 18.1 Order of work
1. This plan sets the screen list (§18.3).
2. Jen makes one mockup per screen in ChatGPT, starting from a style board (§18.2).
3. A session builds the prototype **to match the mockups** (§18.4).
4. It's published as a **claude.ai artifact** for Jen to review (§18.5). Nothing goes to Cloudflare yet.
5. **Jen approves.** Only then is it deployed to `/prototype/`, and Tiff gets the link.

Later changes follow the same path: new or changed mockup → build → artifact review → approval → deploy.

## 18.2 Branding and the style board
- The product name is **HairLove**. Some earlier mockups used the name "ChairSide". That artwork is not the HairLove identity, and no ChairSide name or art goes into the build.
- **Before screen mockups:**
  1. Create a HairLove style board (`docs/design/mockups/00-style.png`).
  2. Confirm the logo and wordmark.
  3. Record exact color values and typography.
  4. Define buttons, forms, cards, navigation, icons, borders and image treatments.
- The deep plum, violet, lavender and warm ivory direction is a candidate, pending Tiff's approval (§22).
- **The design should feel distinctive and rich,** not the plain same-in-every-app look (identical flat cards, one font, one accent color).
- **Brief for ChatGPT, per screen image** (named by id, e.g. `S04-request-detail.png`):
  - an iPhone portrait screen, **390 pt wide**, exported at 2× (780 px);
  - the **whole scrolling page**, no taller than **1600 pt** (3200 px at 2×);
  - status bar and home-indicator safe areas shown;
  - real-looking sample text, no lorem ipsum; sample prices labeled "Sample";
  - popups and bottom sheets as their own image over a dimmed screen.
- Images go in `docs/design/mockups/`.

## 18.3 Screen list (40 mockups)
Each screen fits within 1600 pt at 390 pt wide. Where a list could run longer, the screen shows the first items and **See more**. Where a screen has two states, they may be one image side by side or separate images (`S31a`, `S31b`).

**Prototype shell**
- `S00` **You are…**: the switcher, a line about each role, and the prototype version.

**Stylist app**
- `S01` **Sign in**: HairLove logo, Sign in with Face ID, Use my recovery sheet, Email me a code.
- `S02` **Today**: date; today's appointments by location (time, client, service, hair source, deposit status); requests waiting (count); To send (count); low stock; Running late; bottom navigation.
- `S03` **Requests**: pending request cards (client, new or returning, service + size/length, estimate, requested times, "came from", photo thumbnails, hold expiry or "Not held"). A family request shows each person. Reschedule and cancel requests from client links appear here too.
- `S04` **Request detail**: client photos (current hair, hair to bring, inspiration); hair source and amount; form answers; the chemical-safety panel when relevant; estimate breakdown (base + options + add-ons + buffers); price range; her notes; Confirm / Adjust time / Adjust price / Needs consult / Decline.
- `S05` **Adjust time** (sheet): minutes stepper, new end time, and the "doesn't fit anymore" state with the nearest 3 times that do.
- `S06` **Calendar: week**: 7 days, colored by location, holds dashed, blocks shaded.
- `S07` **Calendar: day**: hour grid with appointments, holds, blocks and buffers, a "now" line, and **+**.
- `S08` **New appointment**: client picker, Preset picker, service/options/add-ons, location, start time, estimated length, hair source, and a conflict warning with Override (reason).
- `S09` **Appointment**: client, services, the **chemical-safety panel** (§8.4) for chemical services, prep checklist, hair to bring (with photo), notes, Start / Done, actual times, Text: running late.
- `S10` **Checkout**: charges (service, hair, add-ons, discount), tip, deposit already received, balance; split payment rows (method, amount, who paid), each labeled Recorded; expected vs. actual usage with steppers; Finish.
- `S11` **Clients**: search; filters (All / Overdue for touch-up / New / Balance due); rows with last visit and next appointment.
- `S12` **Client profile**: summary (visits, total spent, typical return, balance, next), family (guardians or children, with the family balance), history, and a "More ▾" menu with Text link / New link / View as client / Reset client sign-in.
- `S13` **Client hair & forms**: hair profile, chemical history with dates, patch tests, allergies, dated form answers, before/after photo timeline with consent badges.
- `S14` **To send** (Outbox): grouped items (links, confirmations, 48-hour reminders, aftercare, rebook nudges, renewals) with Text / Email / Share / Copy, and the "Sent it? Yes / Not yet" state.
- `S15` **Message templates**: list of kinds; one template open with placeholder chips and a live sample.
- `S16` **Menu**: services by category with time and "from" price; + Service.
- `S17` **Service editor**: name, category, base minutes, price; size × length grid (+minutes, +price, +hair packs); add-ons; prep and aftercare; deposit; consult rule; chemical flag; allowed locations; expected usage.
- `S18` **Locations & hours**: each location (salon / home), hours, setup and cleanup minutes, **address release rule** (§7), recurring blocks.
- `S19` **Inventory**: stock by location (Home / Salon tabs), low-stock badges, product state, Shopping list with supplier links.
- `S20` **Receive a purchase**: receipt photo, vendor, variant lines (color, length, pack) and quantities, total, "adds stock + one expense".
- `S21` **Money**: month picker; **Cash** (received, paid, held deposits, outstanding) clearly separated from **Operational** (earned, profit by location with chair rent, by service with consumed product cost and $/hour, tips); tax set-aside labeled as an estimate; Check my payments; Export CSV. Every figure carries its basis and date range, with missing-data notes.
- `S22` **Expenses**: list by category, recurring chair rent, + Expense with receipt photo.
- `S23` **Print studio: pick**: template thumbnails (station sign, table tent, business card, print-at-home sheet) in her branding.
- `S24` **Print studio: edit**: live preview with trim, bleed and safe-area lines; fields, colors, photo; short-link source; Check the QR; Download PDF; Share.
- `S25` **Settings**: sign-in (passkey list, recovery sheet, Test it), Lock HairLove after, My HairLove access, Export my data, Add to Home Screen card, business details.
- `S26` **Updating / Needs update**: the full-screen "Updating HairLove…" and the blocking Update now popup, side by side.

**Client side**
- `S27` **Public page** (`/janedoe`): hero photo, name, area, about, menu with "from" prices, portfolio grid, reviews, policies summary, Book, Lost your link?
- `S28` **Book 1: what**: who it's for (me / my child / several people, with Add another person), then service → size and length → add-ons, with running time and price range.
- `S29` **Book 2: hair**: "I'm bringing my hair / [stylist] provides it", how much to buy, photo of the packs or a link; current-hair photo slots (front, back, sides, edges); inspiration.
- `S30` **Book 3: when**: available times, name and phone (email optional), policies checkbox, Send request, then "Request sent; [stylist] will text you".
- `S31` **Client page: upcoming**, in two states:
  - **Link level:** a person switcher for families (me / each child); the next appointment for each person; location area (address shown only when released); prep, what to bring, deposit instructions; Add to my calendar, Subscribe; Ask to reschedule / Ask to cancel; Lock with Face ID.
  - **Minimal** (passkey enrolled, not unlocked): first name, next appointment date and time, Unlock with Face ID.
- `S32` **Client page: past visits**, in two states: link level (date, service, receipt) and unlocked (after photos, products, aftercare, receipt, Book this again).
- `S33` **Lost your link?**: phone or email, and the always-the-same reply.

**Owner** (built in a later prototype round, ahead of the platform release)
- `S34` **Owner: stylists**: renewals due, each stylist's status and access-until, and the shared email budget ("23 of 80 today", with the trend).
- `S35` **Owner: a stylist**: grant months (amount, method, date, months), grant history with void, usage, diagnostics, one-time reset link, pause / suspend / close.
- `S36` **Invite**: the owner's invite form, then the stylist's welcome → slug (`/janedoe`, with the "taken" suggestion) → Face ID setup → recovery sheet. One image with the steps side by side, or `S36a`–`S36d`.

**Prototype only**
- `S37` **Comment mode**: "tap anything" strip, an outlined element, the comment sheet, numbered dots, My comments with statuses.
- `S38` **Phone check**: each check with pass/fail.
- `S39` **Questions for Tiff**: one question per card, with answer choices or a text box.

## 18.4 The build rule
- **Once a mockup exists, it is not simplified.** Build every element, label, icon, color, font size, weight, spacing, radius, shadow, border, image crop and order in it, as closely as CSS and JS allow. No "cleaner version", no dropped sections, no merged cards, no swapped controls.
- Pick colors from the image (hex). Match fonts to the closest free font and vendor it (no CDN). Draw icons as SVG to match.
- Where an image can't be read (blurry text, an unclear state), where two mockups disagree, or where a mockup conflicts with this plan (e.g. an address shown before release, ChairSide branding), **ask Jen** and note it in `docs/design/questions.md`. Never decide alone.
- **Height rule:** at 390 px wide, every screen and state is at most 1600 px of scrolling, measured at the default text size. With enlarged text a screen may grow taller, but nothing may be clipped or hidden (§18.6). A Playwright test measures `document.scrollingElement.scrollHeight` on every screen and fails above 1600. If matching a mockup exactly would go over, that's a question for Jen, not a reason to trim.
- **Side-by-side check:** a script screenshots each screen at 390 px (2×) and places it next to its mockup in `docs/design/mockups/compare/`. Every visible difference is fixed or listed in `docs/design/questions.md`.
- Interactions the images can't show (taps, sheets, transitions) follow this plan.

## 18.5 The review artifact
- Publish the prototype as a **claude.ai artifact** titled **"HairLove Prototype (review)"**: a multi-file publish of the prototype folder, sample photos included. Read the artifact guide's pages topic before the first publish.
- Keep its URL in the repo's README and CLAUDE.md. Republish to the **same** artifact each round, never a new one.
- In the artifact, the switcher and every screen work with sample data. Comment mode is shown, but its Send says "Review copy: use the artifact's comments", because there's no Worker yet. Jen leaves notes as artifact comments, which the session reads and answers.
- Side-by-side images go with each round.
- When Jen says **approved**, the same build is deployed to `/prototype/`, with comment mode posting for real.

## 18.6 Accessibility and real devices
Every screen is checked for:
- **enlarged text** (iOS Larger Text, browser zoom to 200%) without clipped controls or hidden information;
- **contrast** for text, labels and controls, with WCAG AA as the target;
- **screen readers:** names for icon-only buttons, and sensible headings;
- **keyboard:** visible focus, and keyboard operation where it applies;
- **touch targets** of about 44 pt or larger;
- **validation messages** that say what's wrong and how to fix it;
- **status never shown by color alone** (consent badges, deposit status, holds).

Testing happens on Tiff's iPhone and on at least one lower-cost Android phone; a desktop emulator isn't enough. The rich visual design (§18.2) has to meet these checks too.
