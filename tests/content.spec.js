// What the design actually claims. These catch a port that silently drops or
// garbles content — above all the UTF-8 corruption Windows tooling causes.
import { test, expect } from '@playwright/test';
import { readFileSync } from 'node:fs';
import { fileUrl, PAGES } from './helpers.js';

test('the home page leads with the name and the role', async ({ page }) => {
  await page.goto(fileUrl('src/index.html'));
  await expect(page.locator('h1')).toContainText('Navodya');
  await expect(page.locator('h1')).toContainText('Fernando');
  await expect(page.locator('.root')).toContainText('Software Engineer');
  await expect(page.locator('.root')).toContainText('Dubai');
});

test('the real profile links are in place, not placeholders', async ({ page }) => {
  await page.goto(fileUrl('src/index.html'));
  for (const href of [
    'https://www.linkedin.com/in/sesini/',
    'https://github.com/sesini1998',
    'https://medium.com/@navodyaaluthdurage',
  ]) {
    await expect(page.locator(`a[href="${href}"]`).first(), href).toHaveCount(1);
  }
});

test('all thirteen projects are on the projects page', async ({ page }) => {
  await page.goto(fileUrl('src/projects.html'));
  await expect(page.locator('article.pc, article[data-when^="ps"]')).toHaveCount(13);
  for (const name of ['DocuTrack', 'UUDS Learning (LMS)', 'TalentCore', 'Travelogue', 'FireFox Plus']) {
    await expect(page.locator('article').filter({ hasText: name }).first(), name).toHaveCount(1);
  }
});

test('the skills page cross-references skills to projects', async ({ page }) => {
  await page.goto(fileUrl('src/skills.html'));
  await expect(page.locator('button[data-act^="g"]')).toHaveCount(45);
  // 33 of them are the honeycomb tiles, the rest plain chips
  await expect(page.locator('button.hx')).toHaveCount(33);
});

test('text survived the port with its punctuation intact', () => {
  // Windows PowerShell reads BOM-less UTF-8 as ANSI; a round trip through it
  // turns every curly quote into mojibake. This is the tripwire.
  for (const p of PAGES) {
    const src = readFileSync(`src/${p}`, 'utf8');
    expect(src, `${p} has mojibake`).not.toMatch(/Ã‚|Ã¢â‚¬|â€™|â€“|Â©/);
  }
  expect(readFileSync('src/index.html', 'utf8')).toContain('Hello, I’m');
});
