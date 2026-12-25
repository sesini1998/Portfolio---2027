import { test, expect } from '@playwright/test';
import { readFileSync, readdirSync } from 'node:fs';
import { fileUrl } from './helpers.js';

test('the four intended families resolve on their elements', async ({ page }) => {
  await page.goto(fileUrl('src/index.html'));
  await page.evaluate(() => document.fonts.ready);
  const family = (sel) => page.locator(sel).first()
    .evaluate((el) => getComputedStyle(el).fontFamily);
  expect(await family('h1')).toContain('Bodoni Moda');
  expect(await family('.lede')).toContain('Newsreader');
  expect(await family('h3')).toContain('Jost');
  expect(await family('.note')).toContain('IBM Plex Mono');
});

test('every colour token is also declared at bare :root', () => {
  const dir = 'src/styles';
  const files = readdirSync(dir);
  expect(files, 'no stylesheets written yet').toContain('tokens.css');
  const css = readdirSync(dir).map((f) => readFileSync(`${dir}/${f}`, 'utf8')).join('\n');

  // properties assigned anywhere
  const assigned = [...css.matchAll(/(--[a-z0-9-]+)\s*:/g)].map((m) => m[1]);
  // the bare :root block is the first one, before any @media or [data-theme]
  const bare = css.slice(css.indexOf(':root {'), css.indexOf('}', css.indexOf(':root {')));
  const atRoot = new Set([...bare.matchAll(/(--[a-z0-9-]+)\s*:/g)].map((m) => m[1]));

  const missing = [...new Set(assigned)].filter((p) => !atRoot.has(p));
  expect(missing, `tokens never set at bare :root: ${missing.join(', ')}`).toEqual([]);
});
