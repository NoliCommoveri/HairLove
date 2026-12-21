# 24. Reference code
Read-only references. Borrow patterns, not wholesale code.

**Lifehack** (`git clone https://github.com/NoliCommoveri/lifehack`)
- **Forced update:** `public/js/screens/install.js` (`isNewer`, `needsUpdate`, `getUpdate`, `forceUpdate`, `updatingHtml`, `updatePopupHtml`, `updateBlocks`); `public/js/app.js:78` (taps blocked while an update is due); `worker/src/index.js` (`GET /api/version`, `olderApp`, the 409s); `tools/build-sw.mjs`; `tests/install.test.js`.
- **Sign-in experience:** `public/js/core/unlock.js` (the Face ID-first flow and `pinWait`). Don't carry over its PRF and local-encryption parts (`crypto.js` `prfWrappingKey`): HairLove's passkeys are a server sign-in.
- **Recovery sheet and QR:** `public/js/screens/setup.js`, `public/js/qr.js` (`qrSvg`, vendored `qrcode-generator`).
- **Phone check:** `check.html`.
- **Prototype built from app code:** `public/prototype/build.mjs`.
- **Side-by-side mockup check:** `tools/side-by-side.cjs`.

**KennelOS** (attach `nolicommoveri/kennelos` read-only)
- **Invoice and receipt** (§25): `shared/assets/invoiceDoc.js` (one model), `invoicePdf.js` (jsPDF drawing, `pdfText`), `invoice.js` (the page), `pdfShare.js` (Share PDF, else Download PDF), `invoiceGenerator.js` (picking lines); its guide's §24.
- **Payment methods** (§26): `shared/data/payMethods.js` (methods per kind of payment, link checks, labels).
- **Client link pattern** (its waitlist family pages): `cloud/src/familyPages.js`, `cloud/src/familyActions.js`, `cloud/src/waitlist.js` (`previewStatusPage`), `cloud/src/ratelimit.js`, `cloud/public/family/`.
