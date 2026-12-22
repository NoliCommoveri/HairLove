# Design guide

The images in `mockups/` are the **design direction** for every screen: stylist, client, owner and prototype-only (Jen, Dec 21 2026). There isn't one per screen, and no more are made. They set the look: colors, fonts, header, cards, panel headers, buttons, form controls, tables, badges, lists and navigation. Every screen is built in that look, with its content from the plan (`docs/plan/18-screen-list.md` and the section it points to).

- A screen with its own image keeps that image's layout and components, plus what the plan lists that the image misses (notes below).
- A screen without one is built from the components in these images. Pick the closest pattern; don't invent new ones.
- The public page and the booking steps (S27–S30) use the branded top from Sign in (S01).
- The images show **where and how** things are displayed. Their names, dates and amounts aren't the prototype's data. Business values are labeled "Sample".
- Explanatory sentences in an image are left out (CLAUDE.md §5).
- Text and spacing follow the images: about 12.5–15.5 px text, tight cards, no added white space (Jen, Dec 21 2026). Controls drawn small take taps from just past their edge.
- Color shading is part of the look (Jen, Dec 21 2026): satin ribbons in the header and under the navigation, a lavender page, cream title bars, cards that shade from cream to pink, lavender buttons and plum satin for the chosen one, solid icons.
- Pictures in the prototype (portraits, hair, hair packs, service photos, the Sign in portrait) are crops of these images (Jen, Dec 21 2026).
- Items marked **Ask Jen** are in `questions.md` and wait for her answer.

## Which image shows which components

| Image | Components to take from it |
|---|---|
| `S01-sign-in` | Branded hero and script wordmark; primary pill button with icon; outline pill buttons |
| `S02-today` | Appointment rows (time, location chip, photo, details); status pills with icon and word; count tiles; bottom navigation |
| `S03-requests` | Request card (badge, photo, detail lines with icons, action button); search with Filter |
| `S06-calendar-week` | Week / Day switch; day strip with arrows; time grid; appointment blocks; floating **+** |
| `S08-new-appointment` | Numbered form sections; selected-card choice (Salon / Home Studio); segmented choice; Cancel / Save button pair |
| `S09-appointment` | Purple panel headers; two-column panel layout; status bar; checklist; Start / Done; amount rows |
| `S11-clients` | Page title; search; segmented filter; client list rows; count line |
| `S12-client-profile` | Profile header with Edit; stat tiles; family rows with View Profile; history rows; See More |
| `S13-client-hair-forms` | Tabs under the profile header; label/value panels; small tables; result badge |
| `S16-menu` | Category header bands; service rows with photo, time and "From" price; **+ Service** |
| `S17-service-editor` | Labeled fields with required marks; editable tables with delete; **+ Add** row buttons; toggles; checkboxes; textarea with counter |
| `S18-locations-hours` | Day rows with toggle and time selects; − / + steppers; segmented choice; list rows with edit and delete |

## Across the images
- **Header** (Jen, Dec 21 2026): every stylist screen uses the **short header with the back label**, as in S09–S18. It carries the ribbons and plum shading, without the tagline or the braided portrait (Jen, Dec 21 2026). The tall header in S02–S08 is replaced by it. Sign in (S01) keeps its own branded top as shown.
- **Bottom navigation** (Jen, Dec 21 2026): **Today / Calendar / Requests / Clients / More**, in the style of the images. Checkout opens from an appointment, not a tab. More holds Menu, Locations & hours, To send, Message templates, My page, Print studio and Settings, in that order (Jen, Dec 21 2026); To send is also reached from Today's count, and Time vs. menu from a button on Menu. Screens also have doors where the work happens (Jen, Dec 21 2026): To send → Message templates; Menu and Service editor → Time vs. menu; Settings → Print studio and Payment methods; Message templates → Payment methods. The tabs in the images are replaced.
- **Header icons** (Jen, Dec 21 2026): no bell and no menu (☰). The ⋮ appears only on screens with extra actions (e.g. the Client profile's More menu).
- The selected tab highlight follows the screen you're on (some images highlight the wrong tab).

## Per image: what the build adds or changes

**S01 Sign in**
- Add the locked state: Unlock with Face ID (§3.2).
- Drop "Need help signing in? ⓘ" and the "or" divider (Jen, Dec 21 2026). The screen ends at the three buttons.

**S02 Today**
- Group appointments by location. The location is a colored pill above its group, not under each time; time, photo and details sit close together (Jen, Dec 21 2026).
- No Confirmed, Pending or Running late tags, and no Running Late tile (Jen, Dec 21 2026). Done and In progress show at the row's top right once she records them. The three count tiles sit in one row.

**S03 Requests**
- Each card adds: size and length, price estimate, all requested times, "came from", hair photo thumbnails (current, to bring, inspiration) instead of a portrait, and hold expiry or "Not held".
- Badge is New or Returning ("Pending" isn't one).
- Show one family request with each person.
- Drop "Requested times are not confirmed until approved."

**S06 Calendar: week**
- Use all 7 day columns; color appointments by location (one color per location she has), with a key.
- Blocks are shaded, not dashed. Holds are dashed (show one).
- No count tiles under the grid (Jen, Dec 21 2026); the grid takes that room.

**S08 New appointment**
- Location cards show only her locations (1 to 3); with one, it's shown as text, not a choice.
- Add: client picker (search), Preset picker, size × length options and add-ons, estimated length from the estimator (end time follows, still editable), conflict warning with Override (reason).
- The Deposit choice shows what was recorded. Recording one opens Record a payment (S44), labeled Recorded; it isn't a toggle that marks money received.
- The same screen, filled in, is used to edit an appointment.
- Date, time, Service and Hair Source fields keep their icon on the left (Jen, Dec 21 2026).

**S09 Appointment**
- Add: options and add-ons beside the service, the money sentence under the amount rows (§11.1), the deposit amount in it.
- Add **Reschedule** (opens S08 filled in) and **Cancel** (a bottom sheet with the reason and the cancellation policy applied). No separate Reschedule or Cancel screens.
- The status bar shows the deposit, plus In progress, Done or Cancelled once recorded; never Confirmed or Running late (Jen, Dec 21 2026).
- Keep Call / Message, the status bar, Chemical Safety, Prep Checklist, Hair to Bring, Stylist Notes, Appointment Time with Start / Done / **Edit times** (Jen, Dec 21 2026) / Text: Running Late.

**S11 Clients**
- As shown, plus an **Archived** filter (Jen, Dec 21 2026).

**S12 Client profile**
- **Archive** (Restore when archived): clears upcoming visits, waiting requests and a balance owed first; a parent's children are offered with ticks (Jen, Dec 21 2026).
- Add the family balance.
- Label money values "Sample" where they come from Tiff's prices.

**S13 Client hair & forms**
- As shown. The tabs (Summary / Hair & Forms / History / Family) join S12 and S13 as one profile.

**S16 Menu**
- Hidden services stay, marked Hidden; archived ones are under **Archived (N)** at the bottom (Jen, Dec 21 2026).
- Show the price once ("From Sample" on the right); the line under the name keeps the time only.
- Drop "Consultation required for chemical services." (explanatory; consult rules are per service).

**S17 Service editor**
- Saving a change that no longer fits upcoming visits or waiting requests lists them with **Save anyway** / **Cancel**; a kept visit shows what no longer fits on its Appointment screen (Jen, Dec 21 2026).
- **Hide** / **Show** and **Archive** / **Restore** for a saved service; Archive clears upcoming visits and waiting requests first (Jen, Dec 21 2026).
- Size and length is a grid (each size × each length), with +minutes, +price and the full number of hair **Packs** (Jen, Dec 21 2026).
- Add the consult rule.
- Prices in the tables are labeled "Sample".

**S18 Locations & hours**
- One card per location she has (1 to 3), each with its type (Public or Home) shown and editable; **+ Location** while she has fewer than 3. The image's fixed Salon and Home Studio pair is just two of them.
- Address Release Rule options are **Public / After confirmation / After deposit / Hours before** with the number of hours (§7.1). The image is missing Public and the hours.
- Drop "Area will be shown to clients until release." (put it behind ⓘ).
- Each card shows a summary (type, address, area, hours by day, setup, cleanup, release rule); **Edit** opens that location's full editor (hours with switches and times, steppers, the release rule) in place (Jen, Dec 21 2026).
- Each location has a **name** she types, e.g. the salon's business name, since she may rent from more than one salon (Jen, Dec 21 2026). Name is the editor's first field; a new location opens with it empty and focused, and Done needs it.
- Hours cut or a block added over booked visits: the same list, with **Save anyway** / **Put hours back** (or **Cancel**). Switching Public / Home with visits booked lists them, with **Switch** / **Cancel** (Jen, Dec 21 2026).
- **Delete** (trash in the editor's header, while she has more than one location) lists the upcoming appointments and waiting requests there to move or cancel first; with none, the location leaves her list and frees its slot, past visits keep its name, with Undo (Jen, Dec 21 2026).
