// The design boards are canvas templates, not HTML. These pin that nothing of
// the canvas runtime survived the port — see .claude/skills/dc-board-port.
import { test, expect } from '@playwright/test';
import { readFileSync, readdirSync } from 'node:fs';
import { execFileSync } from 'node:child_process';
import { PAGES } from './helpers.js';

const html = Object.fromEntries(PAGES.map((p) => [p, readFileSync(`src/${p}`, 'utf8')]));

const forbidden = [
  ['a template binding', /\{\{/],
  ['the canvas runtime', /support\.js|<\/?x-dc|<helmet|DCLogic/],
  ['a canvas template tag', /<sc-(if|for)\b/],
  ['a React-style event prop', / on(Click|Change|Submit|Input|Blur|KeyDown)=/],
  ['a link to a board file', /\.dc\.html/],
  ['a canvas authoring hint', /hint-placeholder/],
  ['an inline stylesheet', /<style[\s>]/],
];

for (const [name, re] of forbidden) {
  test(`no page keeps ${name}`, () => {
    for (const [p, src] of Object.entries(html)) {
      expect(src, `${p} keeps ${name}`).not.toMatch(re);
    }
  });
}

test('every page links the shared stylesheet and the shared script', () => {
  for (const [p, src] of Object.entries(html)) {
    expect(src, p).toContain('href="styles/design.css"');
    expect(src, p).toContain('src="scripts/chrome.js"');
  }
});

test('design.css is the boards\' own stylesheet, not a rewrite', () => {
  const css = readFileSync('src/styles/design.css', 'utf8');
  const board = readFileSync('reference/boards/Main.dc.html', 'utf8');
  expect(board).toContain(css.trim());
});

test('every image a page asks for is actually in the repo', () => {
  const assets = new Set(readdirSync('src/assets'));
  for (const [p, src] of Object.entries(html)) {
    for (const m of src.matchAll(/<img[^>]+src="assets\/([^"]+)"/g)) {
      expect(assets, `${p} wants ${m[1]}`).toContain(m[1]);
    }
  }
});

test('no page has drifted from its board', () => {
  // every element and every inline style the boards declare is still in the
  // page, in order; the port only ever adds branches
  const out = execFileSync('node', ['tools/port.mjs', '--diff'], { encoding: 'utf8' });
  expect(out, out).not.toMatch(/missing:/);
  for (const line of out.trim().split(/\r?\n/)) expect(line).toMatch(/0 drifted$/);
});

test('every page declares a social preview', () => {
  for (const [p, src] of Object.entries(html)) {
    expect(src, p).toContain('property="og:title"');
    expect(src, p).toContain('content="assets/og.png"');
  }
});
