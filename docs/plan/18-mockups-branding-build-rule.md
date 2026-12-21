# 18. Mockups, branding and the build rule

## 18.1 Order of work
1. This plan sets the screen list and the phase of each screen (§18.3).
2. The stylist side follows a **design guide**: twelve images in `docs/design/mockups/` that set the look (Jen, Dec 21 2026). There isn't a mockup per screen. How the guide is used, and what each image adds or misses: `docs/design/mockup-notes.md`. Whether other screens get mockups is open (`docs/design/questions.md`).
3. A session builds the prototype **in the guide's look**, with each screen's content from the plan (§18.4).
4. It's published as a **claude.ai artifact** for Jen to review (§18.5). Nothing goes to Cloudflare yet.
5. **Jen approves.** Only then is it deployed to `/prototype/`, and Tiff gets the link.

Later changes follow the same path: new or changed guide image or plan → build → artifact review → approval → deploy.

## 18.2 Branding and the stylesheet
- The product name is **HairLove**. Some earlier mockups used the name "ChairSide". That artwork is not the HairLove identity, and no ChairSide name or art goes into the build.
- **The stylesheet comes from the guide images** (§18.1): the first build session picks the exact colors (hex), matches the fonts to the closest free fonts (vendored), and defines buttons, forms, cards, navigation, icons, borders and image treatments from them, in one shared stylesheet with light and dark. The script wordmark is redrawn as SVG.
- The deep plum, violet, lavender and warm ivory direction is a candidate, pending Tiff's approval (§22).
- **The design should feel distinctive and rich,** not the plain same-in-every-app look (identical flat cards, one font, one accent color).
- **Brief for ChatGPT, per screen image** (named by id, e.g. `S04-request-detail.png`):
  - an iPhone portrait screen, **390 pt wide**, exported at 2× (780 px);
  - the **whole scrolling page**, no taller than **1600 pt** (3200 px at 2×);
  - status bar and home-indicator safe areas shown;
  - real-looking sample text, no lorem ipsum; sample prices labeled "Sample";
  - popups and bottom sheets as their own image over a dimmed screen.
- Images go in `docs/design/mockups/`.

## 18.3 Screen list
The screens, with the phase each belongs to, are in `18-screen-list.md`.

## 18.4 The build rule
- **A screen with its own guide image is not simplified.** Build every element, label, icon, color, font size, weight, spacing, radius, shadow, border, image crop and order in it, as closely as CSS and JS allow, except where `mockup-notes.md` says otherwise. No "cleaner version", no dropped sections, no merged cards, no swapped controls. A screen without one uses the guide's components and adds no new patterns.
- Pick colors from the image (hex). Match fonts to the closest free font and vendor it (no CDN). Draw icons as SVG to match.
- Where an image can't be read (blurry text, an unclear state), where two mockups disagree, or where a mockup conflicts with this plan (e.g. an address shown before release, ChairSide branding), **ask Jen** and note it in `docs/design/questions.md`. Never decide alone.
- **Height rule:** at 390 px wide, every screen and state is at most 1600 px of scrolling, measured at the default text size. With enlarged text a screen may grow taller, but nothing may be clipped or hidden (§18.6). A Playwright test measures `document.scrollingElement.scrollHeight` on every screen and fails above 1600. If matching a mockup exactly would go over, that's a question for Jen, not a reason to trim.
- **Side-by-side check:** a script screenshots each screen at 390 px (2×) and places it next to its guide image, where it has one, in `docs/design/mockups/compare/`. Every visible difference is fixed or listed in `docs/design/questions.md`.
- **Mockups show placement, not data** (Jen, Dec 21 2026): their names, dates and amounts aren't the prototype's sample data. What a mockup misses from the plan is added in the build, per `docs/design/mockup-notes.md`; mockups aren't regenerated for it.
- Interactions the images can't show (taps, sheets, transitions) follow this plan.

## 18.5 The review artifact
- Publish the prototype as a **claude.ai artifact** titled **"HairLove Prototype"**: a multi-file publish of the prototype folder, sample photos included. Read the artifact guide's pages topic before the first publish.
- Keep its URL in the repo's README and CLAUDE.md. Republish to the **same** artifact each round, never a new one.
- In the artifact, the switcher and every screen work with sample data. Comment mode is shown, but its Send says "Review copy: use the artifact's comments", because there's no Worker yet. Jen leaves notes as artifact comments, which the session reads and answers.
- Side-by-side images go with each round.
- When Jen says **approved**, the same build is deployed to `/prototype/`, with comment mode posting for real.

## 18.6 Accessibility and real devices
Every screen is checked for:
- **enlarged text** (iOS Larger Text, browser zoom to 200%) without clipped controls or hidden information;
- **contrast** for text, labels and controls, with WCAG AA as the target;
- **screen readers:** names for icon-only buttons, and sensible headings;
- **keyboard:** visible focus, and keyboard operation where it applies;
- **touch targets** of about 44 pt or larger;
- **validation messages** that say what's wrong and how to fix it;
- **status never shown by color alone** (consent badges, deposit status, holds).

Testing happens on Tiff's iPhone and on at least one lower-cost Android phone; a desktop emulator isn't enough. The rich visual design (§18.2) has to meet these checks too.
