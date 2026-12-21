# 14. Platform: the Owner section and operations

## 14.1 Where it lives
- An **Owner** section inside the stylist app (a tab, or More → Owner), shown only for the `owner` role. One sign-in on the phone the owner already uses.
- It's separated on the **server**: routes are under `/api/owner/*`, each checks `role = owner`, and they read only account-level data.
- **Built early (R2):** account help, usage, diagnostics and the email panel, needed for Tiff's own account and for testing with sample stylists.
- **Platform release:** invites, access grants, renewals, access income, and grace and paused enforcement (§1.5).

## 14.2 What the owner can do
- **Invite a stylist** *(platform release)*: name + phone produces a one-time invite link (valid 7 days), sent with a share button. The stylist opens it, adds a passkey, picks a slug, saves a recovery sheet, and is in. The first grant (or a trial) is chosen when inviting.
- **Grant months** *(platform release)*: "Received $___ by ___ on ___ for __ months." Access runs from the **later** of today or the current `access_until`, so paying early never loses days. Each grant is a row; a mistake is voided and re-granted. A stylist's grant history works like a receipt list.
- **Renewals due** *(platform release)*: stylists whose access ends in the next 14 days, are in grace, or are paused, with **Grant months** and **Text a reminder** (a share button that includes the owner's payment handles).
- **Access income** *(platform release)*: totals by month with CSV export, kept apart from the hair-business books.
- **Usage per stylist:** photos stored, requests taken and security emails sent, against quotas, plus the platform-wide email panel (§10.2).
- **Diagnostics without content:** app version, last sync, failed-send counts and error codes per stylist.
- **Account help:** a one-time reset link (§3.3), change a stylist's phone, pause, suspend, or close an account.

## 14.3 What the owner never sees
- A stylist's clients, appointments, photos, forms or money. There is no "log in as".
- For support, the stylist shares her screen or a screenshot. Whether any support access should ever exist is an open decision. If it's added, it must be tied to a stated purpose, time-limited, recorded (who, why, when), and authorized by the stylist.

## 14.4 What a stylist sees about her access (platform release)
- Settings → **My HairLove access**: "Active until Mar 31, 2027", her grant history, and how to renew ("Pay Tiff at $tiffcash; access is added when she receives it").
- A banner and a push 14 days and 3 days before the end.
- After `access_until`: **grace** (default 7 days, full use, a banner), then **paused**:
  - the stylist app is read-only, with export;
  - the public page and client links stay up with online booking off (§6.3);
  - clients' calendar alerts and feeds keep working, and the Outbox still lists texts for appointments already confirmed.
- Data is never deleted because access ran out.

## 14.5 Suspension, closure and deletion
- **Suspended** (security): sessions end and the stylist can't sign in or reach business data until the owner lifts it. Public pages and client links are unaffected unless the owner also pauses booking. Suspending one stylist never affects another.
- **Stylist-initiated closure:** export first, then the account closes (public page and links off), and data is deleted or anonymized after 60 days.
- **Owner-initiated termination:** the same steps, with notice and the export offered.
- **Kept after deletion:** AccessGrant records (the owner's books) and the minimum needed for legal or operational reasons. The closure screen explains exactly what's kept. Never promise immediate deletion where something must be kept.

## 14.6 Export
- Available to a stylist at any time, and offered before closure: a zip with one JSON file per table (ids kept, so relationships survive), a photos folder, consent records, a README describing the format, and CSV views for spreadsheets.
- It covers clients, appointments, services and pricing, transactions, expenses, inventory and adjustments, forms and hair history, photos, and consent metadata.

## 14.7 Security incidents
A short written procedure, kept in the repo's `docs/`, covering:

- how a suspected account compromise is reported (to the owner, by text);
- suspending the account and revoking sessions, passkeys, client link tokens and feed tokens as needed;
- notifying affected stylists;
- recording the incident and fixes (the `Incident` table);
- assessing legal notification duties with qualified help.

The owner needs a **terms of service and a privacy policy**, written by someone qualified, before the first paying stylist. The app only links to them.

## 14.8 Support policy (before the first paying stylist)
A short written policy covering:
- what support is included;
- the channel for asking (e.g. a text to the owner);
- realistic response times;
- what a request should include;
- what the owner can diagnose without seeing client content (§14.2 diagnostics);
- what needs the developer.

Support requests are logged by category and time spent; frequent categories count as product feedback. Owner access to client content stays excluded (§14.3).

## 14.9 Continuity and shutdown (before the first paying stylist)
A written procedure covering:
- the notice given, where practical;
- how stylists get a final export, and how long exports stay available;
- what happens to public pages, booking, client links and calendar feeds;
- how stylists can tell their clients;
- what's kept, anonymized or deleted, and why;
- who carries it out if the owner can't.

Promise only what the business can actually support; no promise of indefinite service. The export (§14.6) must be documented well enough for another developer to follow, and a test must parse and reconcile it. A zip existing isn't proof of portability.
