# 17. The prototype

## 17.1 Purpose
The prototype answers whether Tiff can comfortably:

- process a booking request;
- schedule, adjust and complete an appointment;
- record split payments and understand balances;
- find hair history before a service;
- manage stock and record a purchase;
- publish services and receive a booking request;
- understand and use the client link, including both access levels and a parent managing her children.

It also proves on a real iPhone: passkeys, photo upload, PDF download, share buttons and calendar files. It stays lightweight. Simulated payments, messages, email and security actions are **labeled as simulated** so nobody mistakes them for the real thing. Don't build production-grade infrastructure just to support prototype feedback, unless that infrastructure is itself what's being tested.

## 17.2 Hosting
- It's online for Tiff while the review rounds go on (Jen, Dec 21 2026), at **`https://hairlove.immotus.app/prototype/`**, served by the same Worker as the real app. Cloudflare builds and deploys it from `main` on every push, like the app.
- `prototype` is a reserved slug (§2.2), so `/prototype/` can't clash with a stylist. Other casings (e.g. `/Prototype`) redirect to `/prototype/`.
- **Kept apart from the real app on the same host:**
  - its service worker has **scope `/prototype/`**, and the app's service worker never caches `/prototype/`;
  - its storage keys are prefixed `proto:`, and its sample data lives in its own IndexedDB database;
  - its endpoints are under **`/api/proto/`** only, and the real API never answers prototype requests (or the reverse);
  - its own manifest (`/prototype/manifest.webmanifest`, name "HairLove Prototype", `start_url` and `scope` `/prototype/`), so a Home Screen copy is a separate icon from the real app.
- Built for Tiff's iPhone: safe areas, inputs of 16 px or larger so Safari doesn't zoom, no `100vh` traps. On a computer it shows as a phone-width column.
- It uses the same forced update as the app (§2.5), so a Home Screen copy is never stale.
- The only back end is the feedback store (§17.5) and the Phone check's passkey, photo and test-alert endpoints (§17.4).

## 17.3 What's in it
- A **"You are…" switcher:** Tiff the stylist, a new client, a returning client, a parent booking for her children, and *Tiff the owner* (the R2 owner screens: account help, usage, diagnostics, email budget). *A stylist being invited* and the owner's selling screens are added in a later round, ahead of the platform release.
- Every screen in §18.3 for the phases mocked up so far, with sample data. The sample menu is labeled "Sample: tell me yours", so Tiff's corrections arrive as comments.
- **Questions for Tiff:** the Tiff items from §22, one per card, with her answers saved as feedback. Questions about working from home start "If you were to start performing hair services from your home,…". The first asks how she sets her prices; her real menu comes later, from a photo or screenshot. The ones about client sign-in and client pages (22–25, 29) are left out for now (Jen, Dec 21 2026).

## 17.4 Phone check
A **Phone check** screen that Tiff runs once. Each result is posted to the feedback store:

- **Face ID passkey:** create a passkey and sign in through `/api/proto/passkey`, using real WebAuthn on the real domain. The user is named **"HairLove prototype test"** so she can recognize it in her iPhone's Passwords app; the check tells her she can delete it once the real app is out.
- Home Screen install state; push permission and a test push (only once it's on the Home Screen).
- Camera and photo-picker upload; the Worker reports whether GPS was removed.
- Safe-area insets; whether the keyboard covers inputs; date and time pickers.
- Downloading and opening a print PDF; the share sheet.
- **Share buttons:** `sms:` opens Messages to the right person with the text filled in; `mailto:` opens Mail; Web Share opens the share sheet. Adding an `.ics` with alarms to the iPhone calendar, and subscribing to a calendar feed, join with the client link in R3.
- The check is run once more on a lower-cost Android phone, for the Android paths (`sms:` separator, share sheet, camera, PDF).

## 17.5 Comment mode and the feedback store
**Comment mode**
- A floating **💬** button (bottom corner, above the home indicator) toggles it. When on, a strip says "Comment mode: tap anything". Taps don't navigate: they're caught in the capture phase, and the tapped element is outlined.
- A bottom sheet offers a text box, **Add a picture** (e.g. a screenshot, or a photo of a real price list), **Send**, and **Comment on this whole screen**.
- **Each comment stores:** `id`, `proto_version`, `screen` (route), `hat` (who she was), `target` (the nearest `data-fb` id, e.g. `booking.hair.bring-toggle`, plus a CSS path and up to 80 characters of the element's text), tap position within the element (%), viewport, device (user agent), `text`, `photo_key`, `author` (asked once, then remembered), `created_at`, and on the developer side `status` (open / planned / fixed / won't-do / question back), `reply`, `fixed_in`.
- Open comments show as **numbered dots** on their elements; tapping one opens the thread, and she can reply. **My comments** lists them all with status ("Fixed in 0.4: take a look").
- Every meaningful element carries a stable `data-fb` id, and a test fails if a button, input or card lacks one.

**Feedback store**
- A Worker + D1 (`proto_feedback`, `proto_replies`, `proto_photos`). Pictures are small JPEGs kept in D1, up to 500, so there's no R2 to set up.
- Both keys are made on the first request and shown only on `/ops`.
- **Writing:** Tiff's link contains a long random key (`?k=…`). It's remembered on first open and required on every POST. Rate-limited.
- **Reading:** `GET /api/proto/feedback?status=open&format=md` with an admin key header returns markdown grouped by screen and element, with picture links. A session needs the host allowed on its network and the admin key saved as a network secret on the session environment, never pasted in chat.
- **Answering:** `POST /api/proto/feedback/<id>` with `{ status, reply, fixed_in }`.
- Comment mode may later ship in the real app behind a beta setting, for the first paying stylists.

## 17.6 One feedback round
1. Tiff clicks through and comments.
2. A session pulls the open comments and sorts them into plan changes (which update the plan file they belong to) and prototype fixes.
3. The session fixes, bumps the version and pushes (auto-deploy).
4. It marks each comment with a reply and `fixed_in`.
5. Tiff's iPhone updates on next open, and she sees "Fixed in 0.x" on her dots.

## 17.7 From prototype to app
Early rounds use a hand-built prototype. Once R1 starts, the prototype is built **from the real app's code** by a script (the real theme, icons and core logic, plus sample data and comment mode), as Lifehack does (§24), so the two can't drift apart.
