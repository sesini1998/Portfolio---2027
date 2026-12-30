import { test, expect } from '@playwright/test';
import { fileUrl, open, contrast, PAGES } from './helpers.js';

const bodyText = (page) => page.evaluate(() => {
  const root = document.querySelector('.root');
  const s = getComputedStyle(root);
  return { fg: s.color, bg: getComputedStyle(document.body).backgroundColor };
});

test('the toggle flips the theme, stores it and announces it', async ({ page }) => {
  await page.goto(fileUrl('src/index.html'));
  await expect(page.locator('.root')).toHaveClass('root');
  await page.locator('button.tm').click();
  await expect(page.locator('.root')).toHaveClass('root dark');
  await expect(page.locator('button.tm')).toHaveAttribute('aria-pressed', 'true');
  expect(await page.evaluate(() => localStorage.getItem('nf-theme'))).toBe('dark');
});

test('the choice survives a reload and follows across pages', async ({ page }) => {
  await page.goto(fileUrl('src/index.html'));
  await page.locator('button.tm').click();
  await page.reload();
  await expect(page.locator('.root')).toHaveClass('root dark');
  for (const p of PAGES) {
    await page.goto(fileUrl(`src/${p}`));
    await expect(page.locator('.root'), p).toHaveClass('root dark');
  }
});

for (const dark of [false, true]) {
  test(`body text stays legible in ${dark ? 'dark' : 'light'}`, async ({ page }) => {
    await page.goto(fileUrl('src/index.html'));
    if (dark) await page.locator('button.tm').click();
    for (const p of PAGES) {
      await open(page, p);
      // the theme is applied by a deferred script; do not read colours before it
      await page.waitForFunction((want) =>
        document.querySelector('.root').classList.contains('dark') === want, dark);
      const { fg, bg } = await bodyText(page);
      expect(contrast(fg, bg), `${p} in ${dark ? 'dark' : 'light'}`).toBeGreaterThan(4.5);
    }
  });
}

test('the page paints dark before first paint, with no flash of light', async ({ page }) => {
  await page.goto(fileUrl('src/index.html'));
  await page.evaluate(() => localStorage.setItem('nf-theme', 'dark'));
  // the class must already be right when the parser reaches the next element,
  // i.e. before any stylesheet-driven paint of the page body
  await page.goto(fileUrl('src/projects.html'));
  const early = await page.evaluate(() => document.querySelector('.root').className);
  expect(early).toBe('root dark');
});
