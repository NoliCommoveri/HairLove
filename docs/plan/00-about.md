# 0. About the plan

This plan was written almost entirely by AI over many sessions. Jen, the developer and owner of this plan, has not read every line. The decisions here are the **current working plan, not commitments**. Expect Jen to change things as the work goes on, including things that read as decided.

Rules for sessions working from it:

- Follow the plan as written unless Jen says otherwise. Her instructions in a session take priority over the plan. When a decision changes, record it in `decisions.md` and update the plan file it belongs to in the same change, so the plan stays the single current description.
- Where the plan is unclear, contradicts itself or looks wrong, **ask Jen**. Don't quietly build a part you think is a mistake, and don't quietly "fix" it either.
- Items in §22 (Open decisions) have **working defaults** so work isn't blocked. Build so a default can change without a rewrite. Never present a default to Tiff as already decided.
- **Never invent Tiff's business values** (menu, times, prices, hair quantities, deposits, policies). Until she supplies them, use samples labeled "Sample".
- Write recommendations in the plan as recommendations, with alternatives where they exist. Avoid wording that makes a choice sound permanent.
- Anything marked **Deferred** or tied to a later release isn't built before that release. Its data may be modeled earlier, so adding it later needs no rework.

## People and terms
- **Jen**: developer and owner of this plan. She reviews each prototype build before Tiff sees it.
- **Tiff**: a stylist and HairLove's first user. She is also the **platform owner** (role `owner`) who sells access to other stylists.
- **Owner**: in `CLAUDE.md`, Jen as owner of the repo and the app. In the plan, the `owner` role is the platform owner in the app (Tiff, and Jen if she holds a second owner account).
- **Stylist**: anyone with a HairLove stylist account, Tiff included.
- **Client**: a stylist's client. Someone who sees two stylists is two separate client records; nothing is shared across stylists.
