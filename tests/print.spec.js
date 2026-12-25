import { test, expect } from '@playwright/test';
import { fileUrl, trackErrors } from './helpers.js';

for (const scheme of ['light', 'dark']) {
  test(`print renders on white when the OS is ${scheme}`, async ({ page }) => {
    await page.emulateMedia({ colorScheme: scheme, media: 'print' });
    await page.goto(fileUrl('src/index.html'));
    const bg = await page.locator('body').evaluate((el) => getComputedStyle(el).backgroundColor);
    expect(bg).toBe('rgb(255, 255, 255)');
    const ink = await page.locator('body').evaluate((el) => getComputedStyle(el).color);
    expect(ink).toBe('rgb(17, 17, 17)');
  });
}

test('print hides the chrome', async ({ page }) => {
  await page.emulateMedia({ media: 'print' });
  await page.goto(fileUrl('src/index.html'));
  for (const sel of ['.rail', '.masthead', '.progress', '.filters', '.grain']) {
    if (await page.locator(sel).count()) {
      await expect(page.locator(sel).first()).toBeHidden();
    }
  }
});

test('the document carries description, canonical, Open Graph and an icon', async ({ page }) => {
  await page.goto(fileUrl('src/index.html'));
  for (const sel of [
    'meta[name="description"]',
    'link[rel="canonical"]',
    'meta[property="og:title"]',
    'meta[property="og:description"]',
    'meta[property="og:image"]',
    'meta[name="twitter:card"]',
    'link[rel="icon"]',
  ]) {
    await expect(page.locator(sel)).toHaveCount(1);
  }
});

test('the page runs clean: no console or page errors', async ({ page }) => {
  const errors = trackErrors(page);
  await page.goto(fileUrl('src/index.html'));
  await page.locator('#contact').scrollIntoViewIfNeeded();
  await page.waitForTimeout(1500);
  expect(errors).toEqual([]);
});
