# 10. Security email through Resend

Email is used **for security only**. The daily limit belongs to the whole Resend account, so **every stylist on the platform shares it**.

## 10.1 What may be emailed (the only callers of `sendSecurityEmail`)
| Kind | To | Triggered by | Limit |
|---|---|---|---|
| `verify_email` (6-digit code) | a stylist adding or changing her email | the signed-in stylist | 3 / stylist / day |
| `recovery_code` (6-digit code) | the stylist's verified email | "Email me a code" on the sign-in screen | 3 / stylist / day |
| `security_alert` | the stylist's verified email | new passkey added, recovery sheet used, owner reset used, email changed (sent to the **old** address), sign-in from a new device | 5 / stylist / day; repeats of one kind within an hour fold into one |
| `client_verify_email` (6-digit code) | a client's email on record | "Verify my email" on the client page | 2 / client / day |
| `client_link` | a client's **verified** email | "Lost your link?" (§3.7) | 1 / client / 24 h |

Confirmations, reminders, invites, renewals, marketing, aftercare and feedback are never emailed. A test lists the sender's callers and fails on any other.

## 10.2 Budget
- **Hard cap: 80 a day** (UTC day; confirm how Resend counts its day at build time), leaving headroom under Resend's free limit. Check current Resend limits when building.
- **Client kinds** (`client_verify_email` + `client_link`) may use at most 40 of the 80, so client requests can never use up a stylist's recovery code.
- **Per-trigger limits:**
  - "Lost your link?": 3 an hour per IP, plus Turnstile.
  - "Email me a code": 5 an hour per IP.
  - "Verify my email": 3 an hour per link.
- The counter and every limit are checked and incremented in **one D1 transaction** before Resend is called, so two requests racing at the cap can't both send.
- **Over a limit:** a client sees nothing different (lost link gives its usual reply and falls back to the Outbox). A stylist sees "Can't email a code right now; use your recovery sheet, or ask the owner."
- Each attempt is a row in `EmailSend`. The Owner section shows today's count, a 7-day and 30-day trend, refusals by kind, and a warning at 60. It states plainly that the budget is shared by all stylists.

## 10.3 Abuse cases it's built against
- A stranger types a client's phone ten times: at most one email a day, only to the verified address on record, never to the stranger; the replies look identical.
- A stranger types random emails: no matches, no sends, the same reply.
- A bot hammers "Email me a code" for a stylist: 3 a day for that stylist, 5 an hour per IP, and no flood (codes after the third aren't sent).
- One stylist's clients can't use up the platform's day: the 40-email client share, plus the per-client limits.

## 10.4 Setup
- A Resend account owned by the platform owner, with the sending domain verified (SPF and DKIM DNS records) for `hairlove.immotus.app`.
- The API key is a **Worker secret**, set in Cloudflare by the owner, never in the repo or chat. Local tests use a fake sender that records calls.
- If the key is missing or Resend is down, every flow still works through its fallback: the recovery sheet, the owner reset, or the stylist texting the link. Tests prove that an outage breaks no sign-in, recovery or client flow.
- Emails are plain text: short, with the code or link, plus "If this wasn't you, tell ___". No tracking pixels, no images.
- Raising the cap (a paid Resend plan or another provider) is the owner's decision; the Owner section links to a short how-to.
