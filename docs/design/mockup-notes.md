# Mockup notes for the prototype build

What the build adds to, or changes from, each mockup. The mockups show **where and how** things are displayed; their sample names, dates, times and amounts are not the prototype's data (Jen, Dec 21 2026). The prototype uses its own consistent sample data, with Tiff's business values labeled "Sample".

Everything a mockup shows is still built (§18.4) unless a note below says otherwise. Items marked **Ask Jen** are in `questions.md` and aren't built until she answers.

## Every stylist screen
- Explanatory sentences in a mockup are left out (CLAUDE.md §5). Listed per screen below.
- Business values (service lengths, prices, deposits) are labeled "Sample".
- **Ask Jen:** the tagline "Look good. Feel confident. Come back for more." in the header.
- **Ask Jen:** the bottom navigation tabs (mockups show Home / Calendar / Clients / Checkout / Settings; no way to reach Requests or To send). The plan doesn't name them.
- **Ask Jen:** the bell with a count and the profile photo in the header (not in the plan).

## S00 You are…
- Build the "Owner" card as **Tiff the owner**, with a line about the owner screens (stylists, usage, email budget). "Manage your business" is wrong: the owner never sees a stylist's business (CLAUDE.md §9).
- "Welcome back!" breaks the plain-copy rule (CLAUDE.md §5). **Ask Jen** for the heading.

## S01 Sign in
- Add the **locked state**: Unlock with Face ID (§3.2).
- **Ask Jen:** "Need help signing in? ⓘ" and the "or" divider (not in the plan).

## S02 Today
- Group today's appointments **by location** (mockup shows a location chip per row).
- The tab shown as "Home" is the **Today** screen. Tab label: see the navigation question.

## S03 Requests
Add to each card:
- service **size and length**;
- the **price estimate** (range) beside the time estimate;
- the **requested times** (more than one when the client gave several);
- **"came from"**;
- **photo thumbnails** of the client's hair (current hair, hair to bring, inspiration), not a portrait;
- **hold expiry** or **"Not held"**.

Also:
- The badge is **New** or **Returning**. "Pending" isn't one of them.
- Show one **family request** card with each person.
- Leave out "Requested times are not confirmed until approved." (explanatory).

## S04 Request detail
Add:
- **client photos** in three groups: current hair, hair to bring, inspiration;
- **hair source and amount**;
- **form answers**;
- the **chemical-safety panel** when the service is chemical (show one in the prototype);
- the **estimate breakdown** (base + options + add-ons + buffers) and the **price range**;
- **her notes** (the mockup's "Add a Note" opens this).

Buttons are **Confirm / Adjust time / Adjust price / Needs consult / Decline** (mockup: Approve Request / Propose New Time / Decline Request). Keep the mockup's look: the three-button row plus the others in the same style.

Keep "Check for Conflicts" with its result and View Schedule.

## S05 Adjust time
- No mockup yet. Built from the plan once it exists.

## S06 Calendar: week
- Show **all 7 days** with appointments in their own columns (mockup fills only one day).
- Color appointments **by location**, with a key.
- **Blocks are shaded**, not dashed. The mockup's dashed "Lunch Break" becomes a shaded block.
- **Holds are dashed** (R2): show at least one.
- Keep the Week / Day switch, the day strip and **+**. **Ask Jen:** the count tiles under the grid (they repeat Today).

## S07 Calendar: day
- No mockup yet. Built from the plan once it exists (hour grid, blocks, buffers, "now" line, **+**, dashed holds with expiry, Release hold, Block this number).

## S08 New appointment
Add:
- a **client picker** (search) when no client is chosen; "Change Client" opens it;
- the **Preset picker**;
- service **options (size × length) and add-ons**;
- **estimated length** from the estimator. The end time follows from it and stays editable;
- the **conflict warning with Override (reason)**.

Change:
- The **Deposit** Paid / Pending / Not Paid switch shows the deposit's status as recorded. Recording one opens **Record a payment** (S44), labeled Recorded (§11.1). It is not a toggle that marks money received.

## S09 Appointment
Add:
- **services** with options and add-ons;
- the **chemical-safety panel** for chemical services (§8.4);
- **prep checklist**;
- **hair to bring** with photo;
- **Start / Done** and **actual times**;
- the **money panel** sentence (§11.1);
- **Text: running late** (R2).

Change:
- The **Client Reminders** toggle goes: the server sends no texts (CLAUDE.md §9). Confirmations and reminders appear in **To send**.
- Cancel Appointment is not the main filled button; Edit is.
- Keep Appointment History, View Profile, Location, Hair Source, Deposit and Notes as shown.

## Screens not on the list
- **Edit Appointment:** build as S08 opened with the appointment filled in, not as its own screen.
- **Ask Jen:** **Reschedule Appointment** and **Cancel Appointment** (stylist side). They aren't among the 39, and they aren't built until she answers.
  - If she keeps Reschedule: drop "Duration will update automatically." and the "Important" box (explanatory).
  - If she keeps Cancel: drop the "Good to know" box (explanatory, and says history is kept), and apply the cancellation policy (deposit forfeit, late-cancel window, §6.5).
