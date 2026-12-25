import { test, expect } from '@playwright/test';
import { fileUrl } from './helpers.js';

test('a skip link is the first focusable element and targets the content', async ({ page }) => {
  await page.goto(fileUrl('src/index.html'));
  await page.keyboard.press('Tab');
  const focused = page.locator(':focus');
  await expect(focused).toHaveClass(/skip/);
  await expect(focused).toHaveAttribute('href', '#top');
});

test('every figure drawing carries an accessible name', async ({ page }) => {
  await page.goto(fileUrl('src/index.html'));
  const unnamed = await page.evaluate(() =>
    [...document.querySelectorAll('.dwg svg, .elev svg')]
      .filter((s) => !(s.getAttribute('aria-label') || '').trim()
                  && !(s.querySelector('title')?.textContent || '').trim())
      .length);
  expect(unnamed).toBe(0);
});

test('the filter buttons are reachable and expose their state', async ({ page }) => {
  await page.goto(fileUrl('src/index.html'));
  const btns = page.locator('.filters button');
  await expect(btns).toHaveCount(5);
  for (let i = 0; i < 5; i++) {
    await expect(btns.nth(i)).toHaveAttribute('aria-pressed', /true|false/);
  }
});

test('every form control has a label', async ({ page }) => {
  await page.goto(fileUrl('src/index.html'));
  const orphans = await page.evaluate(() =>
    [...document.querySelectorAll('input, textarea')]
      .filter((el) => !el.id || !document.querySelector(`label[for="${el.id}"]`))
      .length);
  expect(orphans).toBe(0);
});
