# 3. Identity, sign-in and client access

## 3.1 Stylist sign-in: passkeys
- A passkey is a **server sign-in**: the Worker issues a challenge, the phone answers with Face ID, Touch ID or a fingerprint, and the Worker checks the signature against the stored public key. It doesn't use PRF.
- Use a small, audited WebAuthn verifier vendored into the Worker, or the Workers runtime's WebCrypto directly (ES256 and RS256). Challenges are single-use, so a replayed challenge is rejected.
- A stylist can have several passkeys. Settings → Sign-in lists them (name, created, last used) and can remove them. iCloud Keychain carries them to a new iPhone.
- **The sign-in screen:** **Sign in with Face ID** first, then **Use my recovery sheet**, then **Email me a code**.
- **Wrong recovery codes:** 5 free tries, then waits that double each time.
- **Passkeys must be tested on a real iPhone.** This is one of the prototype's jobs (§17.4).

## 3.2 Locking the app
- **Lock HairLove after:** 5 min, 30 min, 1 h, 4 h, or end of day.
- Unlocking asks for Face ID again (`userVerification: 'required'`). The server session itself lasts longer than the lock.

## 3.3 Stylist recovery, in order
1. **Another passkey** (synced or on another device).
2. **Recovery sheet.** After her first passkey, the stylist prints or saves a sheet with a long one-time code, written out and as a QR. The server stores only its hash. Using it signs her in once to add a new passkey, then issues a fresh sheet. Settings has **Test my recovery sheet**.
3. **Email me a code** (§10). With a verified email, she can get a 6-digit code that lets her add a new passkey. It's a code typed into the app, not a sign-in link, because on an iPhone a link in Mail opens in Safari rather than the Home Screen app, and the two don't share a sign-in. At most 3 a day per stylist. Over budget, the app tells her to use her recovery sheet.
4. **Owner reset.** The owner makes a one-time reset link in the Owner section and sends it with a share button. It expires in 24 hours, works once and is recorded. Tiff's own account is recovered by a second owner (§22) or by a sheet kept somewhere safe.

## 3.4 The client link is a bearer credential
- `/c/<token>`: a random token of at least 128 bits, **stored hashed**, and treated as a credential.
- **Anyone who has the URL can use it.** Texting it to a client's phone doesn't prove that the person opening it is the client, and the app can't detect forwarding. What the link alone can do is therefore limited (§3.5).
- The stylist sends the link by **texting it from her own phone** to the number on her record (§9). Until she does, a new client has only the "Request sent" page.
- **New link** (Rotate client link), on the client profile, is available to the stylist at any time, for example when a client says their link got shared. Only the stylist can rotate a link. Rotating:
  - replaces the token and ends every session on the old one;
  - revokes the calendar feed token and issues a new feed URL;
  - is recorded in ChangeLog.
  The screen explains what rotation cuts off and reminds her to text the new link. A page already open on the old link fails on its next request. Cached copies hold nothing sensitive (`no-store`, §3.5).
- **Tokens stay out of everything else.** A full link or feed token appears only in the URL itself: never in logs, analytics, error reports or diagnostics. Records keep only the hash, and screens show at most a short prefix.
- **What the client is told**, in plain words on the page and in the consent text:
  - the link is private and shouldn't be forwarded;
  - what the link alone can show and do, and what needs Lock with Face ID;
  - that holding the link isn't proof of who someone is.
  Nothing claims identity checking that the system doesn't do.
- **View as client:** the stylist gets a one-hour, read-only preview at link level. The authorization is an HMAC in the URL fragment, so it never reaches a server log. The preview sends nothing.
- Rate limits apply per link and per IP.

## 3.5 What each kind of client access can see
| Access | Shows |
|---|---|
| **Link level**: link only, client has **no** passkey | Upcoming appointments (date, time, estimated length, service, location area, address only once released under §7, prep, what to bring, deposit instructions); ask to reschedule or cancel (a request the stylist approves, §6.5); Book again (also a request); **upload** current-hair and hair-to-bring photos (upload only: earlier photos are not shown); receipts and balances; aftercare text; Add to my calendar and Subscribe. Past visits as a plain list: date, service, receipt. |
| **Minimal**: link only, client **has** a passkey | First name, next appointment date and time, and **Unlock with Face ID**. |
| **Unlocked**: link plus the client's passkey | Everything above, plus the hair profile, chemical history, allergies and sensitivities, patch tests, consultation answers, private photos (before/after, past uploads), full visit history, and dependents' full records. |

- These limits are enforced **on the server, in every output**: API responses, image URLs, cached responses, page source and metadata. Sensitive responses are sent `Cache-Control: no-store`, and the client service worker never caches them.
- A link-level client can still **fill in** consultation forms. Earlier answers are not shown back to them until the page is unlocked.
- At any level, someone holding a link can't change a confirmed appointment alone. Bookings, reschedules and cancellations from a link are requests the stylist approves (§6.5).
- A guardian's link covers her and her linked dependents, each at the guardian's access level (§3.9).
- Which items need unlocking, and whether past visits show at link level, are open decisions (§22). The table above is the working default.

## 3.6 Client passkeys
- **First passkey:** from the link, the client taps **Lock with Face ID** and enrolls a passkey on their phone. From then on, the link alone shows Minimal.
- **Another device:** only from an Unlocked session, with the current passkey checked again. Synced passkeys cover most phone replacements.
- **List and remove:** an Unlocked client sees their passkeys (name, created, last used) and can remove them. Removing the last one returns the link to Link level.
- **Lost every device:** the client asks the stylist, who knows them. The stylist uses **Reset client sign-in**, which revokes all of that client's passkeys, rotates the link and ends all sessions. She then texts the new link from her phone, and the client enrolls again. The reset is recorded in ChangeLog.
- **Holding a link is never enough** to add a passkey once one exists, remove a passkey, or change contact details.
- A credential belongs to exactly one identity for its whole life and is never moved to another.

## 3.7 Lost link
- The public page has **Lost your link?**, where someone types a phone number or email. The reply is always the same, whether or not they're a client: "If you're one of [stylist]'s clients, your link is on its way."
- If what they typed matches a client email that is **verified** (§3.8) and the email budget allows (§10), the server emails the link to that address.
- Otherwise, the stylist gets a push and a **Send link** item in her Outbox, which she texts to the number on *her* record.
- The link is never sent to a number or address typed into the form unless it's already on record and, for email, verified. A stranger's request never rotates the link.
- Rate limits and Turnstile apply (§10.2).

## 3.8 Client contact details
- Only the stylist changes a client's phone or email. The client asks ("my number changed"), the stylist updates it, and she texts the link to the new number. Each change is recorded in ChangeLog.
- **Verified client email:** from Link level or above, a client can tap **Verify my email**. This sends a 6-digit code (`client_verify_email`, §10) to the email on record, and the client types it into the page. Changing the email clears verification.
- **Preferences** (contact by text or email, marketing yes or no) are separate from identity. Changing a preference never changes a verified contact detail.

## 3.9 Families: one link for a parent and her children
A parent (a **guardian**) manages her own appointments and her children's through **her one link**. Each child under 18 is a **dependent**: a client record of their own (hair history, forms, photos, appointments), linked to one or more guardians.

**Who's who**
- A guardian is a client record. A parent who never gets her own hair done is still a client record, just without appointments of her own.
- **Two guardians** (e.g. both parents) each have their own link. Each sees the shared children, never the other guardian's own records.

**What her link shows and does**
- Everyone in her family: each person's upcoming appointments, labeled by name, and a person switcher for history, forms and photos.
- Book again, new requests, photo uploads and reschedule or cancel requests all start with **Who is this for?** (her, a child, or several of them).

**Several people in one visit**
- One request can include several people (**Add another person**), each with their own service, options and hair details.
- The estimator schedules them back to back as one block, held as one hold (§6.4).
- The stylist confirms, adjusts or declines each person's part. Each confirmed part becomes its own appointment, linked by `group_id`.

**Access**
- A guardian sees each linked dependent's records at her own access level (§3.5): link level for logistics, unlocked for hair history and photos. Her passkey unlocks her dependents' records too.
- Dependents never see each other's records or the guardian's own.

**Messages**
- Texts and reminders about a dependent go to the guardian marked `primary` for that child, worded for the parent ("Ava's appointment…", using `{for_name}`, §9.2).
- A calendar feed from a guardian's link includes her dependents' appointments.

**Forms and consent:** the guardian answers a minor's consultation forms (the minor template applies) and grants or withdraws photo consent for them (§13.1).

**Payments**
- Charges stay on each child's own appointment. Each payment records who paid (`paid_by_client_id`).
- The guardian's page and the stylist's family view show a combined family balance.

**New families from the public booking flow**
- The form asks who the request is for. A parent can add children (name, age group) to her request.
- Nothing is verified. The stylist confirms the relationship when she accepts the request, which creates the dependents and guardianships.

**Changes**
- **Removing a guardianship:** the stylist can remove one, for example when told a guardian should no longer have access. That guardian's view ends at once, and the removal is recorded in ChangeLog. The app doesn't judge custody questions; it follows the stylist's records.
- **Teens:** working default, dependents have no link of their own. Whether the stylist may give an older teen their own link, with guardians keeping their view, is an open decision.
- **Turning 18:** the stylist splits the dependent off with their own contact details and link. The former guardians' view of that person ends, and the split is recorded.

## 3.10 Blocked and deleted clients
- **Blocked:** the link can no longer book. It still shows past receipts.
- **Deletion:** a client can ask for deletion from their page, and the stylist gets the request. Deletion removes photos, form answers, notes and contact details, and turns the client into an anonymized record ("Deleted client #1234"). Charges and transactions (amounts, dates, methods) stay under the anonymized record for the stylist's books.
