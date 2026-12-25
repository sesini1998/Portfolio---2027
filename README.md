# navodya.live

Portfolio for **Navodya Fernando** — Software Engineer, Dubai.

A hand-authored static site. No framework, no bundler, no build step:
`src/index.html` opens and works straight from disk.

## Running it

```bash
npm install
npx playwright install chromium   # once
npm start                         # serve src/ on http://localhost:3000
npm test                          # Playwright suite
```

## Layout

```
src/
  index.html            the whole document — eleven numbered sheets
  styles/
    tokens.css          colour and type tokens; the only file that declares them
    base.css            reset, body, type scale, focus, skip link
    layout.css          sheet, rail, masthead, section scaffold, footer
    components.css      title block, expertise, case studies, tables, plate, band…
    motion.css          every animation, all scoped under html.js
    print.css           linked with media="print"
  scripts/main.js       reveal, counters, filter, diagram pips, chrome sync
  assets/               favicon.svg, og.png
  cv/                   drop navodya-fernando-cv.pdf here (untracked)
tests/                  Playwright: theme, responsive, behaviour, content, a11y, print
docs/design.md          the design document this was built from
reference/mockup.html   the approved mockup, kept for diffing
```

**`motion.css` is scoped under `html.js` on purpose.** An inline one-liner in
`<head>` swaps `no-js` for `js`. If the script fails or is disabled, no motion
rule applies, nothing is hidden, and the page reads as plain documentation.

## What the tests are for

They pin the three things that cannot be checked by looking at a screen in the
authoring environment, plus the failure mode that would have shipped:

- **Theme** — body and inverted slabs stay legible in all five theme states,
  including a dark OS with no explicit choice, which is the default most
  visitors hit.
- **Responsive** — no horizontal page scroll at 360, 480, 768, 1024, 1440.
- **Print** — the page prints on white even when the OS is dark.
- **No JavaScript** — content is readable and the page is not scroll-locked.

## Deploying

Upload the contents of `src/` to any static host. The current site is a
Create React App build; this replaces it wholesale. Nothing server-side is
required, and there is no build artefact to produce.

## Still needed from Navodya

Tracked in `docs/design.md` §8:

1. The fourteen `TO SUPPLY` figures — above all the four on UUDS Learning.
2. Where the 40 % at Hayleys Advantis was measured.
3. Whether any project can stop being marked Private.
4. Degree title and dates for the education entry.
5. Real LinkedIn, GitHub and Medium URLs.
6. `src/cv/navodya-fernando-cv.pdf`.
7. A mail service for the contact form — until then it shows a mailto fallback.
