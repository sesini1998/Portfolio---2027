// What a phone gets that a desktop does not: a menu button instead of five
// nav links, and the portrait before the words. The 390px boards are their own
// design; these pin the approximation the pages actually ship.
import { test, expect } from '@playwright/test';
import { fileUrl, PAGES } from './helpers.js';

const PHONE = { width: 390, height: 780 };

test.describe('phone', () => {
  test.use({ viewport: PHONE });

  test('the menu button replaces the nav links on every page', async ({ page }) => {
    for (const p of PAGES) {
      await page.goto(fileUrl(`src/${p}`));
      await expect(page.locator('button.mb'), p).toBeVisible();
      await expect(page.locator('header nav a.nl').first(), p).toBeHidden();
    }
  });

  test('the menu opens, reports its state and closes again', async ({ page }) => {
    await page.goto(fileUrl('src/index.html'));
    const menu = page.locator('button.mb');
    const links = page.locator('header nav a.nl');
    await expect(menu).toHaveAttribute('aria-expanded', 'false');
    await menu.click();
    await expect(menu).toHaveAttribute('aria-expanded', 'true');
    await expect(links).toHaveCount(5);
    for (let i = 0; i < 5; i++) await expect(links.nth(i)).toBeVisible();
    await page.keyboard.press('Escape');
    await expect(menu).toHaveAttribute('aria-expanded', 'false');
    await expect(links.first()).toBeHidden();
  });

  test('a menu link navigates', async ({ page }) => {
    await page.goto(fileUrl('src/index.html'));
    await page.locator('button.mb').click();
    await page.locator('header nav a.nl', { hasText: 'Projects' }).click();
    await expect(page).toHaveTitle(/Projects/);
  });

  test('the portrait comes before the words', async ({ page }) => {
    await page.goto(fileUrl('src/index.html'));
    const orb = await page.locator('.orb').boundingBox();
    const h1 = await page.locator('h1').boundingBox();
    expect(orb.y, 'the portrait should sit above the name').toBeLessThan(h1.y);
  });

  test('the nav links are back on a desktop width', async ({ page }) => {
    await page.setViewportSize({ width: 1280, height: 800 });
    await page.goto(fileUrl('src/index.html'));
    await expect(page.locator('button.mb')).toBeHidden();
    await expect(page.locator('header nav a.nl').first()).toBeVisible();
  });
});

test('the Pause motion switch is gone from every page', async ({ page }) => {
  for (const p of PAGES) {
    await page.goto(fileUrl(`src/${p}`));
    await expect(page.locator('label.sw'), p).toBeHidden();
  }
});
