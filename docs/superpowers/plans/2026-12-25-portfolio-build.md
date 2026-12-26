# Portfolio Build Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Turn the approved Dossier mockup into a maintainable, tested, deployable static site in `F:\Portfolio New` that replaces navodya.live.

**Architecture:** Hand-authored static site, no framework and no bundler. One `index.html` plus linked CSS split by responsibility and one ES module. Playwright drives the test suite, which exists mainly to pin the three things that could not be verified while designing — dark theme, narrow viewports, and print — plus the no-JavaScript fallback.

**Tech Stack:** HTML, CSS (custom properties, no preprocessor), vanilla ES module JS, Google Fonts, Playwright for tests, `npx serve` for local preview.

**Spec:** `docs/design.md`

## Global Constraints

- No framework, no bundler, no build step. `src/index.html` opens and works from disk.
- Typography exactly: Bodoni Moda (display), Newsreader (body), Jost (UI), IBM Plex Mono (data). Every stack declares a real fallback.
- Palette tokens exactly as the mockup: `--paper #F3EFF1`, `--ink #1E1018`, `--mark #7A2250`, `--brass #9D752B`; dark `--paper #1B0F16`, `--ink #F7EFF3`, `--mark #EAA5C0`, `--brass #E6C27A`.
- Every colour resolves from a `:root`-level token. No colour may be declared only inside a media or `[data-theme]` block.
- Three theme states must work: `:root` (light), `@media (prefers-color-scheme: dark)` guarded as `:root:not([data-theme="light"])`, and `:root[data-theme="dark"]`.
- All content comes from navodya.live. Unknown figures stay as `TO SUPPLY` cells. Nothing invented.
- The footer line "a motivated, responsible undergraduate" does not appear.
- Every animation has a `prefers-reduced-motion: reduce` opt-out.
- Source of truth for markup/CSS/JS is the published mockup, artifact `2a5f5c50-5c46-4e5e-b5d3-472e961f9122`, saved to `reference/mockup.html` in Task 1.

## Review Focus

1. **Dark OS with no explicit theme choice** — the un-stamped default state. Most viewers hit this; a colour defined only under `[data-theme]` renders one theme's text on the other's ground. Covered in Task 3.
2. **JavaScript fails or is disabled** — the mockup hides every section until JS adds `.in`, so a script error yields a blank page, and `body.loading` from the cover sheet would leave scrolling locked. Content must be readable without JS. Covered in Task 5.
3. **Viewport at 360 px** — eight letterspaced nav links in a sticky masthead, a 48rem-wide matrix, and wide tables must not make the body scroll sideways. Covered in Task 4.
4. **Print** — the dark-mode token block outranks a bare `:root` print override, so a dark-OS viewer would print near-black pages. Covered in Task 7.
5. **Keyboard-only navigation** — filter buttons, the contents register and the contact form must be reachable and show focus; the page needs a skip link, which the mockup lacks. Covered in Task 6.

---

### Task 1: Repository, skeleton and test harness

**Files:**
- Create: `.gitignore`, `package.json`, `playwright.config.js`, `README.md`
- Create: `src/index.html` (full markup, no inline `<style>`/`<script>`)
- Create: `reference/mockup.html` (the approved artifact, kept for diffing)
- Test: `tests/smoke.spec.js`

**Interfaces:**
- Consumes: nothing.
- Produces: `npm test` runs Playwright against `src/index.html` over `file://`; `npm start` serves `src/` on :3000. Section ids available to later tasks: `register, top, expertise, work, lms, spell, firefox, record, skills, index, writing, contact`.

- [x] **Step 1: `git init`, write `.gitignore` (`node_modules/`, `test-results/`, `playwright-report/`), and commit the existing `docs/`**

- [x] **Step 2: Save the approved mockup to `reference/mockup.html`**

Fetch artifact `2a5f5c50-5c46-4e5e-b5d3-472e961f9122` and write it verbatim. This file is never served; it is the reference the extraction tasks diff against.

- [x] **Step 3: `npm init -y`, then `npm i -D @playwright/test serve` and `npx playwright install chromium`**

Set `"scripts": { "test": "playwright test", "start": "serve src -l 3000" }` and `"private": true`.

- [x] **Step 4: Write `playwright.config.js`**

One `chromium` project, `use.baseURL` unset (tests navigate by `file://` path built from `import.meta.url`), `reporter: 'list'`, `fullyParallel: true`.

- [x] **Step 5: Write the failing test**

```js
// tests/smoke.spec.js
test('page loads with no console errors and all eleven sheets present', async ({ page }) => {
  const errors = [];
  page.on('pageerror', e => errors.push(e.message));
  page.on('console', m => m.type() === 'error' && errors.push(m.text()));
  await page.goto(fileUrl('src/index.html'));
  await expect(page.locator('section')).toHaveCount(11);
  await expect(page).toHaveTitle(/Navodya Fernando/);
  expect(errors).toEqual([]);
});
```

- [x] **Step 6: Run it and watch it fail**

Run: `npx playwright test tests/smoke.spec.js`
Expected: FAIL — `src/index.html` does not exist.

- [x] **Step 7: Create `src/index.html`**

Copy the mockup's `<body>` markup verbatim into a proper document: `<!doctype html>`, `<html lang="en">`, `<head>` with `<meta charset>`, `<meta name="viewport" content="width=device-width, initial-scale=1">`, `<title>Navodya Fernando — Software Engineer, Dubai</title>`, the Google Fonts `<link>`s, and `<link rel="stylesheet">` placeholders for the six stylesheets of Task 2–4 plus `<script type="module" src="scripts/main.js" defer>`. Those files do not exist yet; the smoke test only asserts structure.

- [x] **Step 8: Run the test to verify it passes, then commit**

```bash
git add -A && git commit -m "chore: scaffold static portfolio project with Playwright"
```

---

### Task 2: Design tokens and base typography

**Files:**
- Create: `src/styles/tokens.css`, `src/styles/base.css`
- Modify: `src/index.html` (link both)
- Test: `tests/tokens.spec.js`

**Interfaces:**
- Consumes: Task 1's document skeleton.
- Produces: every custom property named in Global Constraints, plus `--f-display`, `--f-body`, `--f-ui`, `--f-data`, `--gut`, `--measure`, `--curtain`. `.invert` re-declares the full token set and is the only class permitted to do so.

- [x] **Step 1: Write the failing test**

```js
test('fonts resolve to the four intended families', async ({ page }) => {
  await page.goto(fileUrl('src/index.html'));
  await page.waitForFunction(() => document.fonts.ready.then(() => true));
  const h1 = await page.locator('h1').evaluate(el => getComputedStyle(el).fontFamily);
  expect(h1).toContain('Bodoni Moda');
});

test('no colour is declared only inside a media or theme block', async () => {
  // read src/styles/*.css; for each custom property assigned inside
  // @media or [data-theme], assert the same property is also assigned at bare :root
});
```

- [x] **Step 2: Run both and watch them fail**

- [x] **Step 3: Write `src/styles/tokens.css`**

The four token blocks from the mockup in this order: bare `:root`, `.invert`, `@media (prefers-color-scheme: dark) { :root:not([data-theme="light"]) {…} :root:not([data-theme="light"]) .invert {…} }`, `:root[data-theme="dark"]` and its `.invert`. Values exactly as Global Constraints.

- [x] **Step 4: Write `src/styles/base.css`**

Reset, `body` with explicit `background: var(--paper)`, the type scale (`h1`, `h2`, `h3`, `.lede`, `.subhead`, `.note`), `:focus-visible`, `::selection`.

- [x] **Step 5: Run the tests to verify they pass, then commit**

---

### Task 3: Theme correctness

**Files:**
- Modify: `src/styles/tokens.css` only if the tests find a gap
- Test: `tests/theme.spec.js`

**Interfaces:**
- Consumes: Task 2's tokens.
- Produces: proof that all three theme states render legibly. No new API.

- [x] **Step 1: Write the failing tests**

```js
for (const [name, opts] of [
  ['light',        { colorScheme: 'light' }],
  ['dark-system',  { colorScheme: 'dark' }],                 // the un-stamped default
  ['dark-stamped', { colorScheme: 'dark', stamp: 'dark' }],
  ['light-stamped',{ colorScheme: 'dark', stamp: 'light' }], // explicit light beats dark OS
]) {
  test(`body ink and ground are legible in ${name}`, async ({ page }) => {
    // emulateMedia({ colorScheme }), optionally set documentElement.dataset.theme
    // assert computed body background is not transparent
    // assert contrast(bodyColor, bodyBackground) >= 4.5
    // assert the same for a .invert section's own colour and background
  });
}
```

Write a small `contrast(fg, bg)` helper in `tests/helpers.js` implementing WCAG relative luminance.

- [x] **Step 2: Run them, note which states fail**

- [x] **Step 3: Fix any token that fails, in `tokens.css` only**

- [x] **Step 4: Run to verify all four pass, then commit**

---

### Task 4: Layout, components and responsive behaviour

**Files:**
- Create: `src/styles/layout.css`, `src/styles/components.css`
- Modify: `src/index.html` (link both)
- Test: `tests/responsive.spec.js`

**Interfaces:**
- Consumes: tokens from Task 2.
- Produces: `.sheet`, `.rail`, `.masthead`, `section`, `.sheetno`, `.watermark` in layout.css; `.titleblock`, `.expertise/.xp`, `.case-head`, `.stamp`, `.prose`, `.scope`, `.revtable`, `.tosupply`, `.figure-big`, `.schematic/.elevation/.dwg`, `.elev`, `.rec-row`, `.index`, `.writing`, `.register`, `.plate`, `.filters`, `.band`, `.skillgrid`, `.contactgrid`, `.cfield`, `.detail`, `.statrow`, `.btn`, `.colophon` in components.css.

- [x] **Step 1: Write the failing tests**

```js
for (const w of [360, 480, 768, 1024, 1440]) {
  test(`no horizontal page overflow at ${w}px`, async ({ page }) => {
    await page.setViewportSize({ width: w, height: 900 });
    await page.goto(fileUrl('src/index.html'));
    const over = await page.evaluate(() =>
      document.documentElement.scrollWidth - document.documentElement.clientWidth);
    expect(over).toBeLessThanOrEqual(1);
  });
}

test('wide content scrolls inside its own container, not the body', async ({ page }) => {
  // at 360px: .matrix-wrap (if present), .schematic and .band each have
  // scrollWidth > clientWidth OR overflow-x !== 'visible'
});

test('the contact link stays reachable in the masthead at 360px', async ({ page }) => {
  await expect(page.locator('.masthead nav a[href="#contact"]')).toBeVisible();
});
```

- [x] **Step 2: Run them and watch them fail**

- [x] **Step 3: Write `src/styles/layout.css` and `src/styles/components.css`**

Port from the mockup. Keep every `overflow-x: auto` wrapper. Keep the two masthead breakpoints (≤860px hides Contents/Expertise/Skills/Writing; ≤480px also hides Experience and the revision tag).

- [x] **Step 4: Run to verify all pass, then commit**

---

### Task 5: Behaviour, motion, and the no-JavaScript fallback

**Files:**
- Create: `src/styles/motion.css`, `src/scripts/main.js`
- Modify: `src/index.html` (add `<noscript>` rule; `<html class="no-js">` flipped to `js` by an inline one-liner in `<head>`)
- Test: `tests/behaviour.spec.js`

**Interfaces:**
- Consumes: component classes from Task 4.
- Produces: `main.js` as an ES module with no exports, self-initialising on DOMContentLoaded. Reveal contract: `.rise`, `.w > i`, `.xp`, `.index tbody tr`, `.rec-row`, `.tb-cell`, `.dwg rect`, `.dwg text` are hidden only under `html.js` and revealed when their `section` gains `.in`.

- [x] **Step 1: Write the failing tests**

```js
test('all content is visible with JavaScript disabled', async ({ browser }) => {
  const ctx = await browser.newContext({ javaScriptEnabled: false });
  const page = await ctx.newPage();
  await page.goto(fileUrl('src/index.html'));
  await expect(page.locator('h1')).toBeVisible();
  await expect(page.locator('#contact')).toBeVisible();
  const bodyOverflow = await page.evaluate(() => getComputedStyle(document.body).overflow);
  expect(bodyOverflow).not.toBe('hidden');          // the cover must not lock scrolling
  await expect(page.locator('.cover')).toBeHidden();
});

test('reduced motion disables the cover, parallax and the skills band', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.goto(fileUrl('src/index.html'));
  await expect(page.locator('.cover')).toHaveCount(0);
  await expect(page.locator('.band-track')).toHaveCSS('animation-name', 'none');
  await expect(page.locator('h1')).toBeVisible();
});

test('the project filter narrows the index and restores it', async ({ page }) => {
  await page.goto(fileUrl('src/index.html'));
  await page.locator('.filters button[data-filter="ai"]').click();
  await expect(page.locator('.index tbody tr:visible')).toHaveCount(3);
  await page.locator('.filters button[data-filter="all"]').click();
  await expect(page.locator('.index tbody tr:visible')).toHaveCount(10);
});

test('the forty-per-cent figure counts up to its final value', async ({ page }) => {
  await page.goto(fileUrl('src/index.html'));
  await page.locator('#firefox').scrollIntoViewIfNeeded();
  await expect(page.locator('#firefox .figure-big')).toHaveText('40%', { timeout: 4000 });
});
```

- [x] **Step 2: Run them and watch them fail**

- [x] **Step 3: Add the no-JS guard to `src/index.html`**

`<html lang="en" class="no-js">` and, as the first thing in `<head>`, `<script>document.documentElement.classList.replace('no-js','js')</script>`. Every reveal rule in `motion.css` is scoped under `html.js`. The cover `<div>` is created by `main.js` rather than living in the markup, so it cannot exist without JS.

- [x] **Step 4: Write `src/styles/motion.css`**

Port the reveal, word-split, curtain, parallax, spark/pip, band, cover and hover rules from the mockup, each scoped under `html.js`, each with its `prefers-reduced-motion` opt-out.

- [x] **Step 5: Write `src/scripts/main.js`**

Port the mockup's script. Internal functions: `splitWords(el)`, `energise(scope)` (SVG `animateMotion` pips), `countUp(scope)`, `layTicks()`, `sync()`, the filter handler, the role rotator, and the cover lift. Wrap the cover lift so `document.body.classList.remove('loading')` also runs from a `window.addEventListener('error')` handler.

- [x] **Step 6: Run all four tests to verify they pass, then commit**

---

### Task 6: Content integrity and keyboard access

**Files:**
- Modify: `src/index.html` (skip link)
- Create: `src/styles/a11y.css` or fold into `base.css`
- Test: `tests/content.spec.js`, `tests/a11y.spec.js`

**Interfaces:**
- Consumes: the finished page.
- Produces: no new API; this task is the guard rail on content and access.

- [x] **Step 1: Write the failing tests**

```js
test('every in-page anchor resolves to an element', async ({ page }) => {
  // collect all href^="#", assert document.querySelector(href) is non-null for each
});

test('the register links to eleven distinct sheets', async ({ page }) => {
  const hrefs = await page.locator('.register .ti a').evaluateAll(a => a.map(x => x.getAttribute('href')));
  expect(new Set(hrefs).size).toBe(11);
});

test('the undergraduate line is absent and the fourteen TO SUPPLY cells are present', async ({ page }) => {
  await expect(page.locator('body')).not.toContainText('undergraduate');
  await expect(page.locator('.tosupply')).toHaveCount(14);
});

test('the project count reads 14, and four case studies plus ten index rows account for it', async ({ page }) => {
  await expect(page.locator('.statrow [data-count="14"]')).toHaveCount(1);
  await expect(page.locator('.index tbody tr[data-domain]')).toHaveCount(10);
  await expect(page.locator('.case-head')).toHaveCount(4);
});

test('a skip link is the first focusable element and reaches the content', async ({ page }) => {
  await page.keyboard.press('Tab');
  await expect(page.locator(':focus')).toHaveAttribute('href', '#top');
});

test('every svg figure has an accessible name', async ({ page }) => {
  // each .dwg svg, .elev svg has a non-empty aria-label or <title>
});
```

- [x] **Step 2: Run them and watch them fail**

- [x] **Step 3: Add the skip link and any missing `aria-label`, fix anchor gaps**

Skip link markup: `<a class="skip" href="#top">Skip to content</a>` as the first child of `<body>`, visually hidden until focused.

- [x] **Step 4: Run to verify all pass, then commit**

---

### Task 7: Print, metadata and deploy

**Files:**
- Create: `src/styles/print.css`, `src/assets/favicon.svg`, `src/assets/og.png`, `src/cv/README.md`
- Modify: `src/index.html` (meta, Open Graph, favicon, CV link), `README.md`
- Test: `tests/print.spec.js`

**Interfaces:**
- Consumes: all prior tasks.
- Produces: a deployable `src/` directory.

- [x] **Step 1: Write the failing test**

```js
test('print renders on white even when the OS is dark', async ({ page }) => {
  await page.emulateMedia({ colorScheme: 'dark', media: 'print' });
  await page.goto(fileUrl('src/index.html'));
  const bg = await page.locator('body').evaluate(el => getComputedStyle(el).backgroundColor);
  expect(bg).toBe('rgb(255, 255, 255)');
  await expect(page.locator('.rail')).toBeHidden();
  await expect(page.locator('.masthead')).toBeHidden();
});
```

- [x] **Step 2: Run it and watch it fail**

- [x] **Step 3: Write `src/styles/print.css`**

Token overrides carrying `!important` on every value, with the selector list including `:root:not([data-theme="light"])` and `:root[data-theme="dark"]` so it outranks the dark block. Hide rail, progress, ticks, masthead, filters, cta-row, watermark, form, grain. `break-inside: avoid-page` on sections. Print link URLs after their text.

- [x] **Step 4: Add head metadata to `src/index.html`**

`<meta name="description">` (one sentence from the design doc's Intent), `og:title`, `og:description`, `og:image`, `og:url`, `twitter:card=summary_large_image`, `<link rel="icon" href="assets/favicon.svg">`, `<link rel="canonical">`. Favicon is an inline-SVG monogram: wine `NF.` in a serif stack on the blush ground.

- [x] **Step 5: Generate `src/assets/og.png` at 1200×630**

Render the monogram plate composition to PNG with a headless Playwright screenshot of a small standalone HTML file; commit the PNG, not the generator.

- [x] **Step 6: Point the two "Download CV" buttons at `cv/navodya-fernando-cv.pdf`**

Write `src/cv/README.md` saying the PDF is supplied by Navodya and is intentionally untracked until provided.

- [x] **Step 7: Write `README.md`**

What the project is, `npm start`, `npm test`, the file map, how to deploy (upload `src/` to any static host; the current site is a CRA build and is replaced wholesale), and the open items from design doc §8.

- [x] **Step 8: Run the full suite, verify green, then commit**

```bash
npm test && git add -A && git commit -m "feat: print stylesheet, metadata, favicon and deploy docs"
```

---

## Deferred — needs Navodya, not code

Tracked in `docs/design.md` §8, not implemented here: the fourteen `TO SUPPLY` figures, where the 40 % was measured, whether any project can stop being Private, the degree title and dates, real LinkedIn/GitHub/Medium URLs, the CV PDF, and wiring the contact form to a mail service.
