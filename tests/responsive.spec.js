import { test, expect } from '@playwright/test';
import { fileUrl } from './helpers.js';

for (const w of [360, 480, 768, 1024, 1440]) {
  test(`no horizontal page overflow at ${w}px`, async ({ page }) => {
    await page.setViewportSize({ width: w, height: 900 });
    await page.goto(fileUrl('src/index.html'));
    const over = await page.evaluate(() =>
      document.documentElement.scrollWidth - document.documentElement.clientWidth);
    expect(over, `page scrolls sideways by ${over}px at ${w}`).toBeLessThanOrEqual(1);
  });
}

test('wide content scrolls inside its own container at 360px', async ({ page }) => {
  await page.setViewportSize({ width: 360, height: 900 });
  await page.goto(fileUrl('src/index.html'));
  for (const sel of ['.schematic', '.band', '.elev', '.matrix-wrap']) {
    const n = await page.locator(sel).count();
    if (n === 0) continue;
    const ok = await page.locator(sel).first()
      .evaluate((el) => getComputedStyle(el).overflowX);
    expect(['auto', 'scroll', 'hidden'], `${sel} must contain its own overflow`).toContain(ok);
  }
});

test('the contact link stays reachable in the masthead at 360px', async ({ page }) => {
  await page.setViewportSize({ width: 360, height: 900 });
  await page.goto(fileUrl('src/index.html'));
  await expect(page.locator('.masthead nav a[href="#contact"]')).toBeVisible();
});

test('an inverted section renders its own ink on its own ground', async ({ page }) => {
  await page.goto(fileUrl('src/index.html'));
  const { fg, bg } = await page.locator('section.invert').first().evaluate((el) => {
    const cs = getComputedStyle(el);
    return { fg: cs.color, bg: cs.backgroundColor };
  });
  expect(bg).not.toBe('rgba(0, 0, 0, 0)');
  // slab ink must be light; page ink is dark in the default light theme
  const [r, g, b] = /rgba?\(([^)]+)\)/.exec(fg)[1].split(',').map(Number);
  expect(r + g + b, 'inverted slab must use light ink').toBeGreaterThan(400);
});
