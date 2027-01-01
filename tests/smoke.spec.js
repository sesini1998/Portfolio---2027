import { test, expect } from '@playwright/test';
import { existsSync } from 'node:fs';
import { fileUrl, trackErrors, PAGES } from './helpers.js';

/** The CV both Download CV buttons point at. Supplied by Navodya, gitignored. */
const CV = 'cv/navodya-fernando-cv.pdf';

for (const page_ of PAGES) {
  test(`${page_} loads clean`, async ({ page }) => {
    const errors = trackErrors(page);
    await page.goto(fileUrl(`src/${page_}`));
    await expect(page).toHaveTitle(/Navodya Fernando/);
    await expect(page.locator('.root')).toHaveCount(1);
    await expect(page.locator('header .nl')).toHaveCount(5);
    expect(errors).toEqual([]);
  });
}

test('every internal link points at a page that exists', async ({ page }) => {
  for (const p of PAGES) {
    await page.goto(fileUrl(`src/${p}`));
    const hrefs = await page.locator('a[href]').evaluateAll((as) => as
      .map((a) => a.getAttribute('href'))
      .filter((h) => h && !/^(https?:|mailto:|tel:|#)/.test(h)));
    for (const h of new Set(hrefs)) expect(PAGES.concat(CV), `${p} links to ${h}`).toContain(h);
  }
});

test('the CV the Download CV buttons point at is in place', () => {
  // not in the repository by design — see src/cv/README.md
  expect(existsSync(`src/${CV}`), `src/${CV} is missing`).toBe(true);
});
