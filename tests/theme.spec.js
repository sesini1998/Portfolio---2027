import { test, expect } from '@playwright/test';
import { fileUrl, contrast, parseRgb } from './helpers.js';

const CASES = [
  ['light',         'light', null],
  ['dark-system',   'dark',  null],    // the un-stamped default: the classic bug
  ['dark-stamped',  'dark',  'dark'],
  ['light-stamped', 'dark',  'light'], // an explicit light choice beats a dark OS
  ['dark-on-light-os', 'light', 'dark'],
];

for (const [name, colorScheme, stamp] of CASES) {
  test(`body ink reads against its own ground in ${name}`, async ({ page }) => {
    await page.emulateMedia({ colorScheme });
    await page.goto(fileUrl('src/index.html'));
    if (stamp) await page.evaluate((s) => { document.documentElement.dataset.theme = s; }, stamp);

    const { fg, bg } = await page.evaluate(() => {
      const cs = getComputedStyle(document.body);
      return { fg: cs.color, bg: cs.backgroundColor };
    });
    expect(bg, 'body must paint its own ground, never inherit the host').not.toBe('rgba(0, 0, 0, 0)');
    expect(parseRgb(bg)).toHaveLength(3);
    expect(contrast(fg, bg)).toBeGreaterThanOrEqual(4.5);
  });

  test(`an inverted slab reads against its own ground in ${name}`, async ({ page }) => {
    await page.emulateMedia({ colorScheme });
    await page.goto(fileUrl('src/index.html'));
    if (stamp) await page.evaluate((s) => { document.documentElement.dataset.theme = s; }, stamp);

    const { fg, bg, mark } = await page.locator('section.invert').first().evaluate((el) => {
      const cs = getComputedStyle(el);
      return {
        fg: cs.getPropertyValue('--ink').trim(),
        bg: cs.getPropertyValue('--paper').trim(),
        mark: cs.getPropertyValue('--mark').trim(),
      };
    });
    const hex = (h) => {
      const v = h.replace('#', '');
      return `rgb(${parseInt(v.slice(0, 2), 16)}, ${parseInt(v.slice(2, 4), 16)}, ${parseInt(v.slice(4, 6), 16)})`;
    };
    expect(contrast(hex(fg), hex(bg))).toBeGreaterThanOrEqual(4.5);
    expect(contrast(hex(mark), hex(bg)), 'the accent must stay legible on the slab').toBeGreaterThanOrEqual(3);
  });
}

test('the inverted slab is the opposite ground from the page in every state', async ({ page }) => {
  for (const [name, colorScheme] of [['light', 'light'], ['dark', 'dark']]) {
    await page.emulateMedia({ colorScheme });
    await page.goto(fileUrl('src/index.html'));
    const [pagePaper, slabPaper] = await page.evaluate(() => [
      getComputedStyle(document.documentElement).getPropertyValue('--paper').trim(),
      getComputedStyle(document.querySelector('section.invert')).getPropertyValue('--paper').trim(),
    ]);
    expect(slabPaper, `${name}: slab must not share the page ground`).not.toBe(pagePaper);
  }
});
