# HairLove: brief for ChatGPT (style board + 39 MVP mockups)

Paste this whole page into ChatGPT. Stylist screens aren't mocked any more: they follow the design guide (`mockup-notes.md`, decision 16). Use this only for screens Jen still wants mocked.

## The product
**HairLove** is a phone web app. A hair stylist (**Tiff**, first) runs her business in it: calendar, booking requests, clients, checkout and messages. Her clients book through it. Copy speaks to the person reading it as "you".

- The name is **HairLove** only. No "ChairSide" name, logo or art anywhere.
- **Feel:** distinctive and rich. Not the plain same-in-every-app look (identical flat cards, one font, one accent color).
- **Color direction (a candidate, not yet approved by Tiff):** deep plum, violet, lavender and warm ivory.
- **Fonts:** free fonts only (Google Fonts or similar), named exactly.

## Step 1: the style board (`00-style.png`) — make this first
One image showing:
1. The HairLove logo and wordmark.
2. Every color with its **hex value** and its job (background, surface, text, muted text, primary, secondary, accent, success, warning, danger, border), in **light and dark**.
3. Type: font names, and size / weight / line height for each level (page title, section heading, body, label, small, number/price).
4. Buttons: primary, secondary, quiet, danger, icon-only; normal, pressed, disabled.
5. Form fields: text, phone, stepper, select, checkbox, radio, toggle, segmented tabs, chips; with an error message.
6. Cards, list rows, badges (status with a word or icon, never color alone), bottom sheet, popup, toast.
7. Bottom navigation and top bar, with the icon set (line style, size, stroke).
8. Corner radii, borders, shadows, spacing scale, and how photos are cropped and framed.

## Step 2: every screen image
- iPhone portrait, **390 pt wide**, exported at 2× (**780 px**).
- The **whole scrolling page**, no taller than **1600 pt** (3200 px). If a list runs longer, show the first items and **See more**.
- Status bar and home-indicator areas shown.
- Real-looking sample text, no lorem ipsum. **Every price, time and amount is labeled "Sample"**: none of Tiff's real values exist yet.
- Popups and bottom sheets: their own image over a dimmed screen.
- A screen with two states: one image side by side, or separate images (`S31a`, `S31b`).
- Use the style board exactly: same colors, fonts, buttons and icons on every screen.
- **File name** = screen id + short name, e.g. `S04-request-detail.png`.

## Rules every screen follows
- **Plain, direct, adult copy.** No "Yay!", "Oops!" or cute lines. Short labels ("Cost:", "per").
- **No explanatory sentences on the page.** Headings, labels, buttons, counts, empty states and short errors only. Help sits behind a small **ⓘ**.
- Nothing says data was synced, copied, archived or moved.
- **A home-studio address is never shown** to clients before it's released: show the area only.
- Status (deposit, hold, sent, consent) always has a word or icon, not just a color.
- Touch targets about 44 pt; text contrast WCAG AA.

## The 39 screens

**Every round (prototype only)**
- `S00` **You are…**: role switcher, a line about each role, prototype version. Roles: Tiff the stylist; a new client; a parent booking for her children; Tiff the owner.
- `S37` **Comment mode**: "tap anything" strip, an outlined element, the comment sheet, numbered dots, My comments with statuses.
- `S38` **Phone check**: each check with pass/fail.
- `S39` **Questions for Tiff**: one question per card, with answer choices or a text box.

**Stylist app: R1**
- `S01` **Sign in**: HairLove logo, Sign in with Face ID, Use my recovery sheet, Email me a code; and the locked state (Unlock with Face ID).
- `S02` **Today**: date; today's appointments by location (time, client, service, hair source, deposit status); requests waiting (count), To send (count), Not sent (count), Running late; bottom navigation.
- `S06` **Calendar: week**: 7 days, colored by location, blocks shaded, holds dashed.
- `S07` **Calendar: day**: hour grid with appointments, blocks and buffers, a "now" line, **+**; holds dashed with expiry, Release hold, Block this number.
- `S08` **New appointment**: client picker, Preset picker, service / options / add-ons, location, start time, estimated length, hair source, a conflict warning with Override (reason).
- `S09` **Appointment**: client, services, the chemical-safety panel (for chemical services), prep checklist, hair to bring (with photo), notes, Start / Done, actual times, money panel, Text: running late.
- `S10` **Checkout**: charges (service, hair, add-ons, discount), tip, deposit already received, balance; split payment rows (method, amount, who paid), each labeled Recorded; Finish.
- `S11` **Clients**: search; filters (All / Overdue for touch-up / New / Balance due); rows with last visit and next appointment.
- `S12` **Client profile**: summary (visits, total spent, typical return, balance, next), family (guardians or children, family balance), history, Edit.
- `S13` **Client hair & forms**: hair profile, chemical history with dates, patch tests, allergies, dated form answers.
- `S16` **Menu**: services by category with time and "from" price; + Service.
- `S17` **Service editor**: name, category, base minutes, price; size × length grid (+minutes, +price, +hair packs); add-ons; prep and aftercare; deposit; consult rule; chemical flag; allowed locations.
- `S18` **Locations & hours**: each location (salon / home), hours, setup and cleanup minutes, recurring blocks, address release rule.
- `S25` **Settings**: sign-in (passkey list, recovery sheet, Test it), Lock HairLove after, Export my data, Add to Home Screen card, business details.
- `S26` **Updating / Needs update**: full-screen "Updating HairLove…" and the blocking Update now popup, side by side.
- `S40` **First sign-in setup**: add a passkey with Face ID → recovery sheet (code written out and as a QR, Print, Save) → Test my recovery sheet.
- `S41` **Recover access**: Use my recovery sheet (type or scan the code; the wait after wrong codes), then add a new passkey and get a fresh sheet; an owner reset link opened; Email me a code with the 6-digit code entry, and the over-budget message.
- `S42` **Client editor**: name, phone, email, contact by, marketing yes/no, pronouns, birthday, referred by, tags, status (incl. Blocked), minor; family: add a child or guardian, primary guardian, remove a guardianship, split off at 18.
- `S43` **Consultation form**: a built-in form (new client, chemical, install, braiding, big change, minor) filled in for a client, with the date and who answered, plus her follow-up notes.
- `S44` **Record a payment** (sheet): deposit or payment outside checkout (method, amount, who paid), refund, void and re-enter, write-off; each labeled Recorded.
- `S45` **Not sent**: online/offline badge, the "N not sent" list with reasons, a conflict to resolve (yours vs. the newer version).
- `S46` **Time vs. menu**: per service and option combination, menu time vs. actual times ("last 5 took 6h10–7h05; the menu says 6h"), **Update menu time**.

**Stylist app: R2**
- `S03` **Requests**: pending request cards (client, new or returning, service + size/length, estimate, requested times, "came from", photo thumbnails, hold expiry or "Not held"). A family request shows each person.
- `S04` **Request detail**: client photos (current hair, hair to bring, inspiration); hair source and amount; form answers; chemical-safety panel when relevant; estimate breakdown (base + options + add-ons + buffers); price range; her notes; Confirm / Adjust time / Adjust price / Needs consult / Decline.
- `S05` **Adjust time** (sheet): minutes stepper, new end time, and the "doesn't fit anymore" state with the nearest 3 times that do.
- `S14` **To send**: grouped items (confirmations, 48-hour reminders, aftercare, rebook nudges) with Text / Email / Share / Copy, the "Sent it? Yes / Not yet" state, and a group message stepping through clients with **Next client →**.
- `S15` **Message templates**: list of kinds; one template open with placeholder chips and a live sample.
- `S23` **Print studio: pick**: template thumbnails (station sign, table tent, business card, print-at-home sheet) in her branding.
- `S24` **Print studio: edit**: live preview with trim, bleed and safe-area lines; fields, colors, photo; short-link source; Check the QR; Download PDF; Share.

**Client side: R2**
- `S27` **Public page** (`/janedoe`): hero photo, name, area, about, menu with "from" prices, policies summary, Book. No portfolio, no reviews.
- `S28` **Book 1: what**: who it's for (me / my child / several people, with Add another person), then service → size and length → add-ons, with running time and price range.
- `S29` **Book 2: hair**: "I'm bringing my hair / [stylist] provides it", how much to buy, photo of the packs or a link; current-hair photo slots (front, back, sides, edges); inspiration.
- `S30` **Book 3: when**: available times, name and phone (email optional), policies checkbox, Send request, then "Request sent; [stylist] will text you".

**Owner: R2** (the owner never sees a stylist's clients, appointments, photos or money)
- `S34` **Owner: stylists**: each stylist's status, and the shared email budget ("23 of 80 today", with the trend, refusals by kind).
- `S35` **Owner: a stylist**: usage, diagnostics, one-time reset link, change phone, pause / suspend / close.

Count: 4 + 22 + 7 + 4 + 2 = 39.
