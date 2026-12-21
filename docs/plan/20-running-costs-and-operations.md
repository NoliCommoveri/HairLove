# 20. Running costs and operations

Check current pricing at build time; these are expectations, not quotes.

| Item | Expectation | Note |
|---|---|---|
| Domain | ~$10–20/yr | |
| Cloudflare Workers, D1, R2, Turnstile, Cron | likely free tier, or Workers Paid ~$5/mo if limits are hit | R2 has no egress fees; watch stored GB |
| SMS | none | the stylist's own phone sends texts |
| Email (Resend free plan) | $0 within its daily and monthly limits | security only; needs SPF/DKIM records |
| Web Push | free (VAPID) | iPhone: only once installed to the Home Screen |
| Card payments (later) | processor % + fixed fee per charge | |
| Prototype | served by the app's Worker, plus D1, free tier | |

- **Tiff pays hosting for every stylist she sells to.** Per-stylist usage and quotas show in the Owner section, so one heavy user can't run up her bill. Price access to cover it.
- From the platform release, a usage page in the stylist app (photos stored, requests this month), with a warning near free-tier limits.
- **Backups:** a nightly D1 export plus an R2 manifest. A restore drill (§20.2) is part of R1's done list and is repeated each release.
- A push that couldn't be delivered shows as a banner in the app. Unsent Outbox items show on Today.
- Operational logs contain no tokens, codes, message bodies or contact details.

## 20.1 Operations runbook
`docs/operations.md` must be short enough to follow under stress, and written so that a competent person other than Jen can follow it with the right account access. It covers:
- where the repository, Cloudflare account, domain and DNS, and Resend account are managed; who controls each; how access to each is recovered;
- how to tell there's an outage, and how to check provider status;
- how to roll back or disable a faulty release;
- how to restore records and photos into a clean environment and check the result (§20.2);
- how to rotate an exposed secret and revoke sessions, passkeys and tokens;
- how to contact affected stylists, and where incident records are kept (§14.7);
- which steps need the developer and which the platform owner can do.

It never contains passwords, recovery codes, API keys or other secrets. It says where they're kept and how they're recovered. Who can act if Jen is unavailable is an open decision.

## 20.2 Restore acceptance
A successful backup job doesn't prove the data can be recovered. The drill restores into a clean environment, and the result must pass:
- stylist sign-in;
- tenant isolation;
- retrieving appointments;
- client link access levels, families included;
- photo authorization;
- intact relationships between records (appointments ↔ clients ↔ transactions ↔ photos).
