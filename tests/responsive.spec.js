import { test, expect } from '@playwright/test';
import { open, PAGES, WIDTHS } from './helpers.js';

for (const width of WIDTHS) {
  test(`no horizontal page scroll at ${width}px`, async ({ page }) => {
    await page.setViewportSize({ width, height: 900 });
    for (const p of PAGES) {
      await open(page, p);
      const over = await page.evaluate(() => ({
        scroll: document.documentElement.scrollWidth,
        client: document.documentElement.clientWidth,
      }));
      expect(over.scroll, `${p} at ${width}px overflows by ${over.scroll - over.client}px`)
        .toBeLessThanOrEqual(over.client + 1);
    }
  });
}

test('tap targets in the header stay at least 44px at 360px', async ({ page }) => {
  await page.setViewportSize({ width: 360, height: 900 });
  await open(page, 'index.html');
  for (const sel of ['button.tm', 'header a.b']) {
    const box = await page.locator(sel).first().boundingBox();
    expect(box.height, sel).toBeGreaterThanOrEqual(44);
  }
});
