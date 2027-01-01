// The answer desk. It answers from src/scripts/chat-data.js, which the port
// harvests from the boards — so these pin that the wiring holds and that no
// answer is invented.
import { test, expect } from '@playwright/test';
import { fileUrl, trackErrors, PAGES } from './helpers.js';

const open = async (page, p = 'index.html') => {
  await page.goto(fileUrl(`src/${p}`));
  await page.locator('button.cb').click();
  return page.locator('.cw');
};

const ask = async (page, q) => {
  await page.locator('input.ci').fill(q);
  await page.locator('button.cs').click();
  return page.locator('.cm.a').last();
};

test('the bubble is on every page and opens a panel', async ({ page }) => {
  for (const p of PAGES) {
    await page.goto(fileUrl(`src/${p}`));
    await expect(page.locator('button.cb'), p).toHaveCount(1);
    await expect(page.locator('.cw'), p).toBeHidden();
  }
});

test('asking about a skill names the projects that used it', async ({ page }) => {
  await open(page);
  const a = await ask(page, 'what did she build with NestJS?');
  await expect(a).toContainText('NestJS');
  await expect(a).toContainText('DocuTrack');
});

test('a short alias still finds the skill', async ({ page }) => {
  await open(page);
  await expect(await ask(page, 'does she know react')).toContainText('ReactJS');
});

test('asking about a project answers with its own facts', async ({ page }) => {
  await open(page);
  const a = await ask(page, 'tell me about DocuTrack');
  await expect(a).toContainText('UUDS Aero');
  await expect(a).toContainText('Document tracking system');
});

test('asking about her roles lists the real timeline', async ({ page }) => {
  await open(page);
  const a = await ask(page, 'where has she worked?');
  await expect(a).toContainText('Square Software');
  await expect(a).toContainText('Product Owner');
});

test('asking how to reach her gives the real address', async ({ page }) => {
  await open(page);
  await expect(await ask(page, 'how do I contact her?')).toContainText('navodyase.official@gmail.com');
});

test('a question it cannot answer says so instead of inventing one', async ({ page }) => {
  await open(page);
  const a = await ask(page, 'what is her favourite colour?');
  await expect(a).toContainText('I do not have that one');
});

test('a question cannot inject markup into the transcript', async ({ page }) => {
  await open(page);
  await ask(page, '<img src=x onerror="window.__x=1">');
  expect(await page.evaluate(() => window.__x)).toBeUndefined();
  await expect(page.locator('.cl img')).toHaveCount(0);
});

test('the panel closes on Escape and returns focus to the bubble', async ({ page }) => {
  const panel = await open(page);
  await expect(panel).toBeVisible();
  await page.keyboard.press('Escape');
  await expect(panel).toBeHidden();
  await expect(page.locator('button.cb')).toBeFocused();
});

test('the widget loads clean on every page', async ({ page }) => {
  for (const p of PAGES) {
    const errors = trackErrors(page);
    await page.goto(fileUrl(`src/${p}`));
    await page.locator('button.cb').click();
    await page.locator('input.ci').fill('skills');
    await page.locator('button.cs').click();
    await expect(page.locator('.cm.a').last(), p).toContainText('skills in all');
    expect(errors, p).toEqual([]);
  }
});

test('asking what a project was built with lists its tools', async ({ page }) => {
  await open(page);
  const a = await ask(page, 'what was DocuTrack built with?');
  await expect(a).toContainText('NestJS');
  await expect(a).toContainText('TypeScript');
});

test('asking about a company answers with its roles and projects', async ({ page }) => {
  await open(page);
  const a = await ask(page, 'what did she do at Hayleys Advantis Limited?');
  await expect(a).toContainText('Software Engineer');
  await expect(a).toContainText('Jul 2024');
});

test('asking what she does now answers with the current roles only', async ({ page }) => {
  await open(page);
  const a = await ask(page, 'what is she doing now?');
  await expect(a).toContainText('Present');
  await expect(a).not.toContainText('Square Software');
});

test('asking where she studied answers with the real degree', async ({ page }) => {
  await open(page);
  const a = await ask(page, 'where did she study?');
  await expect(a).toContainText('B.Sc. (Hons) in Computer Science');
  await expect(a).toContainText('University of Ruhuna');
});

test('asking about certifications lists them', async ({ page }) => {
  await open(page);
  await expect(await ask(page, 'does she have any certifications?')).toContainText('HackerRank');
});

test('asking where she is based answers with the real places', async ({ page }) => {
  await open(page);
  const a = await ask(page, 'where is she based?');
  await expect(a).toContainText('Dubai');
  await expect(a).toContainText('Horana');
});

test('asking for the CV links to the file the buttons download', async ({ page }) => {
  await open(page);
  await ask(page, 'can I see her CV?');
  await expect(page.locator('.cl a.ck').last()).toHaveAttribute('href', 'cv/navodya-fernando-cv.pdf');
});

test('asking about a job title answers with that role', async ({ page }) => {
  await open(page);
  const a = await ask(page, 'has she been a product owner?');
  await expect(a).toContainText('Product Owner');
  await expect(a).not.toContainText('Trainee');
});

