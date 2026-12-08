#!/usr/bin/env node
// Checks every required color pair for every preset in both modes, plus a
// sweep of accent colors a user could pick and Ghost's callout colors
// (DESIGN-BRIEF.md §10.1). Also checks that the fallback for browsers without
// light-dark() uses exactly the light colors (DESIGN-BRIEF.md §10.5).
// Usage: node scripts/check-contrast.mjs [--verbose]
// Exits 1 when any check fails.

import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';

const tokensPath = fileURLToPath(new URL('../assets/css/tokens.css', import.meta.url));
const verbose = process.argv.includes('--verbose');

/** @typedef {[number, number, number]} RGB */

/** @param {string} hex @returns {RGB} */
function parseHex(hex) {
  const h = hex.replace('#', '');
  return /** @type {RGB} */ ([0, 2, 4].map((i) => parseInt(h.slice(i, i + 2), 16)));
}

/** @param {RGB} rgb */
function toHex(rgb) {
  return '#' + rgb.map((c) => Math.round(c).toString(16).padStart(2, '0')).join('').toUpperCase();
}

/** @param {RGB} rgb */
function luminance(rgb) {
  const [r, g, b] = rgb.map((c) => {
    const s = c / 255;
    return s <= 0.04045 ? s / 12.92 : ((s + 0.055) / 1.055) ** 2.4;
  });
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
}

/** @param {RGB} a @param {RGB} b */
function ratio(a, b) {
  const [l1, l2] = [luminance(a), luminance(b)].sort((x, y) => y - x);
  return (l1 + 0.05) / (l2 + 0.05);
}

/** color-mix(in srgb, top p, bottom), also how a see-through color blends over a ground. @param {RGB} top @param {RGB} bottom @param {number} p */
function mix(top, bottom, p) {
  return /** @type {RGB} */ (top.map((c, i) => c * p + bottom[i] * (1 - p)));
}

/** Black or white, whichever contrasts more. @param {RGB} fill @returns {RGB} */
function textOn(fill) {
  return ratio(fill, [0, 0, 0]) >= ratio(fill, [255, 255, 255]) ? [0, 0, 0] : [255, 255, 255];
}

/** @param {number} h @param {number} s @param {number} l @returns {RGB} */
function hsl(h, s, l) {
  /** @param {number} n */
  const k = (n) => (n + h / 30) % 12;
  const a = s * Math.min(l, 1 - l);
  /** @param {number} n */
  const f = (n) => l - a * Math.max(-1, Math.min(k(n) - 3, Math.min(9 - k(n), 1)));
  return [f(0) * 255, f(8) * 255, f(4) * 255];
}

// ---- Parse tokens.css ----
const css = readFileSync(tokensPath, 'utf8');

// The fallback block for old browsers is checked separately below, so the
// preset blocks are read only from the part of the file before it.
const fallbackStart = css.indexOf('@supports not (color: light-dark(');
if (fallbackStart < 0) throw new Error('tokens.css: the light-dark() fallback block is missing');
const main = css.slice(0, fallbackStart);
const fallback = css.slice(fallbackStart);

/** @param {string} source @returns {Record<string, Record<string, string>>} */
function presetBlocks(source) {
  /** @type {Record<string, Record<string, string>>} */
  const out = {};
  for (const [, name, body] of source.matchAll(/:root\[data-preset="(\w+)"\]\s*\{([^}]*)\}/g)) {
    out[name] ??= {};
    for (const [, prop, value] of body.matchAll(/--([\w-]+):\s*([^;]+);/g)) out[name][prop] = value.trim();
  }
  return out;
}

const presets = presetBlocks(main);
const fallbackPresets = presetBlocks(fallback);

/** @type {Record<string, {rgb: RGB, alpha: number}>} */
const callouts = {};
for (const [, name, r, g, b, a] of main.matchAll(/--callout-(\w+):\s*rgba\(\s*(\d+),\s*(\d+),\s*(\d+),\s*([\d.]+)\s*\);/g)) {
  callouts[name] = { rgb: [+r, +g, +b], alpha: +a };
}
if (!Object.keys(callouts).length) throw new Error('tokens.css: no --callout-* colors found');

const roles = ['bg', 'alt', 'text', 'muted', 'border', 'link', 'focus'];
/** @param {string} value @param {'light'|'dark'} mode */
function pick(value, mode) {
  const m = value.match(/light-dark\(\s*(#[0-9a-fA-F]{6})\s*,\s*(#[0-9a-fA-F]{6})\s*\)/);
  if (m) return parseHex(mode === 'light' ? m[1] : m[2]);
  return parseHex(value);
}

// Accent sweep: 24 hues x 5 lightness steps, plus black, white and the mid-gray worst case.
/** @type {RGB[]} */
const sweep = [[0, 0, 0], [255, 255, 255], [118, 118, 118], [119, 119, 119]];
for (let h = 0; h < 360; h += 15) for (const l of [0.2, 0.35, 0.5, 0.65, 0.8]) sweep.push(hsl(h, 0.85, l));

let failures = 0;
/** @type {string[]} */
const rows = [];

/** @param {string} label @param {number} r @param {number} min */
function check(label, r, min) {
  const ok = r >= min;
  if (!ok) failures++;
  if (!ok || verbose) rows.push(`${ok ? 'pass' : 'FAIL'}  ${r.toFixed(2).padStart(6)}:1  (needs ${min})  ${label}`);
  return r;
}

/** @param {string} message */
function fail(message) {
  failures++;
  rows.push(`FAIL  ${message}`);
}

for (const [name, t] of Object.entries(presets)) {
  if (!t.bg) continue;

  // The fallback must use exactly the light colors, so the light results below hold for it.
  for (const role of Object.keys(t).filter((k) => t[k].startsWith('light-dark('))) {
    const expected = toHex(pick(t[role], 'light'));
    const actual = fallbackPresets[name]?.[role];
    if (!actual) fail(`${name} fallback: --${role} is missing (light value ${expected})`);
    else if (actual.toUpperCase() !== expected) fail(`${name} fallback: --${role} is ${actual}, light value is ${expected}`);
    else if (verbose) rows.push(`pass  ${name} fallback: --${role} matches the light value ${expected}`);
  }

  for (const mode of /** @type {const} */ (['light', 'dark'])) {
    const c = Object.fromEntries(roles.map((r) => [r, pick(t[r], mode)]));
    const p = parseFloat(t[mode === 'light' ? 'tint-light' : 'tint-dark']) / 100;
    const primary = parseHex(t['primary-default']);
    const secondary = parseHex(t['secondary-default']);
    const grounds = {
      bg: c.bg,
      alt: c.alt,
      tint: mix(primary, c.bg, p),
      tint2: mix(secondary, c.bg, p),
    };
    const tag = `${name} ${mode}`;
    let worstText = Infinity;
    for (const fg of ['text', 'muted', 'link']) {
      for (const [g, ground] of Object.entries(grounds)) {
        worstText = Math.min(worstText, check(`${tag}: ${fg} on ${g}`, ratio(c[fg], ground), 4.5));
      }
    }
    for (const fg of ['border', 'focus']) {
      for (const g of /** @type {const} */ (['bg', 'alt'])) check(`${tag}: ${fg} on ${g}`, ratio(c[fg], grounds[g]), 3);
    }
    for (const [label, accent] of /** @type {const} */ ([['primary', primary], ['secondary', secondary]])) {
      check(`${tag}: text on default ${label} ${toHex(accent)}`, ratio(textOn(accent), accent), 4.5);
    }

    // Ghost's callout colors are see-through: blend each over the page color.
    let worstCallout = Infinity;
    for (const [color, { rgb, alpha }] of Object.entries(callouts)) {
      const ground = mix(rgb, c.bg, alpha);
      for (const fg of ['text', 'muted', 'link']) {
        worstCallout = Math.min(worstCallout, check(`${tag}: ${fg} on ${color} callout ${toHex(ground)}`, ratio(c[fg], ground), 4.5));
      }
    }

    // Sweep
    let worst = { r: Infinity, label: '' };
    for (const accent of sweep) {
      const onAccent = ratio(textOn(accent), accent);
      if (onAccent < worst.r) worst = { r: onAccent, label: `black/white on ${toHex(accent)}` };
      const tint = mix(accent, c.bg, p);
      for (const fg of ['text', 'muted', 'link']) {
        const r = ratio(c[fg], tint);
        if (r < worst.r) worst = { r, label: `${fg} on tint of ${toHex(accent)}` };
      }
    }
    check(`${tag}: accent sweep worst case (${worst.label})`, worst.r, 4.5);
    if (!verbose) rows.push(`info  ${tag}: lowest body-text pair ${worstText.toFixed(2)}:1, lowest callout pair ${worstCallout.toFixed(2)}:1, sweep worst ${worst.r.toFixed(2)}:1`);
  }
}

console.log(rows.join('\n'));
console.log(failures ? `\n${failures} check(s) failed.` : '\nAll checks pass.');
process.exit(failures ? 1 : 0);
