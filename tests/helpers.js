import { pathToFileURL } from 'node:url';
import { resolve } from 'node:path';

/** Absolute file:// URL for a repo-relative path. */
export const fileUrl = (rel) => pathToFileURL(resolve(process.cwd(), rel)).href;

/** Collect page errors and console errors into one array. */
export function trackErrors(page) {
  const errors = [];
  page.on('pageerror', (e) => errors.push(String(e.message)));
  page.on('console', (m) => { if (m.type() === 'error') errors.push(m.text()); });
  return errors;
}

const srgb = (c) => { c /= 255; return c <= 0.03928 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4; };

/** Parse "rgb(r, g, b)" / "rgba(...)" into [r,g,b]; throws on anything else. */
export function parseRgb(value) {
  const m = /rgba?\(([^)]+)\)/.exec(value);
  if (!m) throw new Error(`not an rgb colour: ${value}`);
  const [r, g, b] = m[1].split(',').map((n) => parseFloat(n));
  return [r, g, b];
}

export const luminance = ([r, g, b]) => 0.2126 * srgb(r) + 0.7152 * srgb(g) + 0.0722 * srgb(b);

/** WCAG contrast ratio between two computed colour strings. */
export function contrast(fg, bg) {
  const a = luminance(parseRgb(fg));
  const b = luminance(parseRgb(bg));
  return (Math.max(a, b) + 0.05) / (Math.min(a, b) + 0.05);
}
