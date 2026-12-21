# 21. Tests to require

**Pure logic (`node --test`)**
- Estimator; slot finder (every §5.4 rule); hold expiry; ledger balances; §11 report definitions; inventory math.

**Payments**
- Split across methods; partial payment and remaining balance; deposit applied once and not counted again when the balance is collected.
- Full and partial refund; correction = void + new row with history intact.
- A payment with no appointment; a retried send doesn't duplicate.
- Payments are labeled Recorded, never verified. A write-off closes a balance without a cash entry. Marking payments checked never changes amounts.
- A guardian's payment toward a child's appointment records both people and updates the family balance.

**Finance and inventory**
- A purchase updates cash flow and stock and creates exactly one expense.
- Consuming stock updates quantity and consumed cost without creating a second cash record.
- Service and location profitability never include inventory purchases.
- Every report states its basis and date range, flags missing data that changes a figure, and opens each figure to its source records.
- Several variants of one product; partial use of an opened lot; actual ≠ expected; transfer between locations; waste, expiry and counts.
- Archived products stay in history and leave selection lists.

**Client access and identity**
- A link-only session can't retrieve hair history, form answers, private photos or their URLs, in API responses, page source or cache.
- For a client with a passkey, the link alone returns only the Minimal view.
- A client passkey unlocks only that client's records (and their dependents').
- Link possession can't add or remove a passkey once one exists, and can't change contact details.
- An old link is dead after rotation; Reset client sign-in revokes every passkey and session.
- Client A can't read client B on any route; a guardian sees only linked dependents; dependents can't see each other.
- "Lost your link?" gives the same reply for strangers and clients, never reveals whether a record exists, emails only a verified address on record, and otherwise texts only the number on record.
- A credential can't be moved to another identity.
- Rotating a link ends old sessions and revokes the old feed URL. A page already open on the old link fails on its next request.
- Full link and feed tokens never appear in logs, analytics, error reports or diagnostics.
- From a link, reschedule and cancel create requests; the appointment doesn't change until the stylist approves.

**Families**
- A guardian's link shows her own and each linked dependent's appointments, and nothing of any unlinked client.
- A dependent never sees a sibling's or the guardian's own records. A second guardian never sees the first guardian's own records.
- The guardian's passkey unlocks her dependents' records; the link alone doesn't.
- Removing a guardianship ends that guardian's view at once; turning 18 ends it after the split.
- Messages about a dependent go to the primary guardian.
- A family request becomes linked appointments, each confirmable separately, under one hold.

**Address disclosure**
- An unreleased home address is absent from page source, API responses, `.ics` files, calendar feeds, message templates and downloadable summaries.
- Rescheduling, cancelling or changing location re-runs the rule.
- Public and home locations each follow their own setting.
- A stylist has 1 to 3 locations; a fourth is refused, and only her own locations appear on any screen, form or page.

**Booking and routing**
- A booking request stays attached to the stylist from its slug.
- Changing a stylist id in the browser can't submit against another stylist's availability.
- An old slug redirects (page and `/book`); a slug change doesn't affect client links; QR short links keep working.
- Reserved slugs are refused in any letter case.

**Holds**
- No visitor exceeds the §6.4 limits, and a repeated request never extends a hold.
- A flood of requests from unknown visitors holds at most the per-stylist cap; the rest arrive marked "Not held".
- Expired, declined, withdrawn and replaced holds release the slot. Abandoned (unsubmitted) requests hold nothing.
- Confirming after a hold expired rechecks availability.

**Photos and consent**
- Private photos need authorization; withdrawn consent removes the photo from public pages.
- A minor's photo can't be published without guardian consent.
- A private upload never becomes public without consent and her choice.

**Scheduling and sync**
- Two clients request the same slot at once: one wins. An expired hold releases the slot.
- A manual move into a conflict warns, and an override is logged.
- A stale offline draft conflicts instead of overwriting. "Confirmed" never shows before the server accepts it.

**Platform**
- A stylist can't read another stylist's anything (every route, plus R2 keys).
- Owner routes return account-level data only.
- A grant extends from the later of today or `access_until`; a voided grant shortens access.
- Status moves active → grace → paused on schedule; paused keeps data, public page and reminders but turns booking off.
- A suspended stylist can't sign in or reach business data, and suspending one stylist doesn't affect another.
- An invite works once and expires; Tiff's comped account never expires.
- Export produces the documented format and reconciles to report totals; closure follows the documented retention and deletion steps.

**Updates and sign-in**
- A write from an older `appVersion` gets 409 and the draft survives until the update; the service-worker file list test.
- A passkey sign-in verifies the signature and rejects a replayed challenge.
- A recovery sheet works once and is replaced; wrong recovery codes wait longer each time.
- An owner reset link works once, expires in 24 h and is recorded.

**Email**
- Sends stop at the daily cap, the client share, and each per-recipient, per-stylist, per-IP and per-kind limit; the refused flow falls back without an error a client can see.
- The same lost-link request repeated 10 times sends at most one email a day.
- Two sends racing at the cap don't both go (one D1 transaction).
- A Resend failure or a missing key falls back, and sign-in, recovery and client flows still work.
- Only the §10.1 kinds can call the sender (a test lists its callers).
- Logs and EmailSend hold no address, code or body.

**Messages**
- Templates fill every placeholder (no `{name}` left behind).
- `sms:` and `mailto:` links are well-formed for iOS and Android.
- Times, "today", hold expiry, reminders and report days follow the stylist's time zone (decision 71): tested late in the evening, when it's already tomorrow in UTC, and across both daylight saving changes.
- `.ics` has the right time zone and alarms; the feed updates on a move and drops a cancellation.
- Nothing on the server sends texts, and nothing sends email except §10.

**Print**
- The PDF has the exact trim + bleed size; the QR is vector and at least the minimum size; it decodes to the short link (decoded in the test); text stays inside the safe area.

**Operations**
- A restore drill passes every §20.2 check.
- Unsent Outbox items are visible.
- Logs contain no tokens, codes or personal information.

**Prototype**
- Every button, input and card has a `data-fb` id.
- Every screen is at most 1600 px tall at 390 px wide, at the default text size.

**Accessibility and devices**
- Automated contrast and accessible-name checks on every screen (e.g. axe in Playwright).
- Each screen at 200% text with nothing clipped or hidden.
- A manual checklist confirms that no status is shown by color alone.
- The phone check passes on Tiff's iPhone and on one lower-cost Android phone.

**Playwright smoke test**
A new client requests at `/<slug>/book` → Tiff adds 90 minutes → it no longer fits → the client re-picks → confirmed → **Text the link** opens a correct `sms:` link → the client page shows Add to my calendar, and the address appears only once released.
