# 4. Data model (first cut)

**Conventions**
- Ids are UUIDs. Date-only fields are `YYYY-MM-DD`. Times are stored in UTC alongside the stylist's `time_zone`.
- **Every time and date shown or worked out is in the stylist's own time zone, read from her device** (Jen, Dec 21 2026), never UTC: the calendar, open hours, Today, booking times, holds, messages, reminders, calendar files, receipts, and the start and end of a day, week or month in reports. The device's zone is a named one (such as `America/Chicago`), so daylight saving time is handled.
- Records are archived, not deleted, except in the client deletion flow (§3.10) and account closure (§14.5).
- Every mutable record has `version`, `created_at` and `updated_at`, and every table has `stylist_id` (§2.3).

**Business setup**
- **Stylist:** `name`, `business_name`, `time_zone`, `hero_photo`, `bio`, `policies`, `provides_hair` (bool, off by default), `deposit_rules`, `public_slug`, `max_hours_per_day`, `max_consecutive_hours`.
- **Location:** each stylist has **1 to 3**, in any mix of types (Jen, Dec 21 2026). `name`, `kind` (`public` / `home`), `address` (private), `public_area`, `arrival_notes`, `address_release` (`public` / `on_confirm` / `on_deposit` / `hours_before`), `release_hours_before`, `facilities` (e.g. `sink`, `dryer`), `open_hours`, `setup_minutes`, `cleanup_minutes`.
- **AvailabilityRule:** weekday, start and end, location, effective dates.
- **Block:** one-off or recurring (meals, breaks, personal commitments, vacation, salon closed).

**Menu**
- **Service:** `name`, `category`, `description`, `base_minutes`, `price_from`, `needs_consult` (`never` / `new_client` / `always`), `consult_form_id`, `requires_facility`, `allowed_location_ids`, `hair_needed` (none / optional / required), `hair_qty` (packs, for a service with no sizes or lengths; blank = no number), `prep_instructions`, `aftercare`, `rebook_after_days`, `deposit_amount`, `chemical` (bool, drives §8.4), `public`, `active`.
- **OptionGroup / Option** (size, length…): `+minutes`, `+price`, and `hair_qty`: the full number of packs for each size and length together, set by the stylist; blank = no number.
- **AddOn:** `+minutes`, `+price`, optional expected usage.
- **UsageTemplate:** expected product variants and quantities per service, option and add-on.
- **Preset:** a saved combination (service + options + add-ons + hair source), e.g. "Medium knotless, waist, boho curls, Tiff supplies hair". It fills in the form, and everything stays editable per appointment.

**Clients**
- **Client:** `name`, `phone`, `email?`, `email_verified_at`, `contact_by` (`text` / `email`), `marketing_ok`, `link_sent_at`, `pronouns?`, `birthday?`, `referred_by_client_id`, `tags`, `private_notes`, `status` (new / regular / blocked / closed), `is_minor`, `link_token_hash`, `link_rotated_at`, `calendar_feed_token_hash`.
- **Guardianship:** `guardian_client_id`, `dependent_client_id`, `primary` (bool: gets messages about this child), `created_at`, `ended_at`.
- **FormTemplate:** built in per category (new client, chemical, install, braiding, big change, minor). A drag-and-drop form builder waits until Tiff asks for one.
- **FormResponse:** dated and never overwritten. Holds the answers, who answered, and the stylist-only follow-up notes. The current hair profile is *read from* the latest responses plus her notes, so the history of chemicals, allergies and patch tests survives.
- **Photo:** `client_id`, optional `appointment_id` / `request_id`, `kind` (current hair: front, back, sides, edges, scalp; hair to bring; inspiration; before; after; portfolio), `r2_key`, `uploaded_by`, `retention_class`, `delete_after`.
- **Consent:** `client_id`, `scope` (`store` / `public_use`), `photo_ids` or a named group, `granted_at`, `method` (checkbox, in person), `granted_by` (the client or guardian), `withdrawn_at`.

**Identity and credentials**
- **PasskeyCredential:** `stylist_id` (tenant), `identity_kind` (`stylist` / `client`), `identity_id` (a stylist account or client id, fixed at creation), `credential_id` (unique), `public_key`, `sign_count`, `name` ("Tiff's iPhone"), `created_at`, `last_used_at`, `revoked_at`.
- **RecoverySheet:** `stylist_id`, `code_hash`, `made_at`, `used_at`.
- **Session:** `identity_kind`, `identity_id`, `access` (for clients: `link` / `minimal` / `unlocked`), `created_at`, `expires_at`, `revoked_at`.

**Booking and appointments**
- **BookingRequest:** `for_client_id` (or new-person fields), `requested_by_client_id` (the guardian, when booking for a child), `group_id` (several people in one visit), chosen service, options, add-ons or preset, `hair_source` and hair details, links and photos, inspiration, `requested_start` or `preferred_slots[]`, `estimate_minutes`, `estimate_price_low/high`, `hold_id`, `source_code` (attribution), `status` (requested / adjusted-awaiting-client / confirmed / declined / expired / withdrawn), `decline_reason`, `stylist_note`, `policies_agreed_at`.
- **Hold:** `start`, `end`, `location_id`, `request_id` or `group_id`, `holder_key` (a hash of the requester's phone or link, for per-visitor limits), `known_client` (bool), `expires_at`, `released_at`, `release_reason` (expired / declined / withdrawn / confirmed / replaced / cleared by stylist). Held time can't be booked by anyone else; the server checks this in one transaction (§6.4).
- **Appointment:** client, location, `start`, `planned_minutes`, buffers, `source` (online request / stylist / walk-in), `group_id` (people booked together), `items` (a snapshot of services, options and add-ons with their prices at booking), `hair_source`, `status` (confirmed / in-progress / done / no-show / cancelled-client / cancelled-stylist), `actual_start`, `actual_end`, `notes`, `next_visit_suggested_on`. **No money fields:** the balance is computed (§11).
- **AppointmentChange:** `appointment_id`, `kind` (reschedule / cancel / location change), `requested_by` (client / stylist), `requested_by_client_id`, `status` (requested / approved / declined / applied), `from`, `to`, `reason`, `at`.

**Messages and email**
- **MessageTemplate:** `kind` (§9.2) and `text` with placeholders, per stylist.
- **OutboxItem:** `client_id` (who it's about), `to_client_id` (who it goes to: the client, or a dependent's primary guardian), `kind`, `due_at`, `opened_at` (she tapped it, which opened Messages or Mail), `done_at` (she marked it sent), `skipped_at`. The app can't know whether a text was actually sent, only that she opened it.
- **EmailSend:** `day` (UTC), `kind`, `stylist_id`, `recipient_hash` (never the address), `trigger`, `status` (sent / refused-budget / refused-limit / failed), `at`. No bodies, addresses or codes.

**Money** (§11)
- **Charge:** what's owed. `appointment_id?` / `sale_id?`, `kind` (service, add-on, hair, product, discount [negative], fee), `amount`, `label`.
- **Transaction:** the ledger (§11.1).
- **Expense:** date, amount, `category`, `suggested_tax_line` (editable, a suggestion only), `location_id`, `vendor`, receipt photo, `recurring_rule` (chair rent), `purchase_id?`.
- **PaymentMethod** (§26.5): `kind`, `handle`, `instructions`, `on`, `position`; a Transaction's `method` points to one.
- **Document** (receipt or invoice, §25.5): `kind`, `number`, `client_id`, `appointment_id?`, `transaction_ids`, `issued_at`. Amounts come from the ledger each time.
- **MileageTrip** (optional).

**Inventory** (§12): **Product**, **Variant**, **StockLot**, **StockMove**, **Purchase**, **Usage**, and **Sale** (only if retail is on).

**Platform** (§14, §15)
- **StylistAccount:** `name`, `phone`, `email?`, `email_verified_at`, `slug`, `role` (`stylist` / `owner`), `status` (invited / active / grace / paused / suspended / closed), `access_until`, `comped` (never expires; Tiff's own account), `owner_notes` (only owners see these), `quota` (photo GB, booking requests a day).
- **AccessGrant:** `stylist_id`, `months`, `amount_received`, `method`, `received_on`, `starts_on`, `ends_on`, `granted_by`, `note`, `voids_id`. Corrections void and re-grant.
- **Invite:** `name`, `phone`, `token_hash`, `expires_at` (7 days), `used_at`, `first_grant_id`.
- **Incident:** `opened_at`, `reported_by`, `summary`, `affected_stylist_ids`, `actions`, `notified_at`, `notification_assessment`, `closed_at`. No client content.
- **PrintDesign:** `stylist_id`, `template`, `fields`, `colors`, `logo_photo_id`, `short_link_id`.
- **ShortLink:** `code`, `stylist_id`, `destination`, `source_label` (station, card, flyer), `scans` (a count only).

**History**
- **ChangeLog** (append-only, starting in Release 1): `at`, `actor` (stylist / client id / system / owner), `record_type`, `record_id`, `action`, and `before` / `after` for the fields that changed. It holds no secrets, codes or message bodies, and is kept separate from operational logs, which carry no personal information.
