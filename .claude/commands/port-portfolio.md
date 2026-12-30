---
description: Rebuild src/ from the portfolio design boards — fetch, transform, port, audit, serve.
argument-hint: "[board name, or blank for all six]"
---

Rebuild the site from the design-canvas boards. Invoke the `dc-board-port` skill
first; it is the contract every step below follows.

Target: $1 — blank means all six nude boards.

## 1. Boards

Ensure `reference/boards/` holds the six nude boards. Any that are missing, pull
from the artifact and write there:

- `Artifact` with `action: "read_file"`,
  `url: "https://claude.ai/code/artifact/bc8ea312-f65a-4a37-8204-ef85ed338077"`,
  `path: "project/<Board>.dc.html"` — it saves to the scratchpad; copy it in.
- Boards already present are left alone. They are the reviewed source.
- Any image a board references as `_blob/<id>` must exist as
  `src/assets/<id>.jpg`; fetch missing ones with `action: "read_asset"`. The
  transform in step 2 warns about each one it cannot find.

## 2. Transform

`node tools/port.mjs` — writes `src/styles/design.css` once and every page's HTML.
The script is the only thing allowed to write page markup.

## 3. Port

Dispatch one `board-porter` per target board, **in parallel**, each told which
board it owns. Home, Experience and About have no interaction beyond the shared
chrome and will come back immediately; Projects, Skills and Contact each need
their JS module.

## 4. Audit

Dispatch `board-auditor` over the ported pages. Fix what it reports — invariant
violations and drift are not negotiable; the 390 px gap against the `Mobile*`
boards is a known deviation, not a defect.

## 5. Verify

```bash
npm test       # 70 specs: port invariants, theme, responsive, behaviour,
               # content, contact, a11y, print, no-JS
npm start      # http://localhost:3000
```

Then in the browser: theme toggle persists across reload and navigation; the
header hides on scroll down and returns on scroll up; every nav link resolves;
Projects search, filters, grid/list and pagination work; a Skills group opens and
closes; Contact rejects an empty submit and accepts a valid one.

Report what changed, what the audit found, and anything the boards ask for that
the site does not yet do.
