import { test, expect } from '@playwright/test';
import { fileUrl } from './helpers.js';

test.beforeEach(async ({ page }) => { await page.goto(fileUrl('src/index.html')); });

test('every in-page anchor resolves to an element', async ({ page }) => {
  const broken = await page.evaluate(() =>
    [...document.querySelectorAll('a[href^="#"]')]
      .map((a) => a.getAttribute('href'))
      .filter((h) => h.length > 1 && !document.querySelector(h)));
  expect(broken).toEqual([]);
});

test('the register links to twelve distinct sheets', async ({ page }) => {
  const hrefs = await page.locator('.register .ti a')
    .evaluateAll((a) => a.map((x) => x.getAttribute('href')));
  expect(hrefs).toHaveLength(12);
  expect(new Set(hrefs).size).toBe(12);
});

test('the undergraduate line is gone and fourteen TO SUPPLY cells remain', async ({ page }) => {
  await expect(page.locator('body')).not.toContainText('undergraduate');
  await expect(page.locator('.tosupply')).toHaveCount(14);
});

test('the index lists all fourteen projects, four of which have their own sheet', async ({ page }) => {
  await expect(page.locator('.index tbody tr[data-domain]')).toHaveCount(14);
  await expect(page.locator('.case-head')).toHaveCount(4);
  // the four with a sheet cross-reference it from the Ref column
  await expect(page.locator('.index tbody .no a')).toHaveCount(4);
  for (const href of ['#work', '#lms', '#spell', '#firefox']) {
    await expect(page.locator(`.index tbody .no a[href="${href}"]`)).toHaveCount(1);
  }
});

test('the four regulators and the forty per cent survived the port', async ({ page }) => {
  for (const t of ['GCAA', 'EASA', 'FAA', 'CAAC']) {
    await expect(page.locator('#lms')).toContainText(t);
  }
  await expect(page.locator('#firefox')).toContainText('operational efficiency');
});
