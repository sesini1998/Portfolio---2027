import { test, expect } from '@playwright/test';
import { fileUrl } from './helpers.js';

test('the document has all eleven sheets and the right title', async ({ page }) => {
  await page.goto(fileUrl('src/index.html'));
  await expect(page.locator('section')).toHaveCount(11);
  await expect(page).toHaveTitle(/Navodya Fernando/);
});

test('every sheet the register links to exists in the document', async ({ page }) => {
  await page.goto(fileUrl('src/index.html'));
  const ids = await page.locator('section[id], footer[id]').evaluateAll((n) => n.map((e) => e.id));
  expect(ids).toEqual(expect.arrayContaining([
    'register', 'top', 'expertise', 'work', 'lms', 'spell',
    'firefox', 'record', 'skills', 'index', 'writing', 'contact',
  ]));
});
