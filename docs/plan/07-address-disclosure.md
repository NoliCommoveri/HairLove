# 7. Home-studio address disclosure

## 7.1 One rule, enforced on the server
- Each location has one `address_release` setting: `public`, `on_confirm`, `on_deposit`, or `hours_before` (N hours before a confirmed appointment).
- A `public` location (salon, suite, shop) starts as `public`. A `home` location starts as `hours_before` 48 (open decision, §22).
- **Switching a location between Public and Home** while visits are booked lists them first; the switch applies to them too, and messages already sent keep what they said (Jen, Dec 21 2026).
- **Before release, only `public_area` shows.** That holds in every state: requested, adjusted, awaiting client, expired, declined, withdrawn, and confirmed but not yet eligible.

## 7.2 Every channel follows the same rule
At the moment each output is generated, one server function decides whether the address may be included. That function governs:

- client page responses and page source;
- confirmation, reminder and reschedule message templates (`{location}` fills with the area until release);
- `.ics` attachments;
- the private calendar feed (the address appears only once released; the feed updates then);
- downloadable appointment summaries and receipts.

A downloaded `.ics` can't be taken back, so a file made before release says "Address appears on your client page and calendar feed before your appointment" in place of the address. Rescheduling, cancelling or changing location re-runs the rule. A cancelled appointment never adds the address to anything new.

Calendar feeds are fetched by the client's calendar provider (e.g. Google), whose servers keep a copy. The consent text says so, and the feed token can be revoked.
