import { test, expect } from '@playwright/test';
import { fileUrl, parseRgb, luminance, PAGES } from './helpers.js';

test('the page prints on white even from a dark visit', async ({ page }) => {
  await page.goto(fileUrl('src/index.html'));
  await page.locator('button.tm').click();
  await page.emulateMedia({ media: 'print' });
  for (const p of PAGES) {
    await page.goto(fileUrl(`src/${p}`));
    const bg = await page.evaluate(() => getComputedStyle(document.body).backgroundColor);
    expect(luminance(parseRgb(bg)), `${p} prints on ${bg}`).toBeGreaterThan(0.9);
  }
});

test('print hides the controls that mean nothing on paper', async ({ page }) => {
  await page.goto(fileUrl('src/contact.html'));
  await page.emulateMedia({ media: 'print' });
  await expect(page.locator('button.tm')).toBeHidden();
  await expect(page.locator('form')).toBeHidden();
});

test('print spells out link targets', async ({ page }) => {
  await page.goto(fileUrl('src/index.html'));
  await page.emulateMedia({ media: 'print' });
  const content = await page.evaluate(() => {
    const a = document.querySelector('a[href^="https://www.linkedin.com"]');
    return getComputedStyle(a, '::after').content;
  });
  expect(content).toContain('linkedin.com');
});
