import { test } from '@playwright/test';
import { getSettings, setSettings } from './ghost-admin.mjs';

// The settings the tests change. Others, like the dark logo, are left alone.
const TESTED = ['preset', 'color_mode', 'brand_header_footer'];

/** Save the tested settings before this file's tests, and put them back after. */
export function restoreSettingsAfterAll() {
  /** @type {Record<string, unknown>} */
  let original = {};
  test.beforeAll(async () => {
    const all = await getSettings();
    original = Object.fromEntries(TESTED.map((key) => [key, all[key]]));
  });
  test.afterAll(async () => { await setSettings(original); });
}

/** Before the tests in this describe block, switch to a preset with default settings. @param {string} preset */
export function usePreset(preset) {
  test.beforeAll(async () => {
    await setSettings({ preset, color_mode: 'Auto', brand_header_footer: false });
  });
}
