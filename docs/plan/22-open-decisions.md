# 22. Open decisions
Each item has a working default so work can continue. Defaults are not decisions; ask the right person before treating one as final. "When" is the release that needs the answer.

**For Tiff: her business**

| # | Question | When | Working default |
|---|---|---|---|
| 1 | Her real menu: each service's sizes, lengths, times, prices, hair quantities, deposits | R1 | **None. Never invent; use labeled samples.** |
| 2 | Her real payment workflow: deposit amounts, which clients, split payments, refunds | R1 | The ledger supports all of these; amounts come from her |
| 3 | Which payment methods she uses, and how she confirms each one arrived | R1 | Entered by hand, labeled Recorded; Check my payments (§11.6) |
| 4 | Does the first release need tips, refunds, gift cards or write-offs? | R1 | Tips, refunds and write-offs yes; gift cards in R5 |
| 5 | Walk-ins, or appointment-only? | R1 | Walk-ins supported in manual entry |
| 6 | Which services need a consult before booking? | R1/R2 | A per-service setting, none preset |
| 7 | Is offline viewing plus drafts enough? | R1 | Yes (§2.4) |
| 8 | What's restricted at the salon vs. at home (services, hours, products)? | R1 | Configurable per location |
| 9 | What does she use today for appointments, payments and messages (to import or replace)? | R1 | No import built |
| 10 | Who else is an owner? | R1 | Jen holds a second owner account, for resets and usage |
| 11 | Show clients a price range before they request? | R2 | Yes |
| 12 | Exact times with a hold, up to 3 proposed times, or both? | R2 | Exact time with a hold |
| 13 | Does she travel to clients? | R2 | No mobile service |
| 14 | Print: which pieces first, logo and colors, one- or two-sided cards | R2 | Business card first, two-sided |
| 15 | HairLove branding on stylists' public pages | R2 | A small "Powered by HairLove" footer |
| 16 | Is the plum/violet/lavender/warm-ivory direction HairLove's brand? | P0 | Candidate only |
| 17 | Which photos and records to keep, and for how long | R3 | §13.3 table |
| 18 | Does she sell products outside appointments? | R4 | Retail off |
| 19 | What does her tax preparer need, and what accounting method does the business use? | R4 | Cash-basis exports; no tax treatment built in |
| 20 | The minimum report she needs to make business decisions, and which numbers can be estimates | R4 | The §11.4 reports |

**For Tiff: clients, families and privacy**

| # | Question | When | Working default |
|---|---|---|---|
| 21 | Is `/<slug>/book` the booking route? | P0 | Yes |
| 22 | What does a link alone show, including whether past visits appear? | P0/R3 | §3.5 table |
| 23 | Which client information needs a passkey? | P0/R3 | §3.5 Unlocked row |
| 24 | Which link actions work without a passkey, and can any be instant (cancel, reschedule, booking, uploads, receipts, calendar subscription)? | R3 | All allowed at link level; booking, reschedule and cancel are requests she approves (§6.5) |
| 25 | May clients use the portal indefinitely without a passkey? | R3 | Yes, at link level |
| 26 | Home-studio address release: on confirmation, on deposit, or a set time before? Do returning clients differ? | P0/R2 | 48 hours before a confirmed appointment; no difference for returning clients |
| 27 | Hold length and limits | R2 | §6.4: 24 h; 1 per visitor; 2 per IP; 3 per stylist from unknown visitors |
| 28 | Families: may one request cover several people, and may older teens have their own link? | R2/R3 | Group requests yes; no teen links (§3.9) |
| 29 | Can clients download their own photos and records? | R3 | Receipts downloadable; photos view-only |
| 30 | Inventory valuation method | R4 | Each lot's own unit cost |

**For Jen and Tiff: platform release (selling to other stylists)**

| # | Question | When | Working default |
|---|---|---|---|
| 31 | Selling: monthly price, multi-month discounts, trial length, grace days, what "paused" looks like to clients | Platform | Grace 7 days; paused as in §14.4 |
| 32 | Should owner support ever reach client content, or stay with diagnostics and screen sharing? | Platform | No access to content (§14.3) |
| 33 | What's kept when a stylist stops using HairLove? | Platform | Export, 60 days, then delete; grants kept (§14.5) |
| 34 | What support can Tiff offer other stylists without seeing their clients' information? | Platform | §14.8 policy, to be written |
| 35 | What notice and export period can HairLove promise if it shuts down? | Platform | Nothing promised until the §14.9 procedure is written |

**Required before the first paying stylist (not app features):** terms of service and a privacy policy written by someone qualified; an assessment of legal notification duties for incidents.

**For Jen**

| # | Question | When | Working default |
|---|---|---|---|
| 36 | Is the prototype the right size (57 screens, mocked up per phase, under a strict no-simplification rule), now that selling is deferred? | Before P0 build | As written, with owner screens moved to a later round, and a 12-image stylist design guide instead of a mockup per screen (decision 16) |
| 37 | Who can recover production access and run a restore if Jen is unavailable? | R1 | Not set; needed for `docs/operations.md` |
| 38 | Which real devices and assistive features are in acceptance testing? | P0 | Tiff's iPhone plus one lower-cost Android phone; the §18.6 checks |
| 39 | When does the pilot end and the platform release begin? | After R4 | Decided at the pilot review |
| 40 | Is mobile (going to the client) a third location type, with travel time and fees? | Platform | No: Public and Home only |
| 41 | When a stylist travels to another time zone, does her calendar stay in her business's zone or follow the phone? | R1 | Not set; ask Jen before the calendar is built |
