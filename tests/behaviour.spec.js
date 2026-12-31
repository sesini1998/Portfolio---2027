import { test, expect } from '@playwright/test';
import { fileUrl } from './helpers.js';

const count = (page) => page.locator('button.c[data-act="pick"]').first()
  .locator('xpath=..').locator('span[aria-live]').innerText();

test.describe('projects', () => {
  test.beforeEach(async ({ page }) => { await page.goto(fileUrl('src/projects.html')); });

  test('a facet narrows the list and the count follows', async ({ page }) => {
    expect(await count(page)).toBe('13 projects');
    await page.getByRole('button', { name: 'Aviation', exact: true }).click();
    expect(await count(page)).toBe('1 project');
    await expect(page.getByRole('button', { name: 'Aviation', exact: true }))
      .toHaveAttribute('aria-pressed', 'true');
    // the one chip whose label round-trips through an HTML entity
    await page.getByRole('button', { name: 'Enterprise & HR', exact: true }).click();
    expect(await count(page)).toBe('2 projects');
  });

  test('search matches technology, and the empty state offers a way back', async ({ page }) => {
    const box = page.locator('input[data-act="setQ"]');
    await box.fill('docker');
    expect(await count(page)).toBe('1 project');
    await box.fill('nothing matches this');
    expect(await count(page)).toBe('0 projects');
    await expect(page.locator('[data-when="none"]')).toBeVisible();
    await page.locator('[data-act="reset"]').click();
    expect(await count(page)).toBe('13 projects');
    await expect(box).toHaveValue('');
  });

  test('the layout toggle swaps grid for list', async ({ page }) => {
    const grid = page.locator('div[data-when="hasWork"].cq .pg');
    await expect(grid).toHaveClass('pg');
    await page.locator('[data-act="toList"]').click();
    await expect(grid).toHaveClass('pg list');
    await expect(page.locator('[data-act="toList"]')).toHaveAttribute('aria-pressed', 'true');
    await page.locator('[data-act="toGrid"]').click();
    await expect(grid).toHaveClass('pg');
  });

  test('the case-study carousel moves by tab and by arrow', async ({ page }) => {
    const panels = page.locator('[data-when^="sel"]');
    await expect(panels.nth(0)).toBeVisible();
    await page.locator('button.tb[data-act="go3"]').click();
    await expect(panels.nth(3)).toBeVisible();
    await expect(panels.nth(0)).toBeHidden();
    await expect(page.locator('.tabs.five .ind')).toHaveClass('ind i3');
    await page.locator('[data-act="next"]').click();
    await expect(panels.nth(4)).toBeVisible();
    await page.locator('[data-act="next"]').click();   // wraps
    await expect(panels.nth(0)).toBeVisible();
  });

  test('a card expands to its full text and collapses again', async ({ page }) => {
    const card = page.locator('article.pc').first();
    const tg = card.locator('button.tg');
    await expect(card.locator('[data-when="on"]')).toBeHidden();
    await tg.click();
    await expect(card).toHaveClass('pc open');
    await expect(card.locator('[data-when="on"]')).toBeVisible();
    await expect(tg).toHaveAttribute('aria-expanded', 'true');
    await tg.click();
    await expect(card).toHaveClass('pc lift');
    await expect(card.locator('[data-when="on"]')).toBeHidden();
  });

  test('only one card is open at a time', async ({ page }) => {
    const cards = page.locator('article.pc');
    await cards.nth(0).locator('button.tg').click();
    await cards.nth(1).locator('button.tg').click();
    await expect(cards.nth(0)).toHaveClass('pc lift');
    await expect(cards.nth(1)).toHaveClass('pc open');
  });
});

test.describe('skills', () => {
  test('picking a skill refills the panel with the projects that used it', async ({ page }) => {
    await page.goto(fileUrl('src/skills.html'));
    const panel = page.locator('.root div[aria-live="polite"]');
    await expect(panel.locator('p').first()).toHaveText('ReactJS');
    await page.getByRole('button', { name: 'JWT', exact: true }).click();
    await expect(panel.locator('p').first()).toHaveText('JWT');
    await expect(panel.locator('p').nth(1)).toHaveText('Used in 6 projects');
    await expect(panel.locator('div.up')).toHaveCount(6);
    await expect(page.getByRole('button', { name: 'JWT', exact: true }))
      .toHaveAttribute('aria-pressed', 'true');
    await expect(page.locator('button[data-act^="g"][aria-pressed="true"]')).toHaveCount(1);
  });
});

test('the header hides when scrolling down and comes back on the way up', async ({ page }) => {
  await page.setViewportSize({ width: 1280, height: 800 });
  await page.goto(fileUrl('src/index.html'));
  const header = page.locator('header.hd');
  await expect(header).toHaveClass('hd');
  await page.mouse.wheel(0, 1200);
  await expect(header).toHaveClass('hd up');
  await page.mouse.wheel(0, -400);
  await expect(header).toHaveClass('hd');
});
