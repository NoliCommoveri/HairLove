# 6. Public page and booking

## 6.1 Public page (`/<slug>`)
Hero photo, name, area, about, menu with "from" prices, portfolio (from R3; consented photos only, §13), reviews (from R5, §16), policies summary, **Book**, and **Lost your link?**. It also has a link-in-bio-friendly layout and an Open Graph image. She sets the hero photo, about and policies (one per line) on **My page** in More (S56; Jen, Dec 21 2026).

## 6.2 Booking flow (`/<slug>/book`)
- **Steps:** location (no choice when she has one; only what's offered there shows after it) → "Have you been to [stylist] before?" → who it's for (me, my child, or several people; §3.9) → service → size and length → add-ons (with running time and price range); then hair (bringing, or provided if she has **I provide hair** on in Settings; how much to buy, only when she has set a number for that size and length; photos or links); current-hair photo slots (front, back, sides, edges); inspiration; consultation forms, optional for everyone, behind **Add answers**; then times, name, phone, email (optional), policies checkbox; then **Send request** → "Request sent; [stylist] will text you".
- **How the stylist is resolved:** the server resolves the slug, including old slugs that redirect, to a `stylist_id`. Every booking API call goes through the slug-scoped public routes, and the server ignores any stylist id in the request body.
- Only that stylist's public services, prices, policies and availability load.
- The server revalidates availability, eligibility (service ↔ location, consult rules, blocked numbers) and the hold when the request is submitted.
- **Progress:** a purple bar in three sections, without labels (Jen, Dec 21 2026).
- **Consult first:** a service that needs a consult shows a "Consult first" tag and is requested as usual, with a time; the request is marked **Needs consult** (Jen, Dec 21 2026).
- **New or returning:** the client's own answer sets the time and tags she sees; the stylist's records, by phone number, decide what the stylist sees (Jen, Dec 21 2026). If that makes the visit longer and the time no longer fits, she's asked to choose another.
- **A blocked number** gets "[business name] can't take this request online." and nothing reaches the stylist (Jen, Dec 21 2026).
- **Someone new** (the client, or a person she's booking for) joins the stylist's Clients when the request is confirmed (§3.9).
- **Photo consent** isn't asked for in the prototype's booking; it comes with photo consent in R3 (Jen, Dec 21 2026).
- Attribution (`/q/` source, referral or promo codes) is stored with the request and never grants anything.
- Turnstile and rate limits apply. Every online request stays **unconfirmed until the stylist accepts it**, because no phone or email is verified at that point. The hold rules (§6.4) limit how much of her calendar requests can tie up, and she can block a number.

## 6.3 When a stylist's access is paused (platform release)
The public page and client links stay up. Online booking turns off ("Not taking online requests right now; message ___").

## 6.4 Holds
A hold reserves the stylist's time at one location (setup + service + cleanup) for a submitted request, so two people can't be confirmed into the same time. The limits below are working defaults (§22).

**Creating holds**
- A hold is created only when a request with an **exact time** is submitted. Requests that propose several times hold nothing, and neither do abandoned (never submitted) requests.
- A hold expires **24 hours** after submission. A new or repeated request never extends it.

**Limits**
- **Per visitor:** one active hold per phone number or client link. A family request counts as one. A new request from the same visitor replaces the earlier hold, and overlapping requests from the same visitor are refused.
- **Per IP:** at most 2 active holds. This is loose on purpose, because households and salons share networks; Turnstile does the main filtering.
- **Per stylist, from unknown visitors:** at most 3 active holds from people who aren't existing clients. Beyond that, a request is still accepted but **not held**, and her inbox marks it "Not held". A flood of fake requests can therefore tie up at most 3 slots until they expire or she clears them.

**Releasing and reviewing**
- A hold is released on expiry, decline, withdrawal, replacement, or confirmation (which turns it into the appointment). The reason is recorded each time.
- **While she reviews:** if the hold expires first, the request stays. Confirm rechecks availability; if the time is gone, she goes to Adjust time.
- **Adjust time:** releases the old hold and creates one for the new time. The request then waits for the client to accept before the new hold expires.
- **Her view:** held slots show dashed on the calendar with their expiry, each with **Release hold** and **Block this number**.
- **Measured during the pilot:** abandoned requests, expired holds, and holds she cleared by hand.

Don't claim that spam can't block her calendar until the concurrency and abuse tests in §21 pass.

## 6.5 Changes requested from a client link
- Someone holding a link can't change a confirmed appointment alone. From a link, **Ask to reschedule** and **Ask to cancel** create an `AppointmentChange` request. The stylist approves or declines it from her inbox (with a push), and the appointment stays as it is until then.
- A reschedule request proposes new times and holds them under §6.4.
- Cancellation policy (deposit forfeit, late-cancel window) is applied at approval, based on when the request was made.
- Whether any change can ever be instant from a link is an open decision.
