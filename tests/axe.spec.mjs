// Tier 1 of the test matrix: every template, in every preset, in light and
// dark (browser emulation), at 390 and 1280 px. Other settings stay at their
// defaults; the kitchen-sink tier varies them.
import { test } from '@playwright/test';
import { expectNoAxeViolations } from './helpers/axe.mjs';
import { MODES, PAGES, PRESETS, WIDTHS } from './helpers/pages.mjs';
import { restoreSettingsAfterAll, usePreset } from './helpers/settings.mjs';

restoreSettingsAfterAll();

for (const preset of PRESETS) {
  test.describe(preset, () => {
    usePreset(preset);

    for (const mode of MODES) {
      for (const width of WIDTHS) {
        test.describe(`${mode} ${width}px`, () => {
          test.use({ colorScheme: mode, viewport: { width, height: 900 } });

          for (const { name, path, pending } of PAGES) {
            test(name, async ({ page }, testInfo) => {
              test.fixme(!!pending, `Waiting for ${pending}`);
              await page.goto(path);
              await expectNoAxeViolations(page, testInfo);
            });
          }
        });
      }
    }
  });
}
