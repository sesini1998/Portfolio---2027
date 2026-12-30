> **Superseded.** This describes the previous eleven-sheet design. The site now
> ships the design-canvas boards in `reference/boards/`; see the README and
> `.claude/skills/dc-board-port/SKILL.md`. Kept for the history of the decisions.

# Navodya Fernando — portfolio redesign

**Design document · Rev F · 25 December 2026**

Working mockup: https://claude.ai/code/artifact/2a5f5c50-5c46-4e5e-b5d3-472e961f9122
Current site: https://navodya.live

---

## 1. Intent

Replace navodya.live with a portfolio that reads as the work of a senior enterprise
engineer rather than a recent graduate.

The content on the current site is strong and rare — aviation training compliance
against four regulators, multi-tenant HCM with payroll, freight logistics at scale.
The presentation works against it. Pink-to-purple gradient headings, orbiting tech
pills around a circular portrait, confetti on navigation, and fourteen
undifferentiated project cards all read as the default AI-generated portfolio of
2026, which places the author at two years of experience regardless of what the
text says.

**The problem is not styling. It is that the site shows volume where it should show
depth.** Fourteen projects at equal weight, twenty-six skill chips at equal weight,
and no outcome anywhere except one figure (40% at Hayleys Advantis) tell a reader
nothing about where the author is actually deep.

### Why now

The author is open to opportunities in Dubai. The site is the thing a hiring manager
opens after the CV.

### What success looks like

A reader who spends ninety seconds on the page can say: *she builds backend systems
for regulated enterprise domains, she has owned a product against four aviation
authorities, and here is a number proving it.*

---

## 2. Goals

- Lead with the regulated-domain enterprise work, which is the differentiator.
- Make depth legible: a small number of case studies with real outcomes, everything
  else indexed compactly.
- Present as credible and senior while being visually distinctive and feminine —
  explicitly not the gradient-and-glassmorphism default.
- Carry over every piece of content from navodya.live. Nothing is lost, only re-ranked.
- Print cleanly to PDF.

## Non-goals

- A blog engine. The six Medium articles are listed and linked out.
- A CMS. Content volume does not justify one.
- Case-study detail pages. Everything lives on one scrollable document.
- Dark/light toggle UI. The page follows the viewer's system theme.

## Anti-goals — this fails even if it technically works

- If it still reads as AI-generated, it has failed, regardless of polish.
- If the case studies ship without real numbers, the redesign is a repaint.
- If the author cannot defend every claim on the page in an interview, it is worse
  than the current site.

---

## 3. Constraints

- **Content honesty.** Everything on the page must come from the author or be
  verifiable. Figures she has not supplied are marked `TO SUPPLY` in amber rather
  than invented. Two architecture claims written speculatively in earlier drafts
  were removed for this reason.
- **One contradiction must be resolved.** The current footer reads "a motivated,
  responsible undergraduate" while the hero claims 5+ years. The mockup drops the
  footer line and assumes the five years. The author decides which is current.
- **All fourteen projects are marked Private**, with no links or screenshots. This
  caps how persuasive the work section can be; see Open questions.
- Education detail (degree title, dates) is not stated on the current site.
- Single-page, no build step required (see Approaches).

---

## 4. Approaches considered

Three directions were sketched and one chosen in conversation.

| Direction | What it is | Trade-off |
|---|---|---|
| **The Dossier** *(chosen)* | Editorial, type-led, structured as a controlled technical document — numbered sheets, title block, revision table, architecture drawings | Demands real content; a dossier with empty outcome tables is obviously empty |
| The Systems Console | Dark, mono, instrument-like; projects as schematics | Dark terminal portfolios are their own cliché |
| Clean Modern Refresh | Keep current structure, strip the gradients, cut to six projects | Lowest risk, but a cleanup rather than a redesign |

**The Dossier was chosen** because the author's own domain supplies the metaphor:
she builds a controlled-document system, owns an aviation compliance product, and
works where audit trails matter. The document vocabulary is hers, not borrowed.

A later instruction — *more professional and feminine* — was resolved not by
softening the Dossier but by changing its typographic register: **fashion-editorial
typography applied to engineering content.** A Vogue masthead over an aviation
compliance case study. That tension is the design's point of view.

---

## 5. The design

### Visual system

**Typography** — four families, each with one job:

| Role | Face | Used for |
|---|---|---|
| Display | Bodoni Moda | Headlines, project titles, figures, the monogram. High-contrast didone; emphasis is set in its italic |
| Body | Newsreader | Running prose in case studies |
| UI | Jost | Labels, navigation, buttons, table headers, chips |
| Data | IBM Plex Mono | Sheet numbers, drawing callouts, reference codes, dates |

**Colour** — a blush-grey vellum ground (`#F3EFF1`), aubergine-black ink
(`#1E1018`), one accent in deep wine (`#7A2250`), one secondary in champagne
(`#9D752B`) reserved for figures and asynchronous paths in drawings. On dark
surfaces the wine lifts to a dusty rose (`#EAA5C0`) and champagne to `#E6C27A`.

Deliberately avoided: cream-and-terracotta, purple-to-blue gradients, acid accents
on near-black — the current cluster of AI-generated defaults.

**Rhythm** — sheets alternate between the vellum ground and aubergine-black slabs.
The masthead and side rail detect which slab sits behind them and adopt its palette
as you scroll. In dark mode the relationship inverts and the alternation survives.

**Structure** — the page is a drawing set. A fixed left rail carries the document
number, revision and current sheet. Each section is a numbered sheet with an
oversized watermark numeral. Sheet 00 is a contents register.

### Information architecture

| Sheet | Content |
|---|---|
| 00 | Register — contents, eleven linked rows |
| 01 | Title block — thesis headline, rotating role line, portrait plate, title-block table, Fig 1.1 stack elevation, three counting stats |
| 02 | Expertise — six areas, thirty bullets, verbatim from the current site |
| 03 | DocuTrack — with Fig 3.1, document lifecycle |
| 04 | UUDS Learning — with Fig 4.1, delivered modules on a regulatory base |
| 05 | SPELL — with Fig 5.1, request and job path |
| 06 | FireFox Plus — the 40% figure at display size |
| 07 | Experience — Fig 7.1 career elevation, then six roles with full bullets |
| 08 | Skills — twenty-six, grouped into four families, plus a moving band |
| 09 | Projects — the remaining ten, filterable by domain |
| 10 | Articles — six, with dates |
| 11 | Contact — location, email, phone, message form |

The thesis headline is **"I build enterprise systems that have to pass an audit."**
It does more work than any project card.

### Data graphics

Three architecture drawings and one career chart, all drawn as SVG in the page.

**Fig 7.1, the career elevation**, is the only true chart. It encodes roles as bars
across 2021–2026 with a country track above. It shows two facts a list cannot: no
employment gaps, and two concurrent UUDS roles. A two-hue version was tested and
rejected — the colour validator returned ΔE 13.7 between wine and champagne on the
dark surface, below the readability floor — so identity is carried by row position
and labels, with a single hue for all bars. Every bar has a hover tooltip.

### Motion

One system, one metaphor: the page plots itself like a drawing, then is stamped.

A cover sheet with the monogram lifts on load. Headlines rise word by word. Section
rules draw left to right. Drawings plot their lines, then boxes, then callouts.
Dark slabs are revealed by a paper-coloured curtain lifting off them. Table rows
deal in. Figures count up. Oversized numerals drift against the scroll. The rail
digit rolls as you cross sheets. Buttons lean toward the cursor. Row hovers slide a
wine rule in from the left. The skills band drifts and pauses on hover.

`prefers-reduced-motion` removes all of it: no curtain, no parallax, no cover sheet,
counters jump to final value, nothing hidden.

### Accessibility and print

Semantic headings and landmarks; `aria-label` on every SVG; visible focus rings;
`scroll-margin-top` so anchors clear the sticky header. A print stylesheet renders
the page as a white document with chrome and animation stripped and link URLs
printed.

---

## 6. Decisions made for the builder

These were not specified and were decided here. Each is overridable.

1. **Stack: a single static HTML file, no framework.** The site has no dynamic
   content, no routing and no data fetching. The current CRA build is the heaviest
   possible way to serve it. One hand-written file deploys anywhere, loads instantly,
   and has no dependency surface to maintain. *If showing Next.js on the portfolio
   itself matters to you, say so — porting is a day's work and the design is unchanged.*
2. **Fonts loaded from Google Fonts** with real fallback stacks.
3. **No portrait. Plate 01 is a monogram**, chosen by the author after review.
   The available source photograph is a close-range phone shot: flat overhead
   lighting with specular shine and no catchlight, short-focal-length distortion,
   and a 1024×1024 already-compressed file. Crop, background flattening, flyaway
   removal and de-shine were all applied and the result was still short of a
   professional headshot — the limits are in the capture, not the processing.
   Rather than ship a weak photograph, Plate 01 now carries *NF.* set in Bodoni on
   a fine drawing-sheet grid, with a drawn rule and the role beneath. It animates
   in sequence with the rest of the sheet. This also removed ~270 KB from the page.

   **If a new headshot is taken**, the plate accepts it with no other change:
   face a large window in daylight, camera at eye level 1.5–2 m away (2× zoom, not
   arm's length), plain wall a metre behind, head and shoulders with headroom.
4. **Project count stated as 14**, not the "10+" on the current site.
5. **The undergraduate line is dropped**, per Constraints.
6. **Four case studies, ten indexed** — DocuTrack, UUDS Learning, SPELL and FireFox
   Plus are the four, chosen for domain distinctiveness rather than recency.

---

## 7. Left to the builder

- Hosting and deploy pipeline for the replacement (current host unknown).
- Wiring the contact form to a mail service.
- Real URLs for LinkedIn, GitHub, Medium, and the CV file.
- Favicon, Open Graph image, meta description.
- Analytics, if wanted.

---

## 8. Open questions — for Navodya

1. **The `TO SUPPLY` figures.** Fourteen amber cells across the four case studies.
   The four on UUDS Learning — learners, courses, audit findings closed,
   time-to-certificate — matter more than everything else on the site combined.
2. **Where was the 40% measured?** A headline figure invites exactly one follow-up.
3. **Can anything stop being Private?** Two screenshots or one public repo would
   change how the work section reads more than any further design work will.
4. **Degree title and dates** for the education entry.
5. **Stack** — confirm or override decision 6.1.

---

## 9. Status

The mockup is complete and verified in the browser: no console errors; contents
register, filters, counters, drawings, nav tracking, motion system and portrait all
render and behave.

**Not verified, and unverifiable from the authoring environment:** dark theme,
mobile layout, and print output. All three are written and structurally sound but
have not been seen. Check them before this ships.
