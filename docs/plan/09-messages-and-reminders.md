# 9. Everyday messages and reminders: share buttons from her own phone

## 9.1 The buttons
- **Text:** an `sms:` link with the client's number and the message filled in. The separator differs by platform (`sms:+15551234567&body=…` on iOS, `?body=` on Android), so choose by platform, and check it in the phone check (§17.4).
- **Email:** a `mailto:` link with subject and body, for clients whose `contact_by` is email.
- **Share…:** the Web Share API (`navigator.share({ text, url })`) for anything without a single recipient, e.g. "openings this week", her booking link, a QR image.
- **Copy:** available on every message, as a last resort.
- When she returns to HairLove, a small **Sent it? Yes / Not yet** marks the Outbox item done or leaves it waiting.
- Clients see her real number, replies come to her, and there's no provider, cost or carrier registration. A separate business number would be a phone-plan choice, not an app feature.

## 9.2 Templates (she can edit the wording)
- **Client messages:** link (welcome + their link; from R3), confirmation (date, time, estimated length, location, prep, what to bring, deposit instructions), "photos of your hair, please", 48-hour prep reminder, running late, rescheduled, cancelled, aftercare, rebook nudge, "a slot opened" (cancellation list), deposit received, lost-link resend (from R3).
- **Owner messages:** invite, renewal reminder, reset link.
- **Placeholders:** `{first_name}` (the recipient), `{for_name}` (who the appointment is for; differs from the recipient when a guardian gets a message about a child), `{date}`, `{time}`, `{length}`, `{location}` (follows §7), `{link}`, `{deposit}`, `{prep}`, `{hair_needed}`.
- A filled-in sample is shown before anything goes out.

## 9.3 Reminders without the server sending anything
- **Calendar alerts on the client's phone** (from R3, on the client page): every confirmation includes **Add to my calendar**, an `.ics` with alarms 2 days and 2 hours before, her prep text, and the address only if released (§7). The client page also offers **Subscribe to my appointments**: a private `webcal:` feed per client with its own revocable token, which updates when she moves or cancels an appointment.
- **Her Outbox ("To send"):** Today shows what's due (new links, confirmations, 48-hour reminders for clients without the calendar (every client until R3), aftercare, rebook nudges, renewal reminders), each one tap away and grouped so a morning run takes a minute. Unsent items stay until she sends or skips them. Marketing texts only go to clients with `marketing_ok`.
- **Group messages** (e.g. "I'm out sick, all of today's clients") open one text per client in turn, with **Next client →**, because iOS won't reliably prefill a group text.
- **Her own alerts:** web push to her installed app for new requests, lost-link asks and holds about to expire. Each push opens the right screen.
