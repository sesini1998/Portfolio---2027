import { test, expect } from '@playwright/test';
import { fileUrl, PAGES } from './helpers.js';

for (const p of PAGES) {
  test(`${p} has the landmarks and one first-level heading`, async ({ page }) => {
    await page.goto(fileUrl(`src/${p}`));
    await expect(page.locator('header')).toHaveCount(1);
    await expect(page.locator('footer')).toHaveCount(1);
    await expect(page.locator('h1')).toHaveCount(1);
    await expect(page.locator('html')).toHaveAttribute('lang', 'en');
  });
}

test('every image carries alt text', async ({ page }) => {
  for (const p of PAGES) {
    await page.goto(fileUrl(`src/${p}`));
    const missing = await page.locator('img').evaluateAll((imgs) =>
      imgs.filter((i) => i.getAttribute('alt') === null).map((i) => i.src));
    expect(missing, p).toEqual([]);
  }
});

test('every form field is labelled', async ({ page }) => {
  await page.goto(fileUrl('src/contact.html'));
  const unlabelled = await page.locator('input, textarea').evaluateAll((els) => els
    .filter((e) => !e.getAttribute('aria-label')
      && !e.closest('label')                                      // wrapping label
      && !(e.id && document.querySelector(`label[for="${e.id}"]`)))
    .map((e) => e.outerHTML.slice(0, 60)));
  expect(unlabelled).toEqual([]);
});

test('every control has an accessible name', async ({ page }) => {
  for (const p of PAGES) {
    await page.goto(fileUrl(`src/${p}`));
    const nameless = await page.locator('button, a[href]').evaluateAll((els) => els
      .filter((e) => !(e.textContent.trim() || e.getAttribute('aria-label')))
      .map((e) => e.outerHTML.slice(0, 70)));
    expect(nameless, p).toEqual([]);
  }
});

test('the current page is marked in the navigation', async ({ page }) => {
  await page.goto(fileUrl('src/projects.html'));
  await expect(page.locator('header a[aria-current="page"]')).toHaveText('Projects');
});

test('keyboard focus is visible', async ({ page }) => {
  await page.goto(fileUrl('src/index.html'));
  await page.keyboard.press('Tab');
  const outline = await page.evaluate(() => getComputedStyle(document.activeElement).outlineWidth);
  expect(parseFloat(outline)).toBeGreaterThan(0);
});

test('expanding controls report their state', async ({ page }) => {
  await page.goto(fileUrl('src/projects.html'));
  const tg = page.locator('article.pc').first().locator('button.tg');
  await expect(tg).toHaveAttribute('aria-expanded', 'false');
  await tg.click();
  await expect(tg).toHaveAttribute('aria-expanded', 'true');
});
