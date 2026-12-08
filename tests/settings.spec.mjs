// Tier 3 of the test matrix: the settings a site owner can change, tried on the
// kitchen-sink page only, since it holds every card. Each preset gets the brand
// header and footer, the Light only and Dark only modes, and the extremes of
// the accent sweep. axe runs on each, at 390 and 1280 px.
import { test } from '@playwright/test';
import { expectNoAxeViolations } from './helpers/axe.mjs';
import { DEMO_ACCENT, MODES, PRESETS, SWEEP_ACCENTS, WIDTHS } from './helpers/pages.mjs';
import { restoreSettingsAfterAll, useAccent, usePreset } from './helpers/settings.mjs';

const KITCHEN_SINK = '/every-editor-card/';

restoreSettingsAfterAll();

/**
 * axe on the kitchen sink at each width, for each emulated device mode given.
 * @param {readonly ('light' | 'dark')[]} modes
 */
function checkKitchenSink(modes) {
  for (const mode of modes) {
    for (const width of WIDTHS) {
      test(`${mode} device, ${width}px`, async ({ page }, testInfo) => {
        await page.emulateMedia({ colorScheme: mode });
        await page.setViewportSize({ width, height: 900 });
        await page.goto(KITCHEN_SINK);
        await expectNoAxeViolations(page, testInfo);
      });
    }
  }
}

for (const preset of PRESETS) {
  test.describe(preset, () => {
    test.describe('brand header and footer', () => {
      usePreset(preset, { brand_header_footer: true });
      useAccent(DEMO_ACCENT);
      checkKitchenSink(MODES);
    });

    // The forced modes matter most on a device set to the other one.
    test.describe('Light only', () => {
      usePreset(preset, { color_mode: 'Light only' });
      useAccent(DEMO_ACCENT);
      checkKitchenSink(['dark']);
    });

    test.describe('Dark only', () => {
      usePreset(preset, { color_mode: 'Dark only' });
      useAccent(DEMO_ACCENT);
      checkKitchenSink(['light']);
    });

    for (const accent of SWEEP_ACCENTS) {
      test.describe(`accent ${accent}`, () => {
        usePreset(preset);
        useAccent(accent);
        checkKitchenSink(MODES);
      });
    }
  });
}
