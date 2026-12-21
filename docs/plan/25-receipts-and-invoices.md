# 25. Receipts and invoices

A **receipt** shows money a client paid. An **invoice** shows money a client still owes. Both are built from the ledger (§11.1), made into a PDF on the phone, and sent or printed from the phone's share sheet. The server makes and sends nothing (`CLAUDE.md` §9).

Borrowed from KennelOS's invoice and receipt (§24 of its guide; files in §24 here). Open questions are in §25.9; nothing below that depends on one is settled until Jen answers.

## 25.1 What each one shows
- **Receipt:** one or more recorded payments (deposit, payment, tip, refund, gift-card redemption), each with its date, method and amount, and what it paid toward (the visit's service, hair, add-ons, discount). Totals: paid, and the balance still owed on the visit if any. Who paid (`paid_by_client_id`) and who the visit was for (`client_id`) both show when they differ, as with a guardian paying for a child (§3.9).
- **Invoice** (Jen, Dec 21 2026): for both a deposit before a visit (§11.2) and a balance still owed after one (§11.1). Each line with its amount and when it's due. Then the payment box: her payment handles (§11.2).
- **Header on both** (Jen, Dec 21 2026): her business name, logo, phone, email and website from Settings' business details (S25; email and website optional, left off when blank), the document's number and date, and the client's name.
- **Her note** (Jen, Dec 21 2026): one optional note in Settings' business details, printed at the bottom of every receipt and invoice. Blank by default; nothing prints until she writes it.
- **Address:** a location's address appears only as the address-release rule allows (§7); otherwise its area only, as on the client page.
- **Never on either:** hair history, consultation answers, notes, photos, or anything the client link can't show at link level (§3.5).
- Amounts are what she recorded. Nothing on a receipt says a payment was verified (§11.1).
- **A voided payment** (Jen, Dec 21 2026): a receipt it's on keeps the line, marked **Voided**, and its totals leave it out. The corrected payment goes on a new receipt.

## 25.2 One document, two renderers
- One function builds the document as plain text: header, lines, totals, payment box. The on-screen page and the PDF both draw that one model, so they can't disagree. A test fails if the page draws a part the PDF doesn't.
- The PDF is drawn with **jsPDF**, vendored into the repo (no CDN, `CLAUDE.md` §6), loaded only when a PDF is made, and precached so it works offline. US Letter. The standard PDF fonts cover Latin-1 only, so text goes through a mapping (curly quotes, dashes) before drawing; a name in another script is drawn as typed where the font allows.
- Every typed value is escaped (`esc()`) on the page; the PDF draws text, not HTML.

## 25.3 Making, printing and sending the PDF (Jen, Dec 21 2026)
- **Printing goes through the share sheet, not the browser's Print.** Print doesn't open reliably from an iPhone home-screen app, so the page's button is **Share PDF**: it hands the file to the iPhone share sheet, where Print, Messages, Mail and Save to Files are.
- **Sending is the same step:** in the share sheet she picks Messages or Mail, the PDF is attached, and she chooses the client there. The client's number and email aren't filled in for her: the share sheet takes a file or a prefilled message, not both.
- **On the client page too** (§25.4): a client opens and shares their own receipts the same way.
- Where a device can't share files (most computers), the button is **Download PDF**.
- iPhone only opens the share sheet straight from a tap. So the PDF is made as soon as the document is drawn, and the tap only hands it over. If the phone still refuses, the page asks for another tap.
- File name: her business name, the kind and the number, e.g. `Sample-Studio-receipt-R-0012.pdf`.

## 25.4 On the client page
Clients see both receipts and invoices (Jen, Dec 21 2026), at link level and unlocked (§3.5: "receipts and balances"); the minimal level shows neither until unlocked.
- **Upcoming** (S31): a deposit still owed shows its invoice on that appointment.
- **Past visits** (S32): each visit's receipts, and its invoice while a balance is still owed.
- Each opens the same document as S54, with **Share PDF**, made on the client's own phone from what the page already shows.
- A guardian's page lists them for each person, labeled by person (§3.9).
- A blocked link still shows past receipts (§3.10).

## 25.5 Numbers and what's stored
- Each document gets a number when it's first made, counting up per stylist: `R-0001` for receipts, `I-0001` for invoices. Numbers are never reused.
- **Document** row: `id`, `stylist_id`, `kind` (receipt / invoice), `number`, `client_id`, `appointment_id?`, `transaction_ids` (receipts), `issued_at`. The amounts aren't stored on it: they come from the ledger each time it's drawn.
- No PDF is stored on the server or in R2.

## 25.6 Where she makes them
- **Checkout (S10):** after Finish, **Receipt** opens that visit's receipt, payments already chosen.
- **Appointment (S09)** with a balance or a deposit still owed: **Invoice** opens its invoice.
- **Client (S12):** past receipts and invoices, with **Share PDF** on each.
- **Receipt / invoice (S54):** the drawn document, with Share PDF (or Download PDF) and Back. Before it's drawn she can untick payments or lines to leave off.

## 25.7 Release
R3, with the client page (Jen, Dec 21 2026). Nothing of this is in R1 or R2, or in the MVP prototype rounds; its screens are mocked up in the round before R3 (§19).

## 25.8 Tests
- The document model: receipt totals match the ledger, a guardian-paid visit names both people, a voided payment and its correction, a refund, a deposit applied once (§11.1's example).
- Address rule: an unreleased home-studio address never appears in the model, page or PDF.
- Link level: the client page's receipt has nothing beyond §3.5.
- Tenancy: one stylist's documents can't be read by another's routes (§2.3).
- The page and the PDF draw the same parts; Latin-1 mapping; numbering never repeats.
- Any file copied from KennelOS (e.g. its share step) keeps a test that fails when the copies drift (`CLAUDE.md` §6).

## 25.9 Open questions for Jen
Asked one at a time; each answer goes here and in `decisions.md`.

1. After Share PDF, does it ask "Sent it? Yes / Not yet" like messages (§9.1), or nothing?
