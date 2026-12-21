# 1. Goal and scope

## 1.1 Goal
Build the smallest reliable system that makes Tiff's business easier to run, then grow it based on how she actually uses it. The four core ideas:

1. A persistent, secure **personal client link**.
2. A **time estimator** that learns from real durations but never changes the menu on its own.
3. One workflow: **hair sourcing → prep → appointment → product usage → payment → aftercare and rebook**.
4. Reports that show **which services and locations actually make money**.

## 1.2 Tiff's business
Tiff does hair as a side business. She rents a chair at a salon and also works from a home studio. Her services: relaxers and perms; installs (sew-ins, wigs, quick weaves); braids, twists, locs and natural styles. Sometimes she supplies the hair and products; sometimes the client brings their own. She needs:

- appointments, client records, inventory and money in one place;
- a public page that brings in clients and takes booking **requests** (she confirms each one);
- a **personal link for each client**, where they request appointments, say whether they're bringing hair (photos or links), upload current-hair photos and see their visits;
- an **estimator** that blocks out time, which she adjusts from experience before confirming.

## 1.3 Three experiences, kept separate
1. **Stylist app** (`/app/`): each stylist's own business operations.
2. **Public pages and client portal**: a stylist's public page and booking flow, plus each client's private link.
3. **Platform owner section**: inside the stylist app, shown only to the `owner` role, and separated on the server (§14). Early releases use it only for account help and usage; selling features wait for the platform release (§1.5).

Each has its own routes and server-side permission checks. Hiding something in the interface never counts as the check.

## 1.4 Out of scope
- Salons where several stylists share one calendar.
- Self-serve stylist sign-up, and card billing for access.
- An SMS provider, and any routine email. The server sends no messages to clients except the security emails in §10.
- Medical or safety judgments about services. The app records history and cautions but doesn't certify that a service is safe.
- Licensing, permits and insurance. These are questions for Tiff, not features.

## 1.5 Selling HairLove to other stylists is a later goal
Selling access to other stylists comes **after release, once Tiff has used HairLove herself for a while** (the pilot review, §19). The first releases don't aim at it. Every release must still keep that goal reachable without tearing code down or adding workarounds.

**Built from the start**, because these are cheap now and expensive to retrofit:
- `stylist_id` on every table, and the single scoped data-access layer (§2.3);
- slug-based public routes (§2.2);
- stylist accounts with roles (Tiff, and Jen if she's a second owner, as `owner`);
- per-stylist settings, branding, templates and payment handles;
- platform-wide email budgeting (§10);
- the documented export format (§14.6);
- tenant-isolation tests run with at least two sample stylists.

**Never hard-coded:** Tiff's name, slug, payment handles, colors or business rules. "Tiff" appears only in sample data and in this plan.

**Deferred to the platform release** (§19): invites, access grants and renewals, grace and paused enforcement, access income, quota enforcement, the support policy, the shutdown procedure, and the legal documents. Their tables and status fields may exist earlier, but no screens or enforcement are built for them.

What would justify moving any of this earlier: Jen's decision at the pilot review.
