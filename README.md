# navodya.live

Portfolio for **Navodya Fernando** — Software Engineer, Dubai.

Six static pages, generated from the approved design boards. No framework and no
bundler: the pages in `src/` open and work straight from disk.

## Running it

```bash
npm install
npx playwright install chromium   # once
npm start                         # serve src/ on http://localhost:3000
npm test                          # Playwright suite
npm run port                      # rebuild src/ from the design boards
node tools/port.mjs --diff        # check no page has drifted from its board
```

## Where the site comes from

The design lives in a design-canvas artifact —
[Navodya Fernando portfolio, all designs](https://claude.ai/code/artifact/bc8ea312-f65a-4a37-8204-ef85ed338077),
canvas page **Nude (latest)**. Its boards are kept in `reference/boards/` as the
reviewed source, and `tools/port.mjs` turns them into the pages in `src/`.

A `.dc.html` board is not servable HTML: it is wrapped in `<x-dc>`, carries
`{{binding}}` placeholders, and depends on a canvas runtime (`support.js`) that
is not published with the artifact. The port reimplements that runtime —
see `.claude/skills/dc-board-port/SKILL.md` for the full contract.

**Never hand-edit `src/*.html`.** Change the board, drop it into
`reference/boards/`, and run `npm run port`. Anything edited by hand is lost on
the next port — and ~100 KB of inline-styled markup cannot be retyped without
drift.

## Layout

```
src/
  index.html projects.html experience.html skills.html about.html contact.html
  styles/
    design.css        the boards' own stylesheet, byte-identical, never edited
    site.css          what design.css cannot say: [hidden], overflow repairs,
                      small-screen overrides
    print.css         linked with media="print"
  scripts/
    chrome.js         theme toggle + hide-on-scroll header, shared by all pages
    projects.js       search, facets, grid/list, carousel, card expansion
    skills.js         the skill-to-projects panel
    contact.js        validation, counter, clipboard, submit
  assets/             favicon, og image, and the portrait pulled from the artifact
  cv/                 drop navodya-fernando-cv.pdf here (untracked)
reference/boards/     the six design boards the site is generated from
tools/port.mjs        the board -> page transform
tests/                Playwright: port invariants, theme, responsive, behaviour,
                      content, contact, a11y, print, no-JS
.claude/              the skill, agents and workflow that drive the port
```

### Dark mode

Every board carries both palettes (`.root` and `.root.dark`) and the toggle. The
choice is stored in `localStorage['nf-theme']` and applied by an inline script
inside the root element, so there is no flash of the light theme on load. The
`Night*` boards in the artifact are previews of the same markup — they are never
ported.

### Small screens

The `Mobile*` boards are a **separate 390 px design**, and exist for only four of
the six screens. The site ships the desktop boards plus the targeted overrides in
`site.css`. The result is responsive and never scrolls sideways (pinned at 360,
480, 768, 1024 and 1440), but it approximates the mobile boards rather than
matching them. Porting those properly is a second design pass, not a bug.

## The contact form

The board's form faked success with a timer. The port keeps its markup,
validation and success panel, but actually dispatches:

- **With a Formspree id** — set `FORM_ID` at the top of `src/scripts/contact.js`
  to the id from a free [Formspree](https://formspree.io) form (something like
  `xdkogqwe`). Submissions go over `fetch`, as JSON, so the page never navigates
  away. Free tier is 50 submissions a month.
- **Without one** (the default) — a valid submit hands the message to the
  visitor's mail client via `mailto:`, and the success panel says so.

Either way the email address is a plain `mailto:` link beside the form, so it
works with JavaScript off.

## Still outstanding

1. `src/cv/navodya-fernando-cv.pdf`, and the **Download CV** button on the home
   page, which the design points at `https://www.navodya.live/` rather than a file.
2. A Formspree form id, if the form should collect rather than compose.
3. The 390 px mobile design, if it should match the `Mobile*` boards exactly.
4. The twenty-four `Dia*` project-diagram boards in the artifact are not linked
   from any page of the design, so they are not in the site.

## Deploying

`navodya.live` is on Vercel (the apex 307s to `www`). `vercel.json` configures a
no-build static deploy of `src/`, with the security headers the live site already
sends — widened so the design's two Google Fonts families load. There is no build
step: `npm run port` is a source step and its output is committed.

```bash
npx vercel login          # once, interactive
npx vercel link           # once — pick the EXISTING navodya.live project
npx vercel --prod         # replaces the live site
```

`vercel link` matters: without it, `vercel --prod` creates a *new* project under
a new URL instead of replacing navodya.live.

### The CSP

```
default-src 'self'; script-src 'self' 'unsafe-inline';
style-src 'self' 'unsafe-inline' https://fonts.googleapis.com;
font-src 'self' https://fonts.gstatic.com data:; img-src 'self' data:;
connect-src 'self' https://formspree.io; form-action 'self' https://formspree.io;
frame-ancestors 'none'; base-uri 'self'
```

`'unsafe-inline'` is unavoidable in `style-src`: the design puts every layout
value in an inline style attribute, which is how the boards are authored.
`script-src` needs it for the one inline line that applies the stored theme
before first paint. Verified against all six pages with zero violations —
webfonts resolve, images load, the toggle and the filters work.
