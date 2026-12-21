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
| `public/prototype/js/pages/` | One file per screen or sheet; `index.js` lists every screen by address; `affected.js` is the "These are booked" sheet; `client-archive.js` and `service-retire.js` are Archive / Restore for a client and Hide / Archive for a service; `public.js` is the public page, `book.js`, `book-hair.js` and `book-when.js` booking's steps, `book-parts.js` what they share |
| `tests/prototype.test.mjs` | Every screen at six phone widths, height rule, data-fb ids, flows, escaping (`node --test`) |
| `tests/booking.test.mjs` | The public page and booking: every step at six widths, sending, holds, blocked numbers, address, My page |
| `tests/helpers/` | Local server for the prototype and the Playwright loader |
| `tools/side-by-side.cjs` | Guide image next to the prototype screen, into `docs/design/mockups/compare/` (not committed); `node tools/side-by-side.cjs light|dark [ids…]` |

Planned: `public/` (the app), `worker/src/` (the Worker; migrations in `worker/src/migrations/`).
