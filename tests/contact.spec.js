import { test, expect } from '@playwright/test';
import { readFile, writeFile, unlink } from 'node:fs/promises';
import { fileUrl } from './helpers.js';

test('the form still works without JavaScript: it posts to the endpoint itself', async ({ browser }) => {
  const ctx = await browser.newContext({ javaScriptEnabled: false });
  const page = await ctx.newPage();
  await page.goto(fileUrl('src/index.html'));
  const form = page.locator('#cf');
  await expect(form).toHaveAttribute('method', /post/i);
  expect(await form.getAttribute('action')).toMatch(/^https:\/\/formspree\.io\/f\//);
  await expect(page.locator('#cf-bot')).toBeHidden();
  await ctx.close();
});

test('while the endpoint is still a placeholder, submitting says so and never navigates', async ({ page }) => {
  await page.goto(fileUrl('src/index.html'));
  await page.fill('#cf-name', 'Test');
  await page.fill('#cf-email', 'test@example.com');
  await page.fill('#cf-msg', 'Hello');
  await page.click('#cf button[type="submit"]');
  await expect(page.locator('#cf-status')).toContainText('not connected');
  expect(page.url()).toContain('index.html');
});

test.describe('with the endpoint filled in', () => {
  // the live branch needs a real id in the markup, so run it against a sibling copy
  // one copy per test: the suite runs parallel, so a shared file would be deleted mid-run
  let copy;
  test.beforeEach(async ({}, info) => {
    copy = `src/.contact-test-${info.workerIndex}-${info.testId}.html`;
    const html = await readFile('src/index.html', 'utf8');
    await writeFile(copy, html.replace('formspree.io/f/FORM_ID', 'formspree.io/f/testid'));
  });
  test.afterEach(() => unlink(copy));

  const fill = async (page) => {
    await page.goto(fileUrl(copy));
    await page.fill('#cf-name', 'Test');
    await page.fill('#cf-email', 'test@example.com');
    await page.fill('#cf-msg', 'Hello');
    await page.click('#cf button[type="submit"]');
  };

  test('a successful post thanks the sender and clears the fields', async ({ page }) => {
    await page.route('https://formspree.io/f/testid', (r) =>
      r.fulfill({ status: 200, body: '{"ok":true}', headers: { 'access-control-allow-origin': '*' } }));
    await fill(page);
    await expect(page.locator('#cf-status')).toContainText('Thank you');
    await expect(page.locator('#cf-msg')).toHaveValue('');
  });

  test('a rejected post offers the mailto fallback and re-enables the button', async ({ page }) => {
    await page.route('https://formspree.io/f/testid', (r) =>
      r.fulfill({ status: 500, body: '{}', headers: { 'access-control-allow-origin': '*' } }));
    await fill(page);
    await expect(page.locator('#cf-status')).toContainText('did not send');
    await expect(page.locator('#cf-status a')).toHaveAttribute('href', /^mailto:/);
    await expect(page.locator('#cf button[type="submit"]')).toBeEnabled();
  });
});
