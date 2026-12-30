import { test, expect } from '@playwright/test';
import { fileUrl, PAGES } from './helpers.js';

test.use({ javaScriptEnabled: false });

for (const p of PAGES) {
  test(`${p} still reads without JavaScript`, async ({ page }) => {
    await page.goto(fileUrl(`src/${p}`));
    await expect(page.locator('h1, h2').first()).toBeVisible();
    const scrollable = await page.evaluate(() => {
      const d = document.scrollingElement;
      return getComputedStyle(document.body).overflowY !== 'hidden' &&
        getComputedStyle(d).overflowY !== 'hidden';
    });
    expect(scrollable, `${p} is scroll-locked`).toBe(true);
  });
}

test('the projects page shows every project, unfiltered, with no JS', async ({ page }) => {
  await page.goto(fileUrl('src/projects.html'));
  await expect(page.locator('article.pc')).toHaveCount(7);
  await expect(page.locator('article[data-when^="ps"]')).toHaveCount(6);
  await expect(page.locator('[data-when="none"]')).toBeHidden();
});

test('the skills panel shows a real answer with no JS', async ({ page }) => {
  await page.goto(fileUrl('src/skills.html'));
  const panel = page.locator('.root div[aria-live="polite"]');
  await expect(panel.locator('p').first()).toHaveText('PostgreSQL');
  await expect(panel.locator('div.up')).toHaveCount(2);
});
