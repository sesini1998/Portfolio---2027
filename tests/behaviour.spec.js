import { test, expect } from '@playwright/test';
import { fileUrl } from './helpers.js';

test('all content is readable with JavaScript disabled', async ({ browser }) => {
  const ctx = await browser.newContext({ javaScriptEnabled: false });
  const page = await ctx.newPage();
  await page.goto(fileUrl('src/index.html'));
  await expect(page.locator('h1')).toBeVisible();
  await expect(page.locator('#contact')).toBeVisible();
  await expect(page.locator('.index tbody tr').first()).toBeVisible();
  const overflow = await page.evaluate(() => getComputedStyle(document.body).overflow);
  expect(overflow, 'the cover must never leave the page scroll-locked').not.toBe('hidden');
  await expect(page.locator('.cover')).toHaveCount(0);
  await ctx.close();
});

test('reduced motion removes the cover, the band drift and the parallax', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.goto(fileUrl('src/index.html'));
  await expect(page.locator('.cover')).toHaveCount(0);
  await expect(page.locator('h1')).toBeVisible();
  await expect(page.locator('.band-track')).toHaveCSS('animation-name', 'none');
  await expect(page.locator('.grain')).toBeHidden();
});

test('the project filter narrows the index and restores it', async ({ page }) => {
  await page.goto(fileUrl('src/index.html'));
  await expect(page.locator('.index tbody tr[data-domain]')).toHaveCount(14);
  await page.locator('.filters button[data-filter="ai"]').click();
  await expect(page.locator('.index tbody tr[data-domain]:visible')).toHaveCount(3);
  await page.locator('.filters button[data-filter="all"]').click();
  await expect(page.locator('.index tbody tr[data-domain]:visible')).toHaveCount(14);
});

test('the forty-per-cent figure counts up to its final value', async ({ page }) => {
  await page.goto(fileUrl('src/index.html'));
  await page.locator('#firefox').scrollIntoViewIfNeeded();
  await expect(page.locator('#firefox .figure-big')).toHaveText('40%', { timeout: 6000 });
});

test('the drawings gain travelling pips once their sheet arrives', async ({ page }) => {
  await page.goto(fileUrl('src/index.html'));
  await page.locator('#spell').scrollIntoViewIfNeeded();
  await expect(page.locator('#spell .dwg circle.pip').first()).toBeAttached({ timeout: 6000 });
});
