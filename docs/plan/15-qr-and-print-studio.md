# 15. QR and print studio

## 15.1 What a stylist can make
- **Station sign:** 5×7 or 8.5×11 for a frame at her chair. A big QR, "Scan to book with [name]", her handle, and the short link written out.
- **Table tent / counter card:** 4×6.
- **Business cards:** US 3.5×2 in, one or two sides. The QR is at least about 0.8 in (2 cm) with a white quiet zone.
- **Print at home:** a letter sheet of 10 cards (Avery 8371 layout) or 4 small signs.
- Templates come in a few styles (photo background, solid color, minimal) with her logo, colors, a photo of her work, name, services line, handle and optional phone. A live preview shows trim, bleed and safe area.

## 15.2 The PDF
- Made **in the browser** with a vendored PDF library (e.g. `pdf-lib`, MIT) and embedded OFL fonts.
- The QR is drawn as **vector paths** (the Lifehack `qrSvg` approach, with its vendored `qrcode-generator`; §24), never as an image.
- Each template has trim size + bleed + safe area. A business card is about 3.62×2.12 in with bleed; **check Vistaprint's current spec at build time**. Backgrounds run to the bleed, text stays inside the safe area, and photos are checked for 300 dpi at print size, with a warning if lower.
- One page per side, named for upload (e.g. `Tiff-card-front-back.pdf`). Colors are RGB, with a note that printed colors can shift slightly. **Download** and **Share** (iPhone share sheet → Files or Vistaprint's upload).
- **Check the QR** decodes the generated QR on the phone (BarcodeDetector where available, otherwise the vendored reader) and confirms it opens her page.

## 15.3 Short links and where clients come from
- The QR encodes `hairlove.immotus.app/q/<code>`, which redirects. Printed pieces keep working through slug, page or domain changes, because only the destination changes.
- Each design gets its own code, so requests and reports show "Came from: business card". Only a count per code is kept; there's no tracking of who scanned.
- Every stylist gets the same studio with their own branding and links.
