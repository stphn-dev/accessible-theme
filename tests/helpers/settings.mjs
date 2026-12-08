import { test } from '@playwright/test';
import { getAccent, getSettings, setAccent, setSettings } from './ghost-admin.mjs';

// The settings the tests change. Others, like the dark logo, are left alone.
const TESTED = ['preset', 'color_mode', 'brand_header_footer'];

/** Save the tested settings and the accent before this file's tests, and put them back after. */
export function restoreSettingsAfterAll() {
  /** @type {Record<string, unknown>} */
  let original = {};
  let accent = '';
  test.beforeAll(async () => {
    const all = await getSettings();
    original = Object.fromEntries(TESTED.map((key) => [key, all[key]]));
    accent = await getAccent();
  });
  test.afterAll(async () => {
    await setSettings(original);
    await setAccent(accent);
  });
}

/**
 * Before the tests in this describe block, switch to a preset with default
 * settings, plus any overrides.
 * @param {string} preset
 * @param {Record<string, unknown>} [overrides]
 */
export function usePreset(preset, overrides = {}) {
  test.beforeAll(async () => {
    await setSettings({ preset, color_mode: 'Auto', brand_header_footer: false, ...overrides });
  });
}

/** Before the tests in this describe block, set the site's accent color. @param {string} hex */
export function useAccent(hex) {
  test.beforeAll(async () => { await setAccent(hex); });
}
