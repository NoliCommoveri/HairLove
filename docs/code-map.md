# Code map

| Path | What |
|---|---|
| `public/prototype/index.html` | The prototype's page; loads the stylesheets and `js/main.js` |
| `public/prototype/css/` | `base.css` fonts and colors (light and dark), `ui.css` shared components, `screens.css` per-screen layout, `client.css` the public page and booking |
| `public/prototype/fonts/`, `img/` | Vendored fonts (Crimson Pro, Lato); sample pictures cut from the guide images |
| `public/prototype/js/main.js` | Router (`#name`), redraw that keeps scroll and focus, the You are… button |
| `public/prototype/js/state.js`, `data.js`, `model.js` | Saved state (`proto:` keys), sample data built around today (payment methods included), balances, estimate, calendar checks and Checkout's method choices |
| `public/prototype/js/ui.js`, `icons.js`, `brand.js`, `fmt.js` | Helpers (esc, header, nav, panels, sheets, toasts), Lucide icons, the SVG wordmark, date and money formats |
| `public/prototype/js/booking.js` | Booking's rules: the draft, what each location offers, running estimate, times that fit, Send (request, hold, new clients) |
| `public/prototype/js/pick-photo.js` | A photo chosen on the device, made small enough to keep |
| `public/prototype/js/print-kit.js` | Print studio: sizes, layouts, the QR as paths, SVG preview, PDF, Check the QR |
| `public/prototype/vendor/` | Vendored pdf-lib, fontkit, qrcode-generator, jsQR (see its README) |
| `public/prototype/js/pages/` | One file per screen or sheet; `index.js` lists every screen by address; `affected.js` is the "These are booked" sheet; `times-sheet.js` is Edit times on an appointment; `client-archive.js` and `service-retire.js` are Archive / Restore for a client and Hide / Archive for a service; `public.js` is the public page, `book.js`, `book-hair.js` and `book-when.js` booking's steps, `book-parts.js` what they share |
| `public/prototype/js/version.js`, `updates.js` | The prototype's version; the "needs to update" popup for an old open copy |
| `public/prototype/js/feedback.js`, `comments.js`, `css/proto.css` | The feedback store's phone side (key, sending, answers kept until sent); comment mode, dots and threads |
| `public/prototype/js/question-list.js`, `passkey-test.js`, `sw.js` | The questions for Tiff; the Face ID test; the service worker for the test alert only |
| `public/prototype/css/access.css` | Room to tap, and text at 200% (§18.6) |
| `public/index.html`, `public/_headers` | The page at the root until the app exists; headers for the prototype |
| `wrangler.jsonc`, `worker/src/index.js` | Cloudflare's settings; the Worker's routes |
| `worker/src/ops.js`, `migrate.js`, `gate.js`, `migrations/` | `/ops`, and database updates that apply themselves |
| `worker/src/proto/` | `/api/proto/*`: keys and limits, comments and replies, pictures, passkey, photo and alert checks |
| `worker/src/lib/` | SQL splitting, small helpers, Web Push encryption (partly copied from Lifehack) |
| `tests/prototype.test.mjs` | Every screen at six phone widths, height rule, data-fb ids, flows, escaping (`node --test`) |
| `tests/booking.test.mjs` | The public page and booking: every step at six widths, sending, holds, blocked numbers, address, My page |
| `tests/worker.test.mjs`, `tests/worker-copies.test.mjs` | The Worker on Node's SQLite; the code copied from Lifehack hasn't drifted |
| `tests/review.test.mjs` | Comment mode, questions, phone check and owner screens, on the whole site with the Worker |
| `tests/helpers/` | Local servers (prototype alone, or the whole site), D1 on Node's SQLite, the Playwright loader |
| `tools/side-by-side.cjs` | Guide image next to the prototype screen, into `docs/design/mockups/compare/` (not committed); `node tools/side-by-side.cjs light|dark [ids…]` |

Planned: the app in `public/`, and its API in `worker/src/`.
