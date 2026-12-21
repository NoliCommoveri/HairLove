# 5. Scheduling and the estimator

## 5.1 Estimate
```
minutes = base_minutes + Σ option.minutes + Σ addon.minutes
        + (new client ? consult_buffer : 0)
        + (not arriving prepped ? prep_minutes : 0)
        + per-client adjustment (her factor, default 0)
block   = setup + minutes + cleanup   (location-specific)
```
Clients see a **range** ("about 6–7 hours") and a price range. Hair costs extra unless the client brings it. Whether to show prices before a request is an open decision.

## 5.2 Learning
- She taps **Start** and **Done**, or edits the times afterwards.
- For each service and option combination, the app shows estimated vs. actual time ("last 5 took 6h10–7h05; the menu says 6h"), with a one-tap **Update menu time**.
- The menu never changes on its own.

## 5.3 Request review
- She sees the estimate, photos, her notes and the latest form answers.
- Her actions: **Confirm**; **Adjust time** (if it no longer fits, the client is offered the nearest times that do); **Adjust price** (with a note); **Needs consult first**; **Decline** (with the reason the client sees).
- Holds follow §6.4.

## 5.4 Constraints
The same checks apply to online requests, manual entries, drag-and-drop and offline changes when they're sent:

- location availability and open hours;
- blocks (meals, breaks, personal time);
- setup and cleanup turnaround;
- `max_hours_per_day` and `max_consecutive_hours`;
- service ↔ location and facility;
- holds;
- no slot that runs past the end of the working day (offered as "starts by X" instead).

For her own manual entries and walk-ins she may **override** a warning, with the reason recorded in ChangeLog. Clients never can. Long services can be split into two linked appointments. Travel time and fees exist only if a mobile type is added (§22 #40).
