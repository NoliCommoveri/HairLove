# Vendored libraries (no CDN, CLAUDE.md §6)

| File | Library | Version | License | Used by |
|---|---|---|---|---|
| `pdf-lib.esm.min.js` | pdf-lib | 1.17.1 | MIT (`pdf-lib.LICENSE.md`) | Print studio: Download PDF and Share (§15.2) |
| `qrcode.js` | qrcode-generator (Kazuhiko Arase) | 1.4.4 | MIT (header in the file) | Print studio: the QR, drawn as vector paths (§15.2) |
| `jsQR.js` | jsQR | 1.4.0 | Apache-2.0 (`jsQR.LICENSE`) | Print studio: Check the QR where the phone has no BarcodeDetector (§15.2) |
| `fontkit.umd.min.js` | @pdf-lib/fontkit | 1.1.1 | MIT (per its package.json) | Print studio: the app's fonts in the PDF (§15.2) |

Copied unchanged from the npm packages.
