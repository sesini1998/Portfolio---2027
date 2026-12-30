import { test, expect } from '@playwright/test';
import { fileUrl, trackErrors, PAGES } from './helpers.js';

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
    for (const h of new Set(hrefs)) expect(PAGES, `${p} links to ${h}`).toContain(h);
  }
});
