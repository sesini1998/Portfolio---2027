import { test, expect } from '@playwright/test';
import { fileUrl } from './helpers.js';

test.beforeEach(async ({ page }) => { await page.goto(fileUrl('src/contact.html')); });

test('nothing is marked wrong before the visitor tries', async ({ page }) => {
  for (const w of ['badN', 'badE', 'badM']) {
    await expect(page.locator(`[data-when="${w}"]`)).toBeHidden();
  }
  await expect(page.locator('#n')).toHaveAttribute('aria-invalid', 'false');
});

test('an empty submit names all three problems', async ({ page }) => {
  await page.getByRole('button', { name: 'Send message' }).click();
  for (const w of ['badN', 'badE', 'badM']) {
    await expect(page.locator(`[data-when="${w}"]`), w).toBeVisible();
  }
  await expect(page.locator('#e')).toHaveAttribute('aria-invalid', 'true');
});

test('errors clear as the fields become valid', async ({ page }) => {
  await page.getByRole('button', { name: 'Send message' }).click();
  await page.locator('#n').fill('Navodya');
  await expect(page.locator('[data-when="badN"]')).toBeHidden();
  await page.locator('#e').fill('not an email');
  await expect(page.locator('[data-when="badE"]')).toBeVisible();
  await page.locator('#e').fill('nav@example.com');
  await expect(page.locator('[data-when="badE"]')).toBeHidden();
  await page.locator('#m').fill('Hello');
  await expect(page.locator('[data-when="badM"]')).toBeHidden();
});

test('the message counter tracks what has been typed', async ({ page }) => {
  const counter = page.locator('#m').locator('xpath=..').locator('span:not([data-when])');
  await expect(counter).toHaveText('0 of 500');
  await page.locator('#m').fill('Twelve chars');
  await expect(counter).toHaveText('12 of 500');
});

test('a valid submit confirms, and says where the message went', async ({ page }) => {
  await page.locator('#n').fill('Navodya');
  await page.locator('#e').fill('nav@example.com');
  await page.locator('#m').fill('Hello');
  await page.getByRole('button', { name: 'Send message' }).click();
  const ok = page.locator('[data-when="ok"]');
  await expect(ok).toBeVisible();
  await expect(ok).toContainText('navodyase.official@gmail.com');
});

test('the email address is reachable without the form at all', async ({ page }) => {
  await expect(page.locator('a[href^="mailto:navodyase.official@"]')).toBeVisible();
});
