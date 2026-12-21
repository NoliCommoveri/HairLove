# 2. Architecture

## 2.1 Shape
- **Cloud-first.** Live availability, holds that two clients can't both take, and uploads all need a server of record.
- **Front end:** a static PWA. Multi-page, ES modules, no build step, no CDN (libraries are vendored into the repo).
- **Server:** a Cloudflare Worker with
  - **D1** for records,
  - **R2** for photos,
  - **Turnstile** on public forms,
  - **Cron Triggers** for hold expiry, retention sweeps and building each day's "To send" list,
  - **Web Push** (VAPID) to the stylist's own installed app only.
- **Messages:** everyday messages go from the stylist's own phone through share buttons (§9). The only server-sent email is security email through Resend (§10).

## 2.2 Domain and routes
The app lives at **`hairlove.immotus.app`**.

| Route | Purpose |
|---|---|
| `/` | "HairLove: coming soon" until launch; later a short product page |
| `/<slug>` | A stylist's public page and portfolio |
| `/<slug>/book` | Booking flow scoped to that stylist |
| `/c/<token>` | A client's private link (§3.4) |
| `/q/<code>` | Short-link redirect, used by QR codes (§15.3) |
| `/app/` | Stylist app, including the Owner section |
| `/ops` | Operations page for Jen, signed in with the `OPS_TOKEN` secret: migrations and health (see `CLAUDE.md`) |
| `/api/` | API. Owner routes are under `/api/owner/*`, prototype routes under `/api/proto/*` |
| `/prototype/` | The clickable prototype (§17) |

**Slugs**
- A slug is the stylist's first and last name: lowercase letters and digits only, 3–40 characters (e.g. `janedoe`).
  - Accents are folded (`é` → `e`). Spaces, hyphens and apostrophes are dropped (`Mary-Kate O'Neal` → `marykateoneal`).
  - If the slug is taken, suggest one with the middle initial, then one with a number (`janedoe2`).
- The slug is suggested from the name on the invite. The stylist can edit it once during setup; after that, only the owner can change it.
- **Reserved slugs** are checked at setup and in a test, in any letter case: `app`, `api`, `c`, `q`, `book`, `owner`, `admin`, `proto`, `prototype`, `help`, `login`, `signin`, `privacy`, `terms`, `about`, `pricing`, `assets`, `static`, `sw.js`, `manifest`, `icons`, `well-known`, `ops`. Any new top-level path is added to this list in the same change.
- When a slug changes, the old one **redirects** (including `/<old>/book`) for one year, and nobody else can take it during that time. QR codes are unaffected because they point to `/q/<code>`. Client link tokens don't depend on the slug in any way.
- **A slug is never a credential.**

**Host-level settings**
- Passkeys use WebAuthn RP ID `hairlove.immotus.app` (the full subdomain, not `immotus.app`), so they're never shared with other immotus apps.
- The session cookie is host-only (no `Domain=`), with `Secure`, `HttpOnly` and `SameSite=Lax`. Other `immotus.app` subdomains must not set cookies for the parent domain.
- Security email is sent from a verified address on this subdomain, e.g. `security@hairlove.immotus.app`.

## 2.3 Tenancy and isolation
- Every table has `stylist_id`. Every query and change is scoped to the signed-in stylist, or, on client routes, to that client's own stylist and records.
- Scoping lives in **one data-access layer** that takes `stylist_id` from the session or from the server-resolved route. Route code never takes a stylist id from the request body or query.
- R2 photo keys are prefixed with `stylist_id`, and the prefix is checked on every read.
- Tests prove that no stylist can reach another stylist's data on any route, R2 included. Treat this as a security requirement, not a nice-to-have.
- Each stylist has their own slug, branding (logo, colors), menu, locations and clients.

## 2.4 Offline and sync (stylist app)
- **Readable offline:** today's and the next 7 days' appointments, the clients on them, the menu, and prep notes (a cached snapshot).
- **Draftable offline:** private notes, actual start and end times, draft payments and draft usage. Each shows **"Not sent yet"** until the server accepts it.
- **Server only, never shown as done while offline:** confirming or moving an appointment, creating or extending a hold, accepting a request, changing a client's access or contact details, and uploading or publishing photos.
- Every write carries an **idempotency key** (a UUID made on the device), so a retry never duplicates a payment or appointment.
- Every record carries a `version`. A draft based on an old version is a **conflict** that the stylist resolves; it never overwrites. An offline appointment change gets a fresh availability check when it's sent.
- The app shows an online/offline badge, an "N not sent" count, and a list of failed sends with the reason.

## 2.5 Forced updates
An older copy of the app must never keep running and save over newer data. This follows Lifehack's pattern; the source files are listed in §24.

- `APP_VERSION` lives in config, and the Worker answers `GET /api/version`.
- **On open, before sign-in:** if a newer version is out, show **Updating HairLove…** and load it.
- **While in use:** a full-screen popup, **HairLove needs to update**, with one button, **Update now**. Nothing behind it can be tapped.
- With no signal, the app opens as it is, read-only plus drafts (§2.4).
- Every write sends `appVersion`. The server answers **409 `update_needed`** to an older version, and the draft waits on the phone until the update, so nothing is lost.
- A script generates the service worker's file list and version, and a test fails if the script wasn't run.
- **iPhone install card:** iPhone Safari has no install prompt, so HairLove shows its own card: "Tap **Share**, then **Add to Home Screen**", with a picture. The card also explains that new-request alerts only work once HairLove is on the Home Screen (push needs iOS 16.4 or later and a Home Screen install).

## 2.6 Photos
- Photos are resized and compressed in the browser (about 1600 px) with **EXIF and GPS removed** before upload. They go to R2 through a signed upload URL.
- Every read is checked against the requester's permissions. Private images are served only through short-lived signed URLs issued to an authorized session.
- Only published portfolio images get public URLs (§13).
