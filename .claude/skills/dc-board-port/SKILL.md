---
name: dc-board-port
description: Use when porting design-canvas .dc.html boards into the servable static site under src/ — turning Navodya Fernando's portfolio design boards into real pages, reimplementing the canvas runtime, or auditing a ported page against its board.
---

# Porting design-canvas boards to static pages

The portfolio design lives in the artifact
`https://claude.ai/code/artifact/bc8ea312-f65a-4a37-8204-ef85ed338077`
("Navodya Fernando portfolio, all designs"), canvas page **Nude (latest)**.

A `.dc.html` board is **not servable HTML**. It is wrapped in `<x-dc><helmet>`,
carries `{{binding}}` placeholders, and loads `./support.js` — the canvas runtime.
**`support.js` is not published with the artifact.** Porting means reimplementing
the handful of behaviours it provided, in vanilla JS.

## Rule 0 — the mechanical transform is a script, never a retype

`tools/port.mjs` performs the structural and shared-binding transform for every
board. Never hand-copy board markup into a page: ~100 KB of inline-styled HTML
cannot be retyped without drift, and drift is invisible until someone opens the
page next to the board. Run the script; hand-write only the per-page JS module.

```bash
node tools/port.mjs            # all six boards -> src/*.html + src/styles/design.css
node tools/port.mjs Projects   # one board
node tools/port.mjs --diff     # drift check: board vs page, exits non-zero on drift
```

`--diff` compares every element and every inline style the board declares against
the page, in order. The port may change class and aria values (that is what a
binding resolves to), event props, links and text; it may add branches. It may
never drop an element or alter an inline style. Expect `0 drifted` on every
board; `tests/port.spec.js` pins it.

## Board → page map

| Board | Page | Hand work after the script |
|---|---|---|
| `Main.dc.html` | `src/index.html` | none |
| `Projects.dc.html` | `src/projects.html` | `scripts/projects.js` |
| `Experience.dc.html` | `src/experience.html` | none |
| `Skills.dc.html` | `src/skills.html` | `scripts/skills.js` |
| `About.dc.html` | `src/about.html` | none |
| `Contact.dc.html` | `src/contact.html` | `scripts/contact.js` |

**Never ported:** `Night*` (the same board with `dark` pre-applied — dark mode
already ships inside every nude board), `Mobile*` (a separate 390 px design, only
4 of 6 screens), `Dia*`, `Magenta*`, `Dark*` (superseded or unreferenced).

Boards are kept in `reference/boards/` so a port can be diffed against its source.

## Structural transform

- Drop `<script src="./support.js">`.
- Unwrap `<x-dc>` and `<helmet>`: the Google Fonts `<link>` moves into the real
  `<head>`; the `<style>` block becomes
  `<link rel="stylesheet" href="styles/design.css">`.
- Drop the trailing `<script type="text/x-dc">` — after lifting its logic.
- Add `<meta name="viewport" content="width=device-width, initial-scale=1">`,
  the real `<title>`/description, favicon, `styles/site.css`,
  `styles/print.css` (`media="print"`), and `scripts/chrome.js` (`defer`).
- Rewrite every `href="X.dc.html"` to its page from the map above.
- Rewrite every `_blob/<id>` image to `assets/<id>.jpg`. Those files live in the
  artifact's asset store, not its file list: fetch each one with the Artifact
  tool's `read_asset` into `src/assets/`. The script warns when one is missing.

**All boards share a byte-identical 15 790-char `<style>` block** (sha256 prefix
`74E596F4CA10`). It is written once to `src/styles/design.css`, verbatim. If a
board ever disagrees, the script fails loudly rather than picking a winner.

`design.css` is never edited. Anything a servable page needs on top of it goes in
`src/styles/site.css`: the `[hidden]` rule, overflow repairs, small-screen
overrides. Because every layout value in the boards is an inline style, rules
there generally need `!important`.

## Shared bindings — every board has these five

| In the board | Becomes |
|---|---|
| `class="{{root}}"` | `class="root"`; `chrome.js` adds/removes `dark` |
| `ref="{{bxr}}"` | deleted |
| `class="{{hdc}}"` | `class="hd"`; `chrome.js` adds `up` when hiding |
| `class="{{dkc}}"` | `class="dkb"` (mobile boards only) |
| `aria-pressed="{{dark}}"` | `aria-pressed="false"`; `chrome.js` keeps it true |
| `onClick="{{flip}}"` | removed; `chrome.js` binds `.tm` click |

`chrome.js` reimplements, once for all pages:

- **Theme** — persisted to `localStorage['nf-theme']` (`'dark'` / `'light'`),
  broadcast as the `nf-theme` CustomEvent, applied as `dark` on `.root`.
  Applied before paint to avoid a flash.
- **Header hide-on-scroll** — the board's own hysteresis, kept exactly: ignore
  moves under 8 px once past 120 px; hide when scrolling down past 120 px; the
  `end` state when `scrollTop + clientHeight > scrollHeight - 60`.

## Per-page bindings

The script renders page-specific bindings at their **initial state** — the value
the board's `constructor` sets — so the page is complete and readable with no JS.
The page's JS module then drives changes. Transliterate the board's
`<script type="text/x-dc">`: it is already plain JS (a `DCLogic` subclass with
`state` and handlers). Do not invent behaviour it does not have.

### Branches: `sc-if` becomes `data-when`

The canvas rendered only the live branch of an `<sc-if>`. A page must carry every
branch, because the modules have to switch between them without re-rendering. The
script emits all of them, tagging each root element with
`data-when="<condition>"` and adding `hidden` to the ones that are not current.

That gives three things at once: the no-JS page shows exactly the board's initial
state, the modules only ever flip `hidden`, and no markup is duplicated inside a
JS file. `site.css` carries `[hidden]{display:none!important}` because the boards
set `display` inline, which outranks the user-agent rule.

### Data the markup does not carry

Filtering and the skills panel need facts the rendered HTML does not state. Those
are harvested in `PROBES` in `tools/port.mjs` by driving the board's **own**
logic through its other states, and emitted as
`<script type="application/json" id="page-data">`. Never hand-write that data: it
would drift from the board the first time the board changes.

### Re-rendering

The canvas re-rendered the whole template on every state change. A port must not.
Show, hide and relabel what is already in the page.

## Encoding

Boards are BOM-less UTF-8. **Windows PowerShell 5.1 reads them as ANSI** — a
`Get-Content | Set-Content` round trip silently corrupts every curly quote and
en-dash, and the terminal shows it as `â€™` only if you look. Do all file work
with Node, Bash, or the Read/Write tools. Never PowerShell string munging.

## Invariants — a ported page is wrong until all of these hold

Pinned by `tests/port.spec.js`; check them before claiming a port is done.

1. No `{{` anywhere under `src/`.
2. No reference to `support.js`, `x-dc`, `helmet`, or `DCLogic`.
3. No `href` ending in `.dc.html`.
4. No inline `onClick=` (the React-style attribute does nothing in a browser).
5. No inline `<style>` block — only `<link>` to `styles/design.css`.
6. `.root` gains and loses `dark`; the choice survives reload and navigation.
7. No horizontal page scroll at 360, 480, 768, 1024, 1440.
8. Content is readable with JavaScript disabled.
