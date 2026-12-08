// Playwright runs the accessibility checks against a local Ghost (npm run ghost:up).
// Theme settings are site-wide in Ghost, so the tests run one at a time.
import { existsSync } from 'node:fs';
import { defineConfig, devices } from '@playwright/test';

// Local Ghost login for switching theme settings; see tests/README.md.
if (existsSync('.env')) process.loadEnvFile('.env');

export default defineConfig({
  testDir: 'tests',
  globalSetup: './tests/global-setup.mjs',
  workers: 1,
  fullyParallel: false,
  forbidOnly: !!process.env.CI,
  // In CI, the JSON results feed scripts/ci-report.mjs, which writes the PR comment.
  reporter: process.env.CI
    ? [['list'], ['html', { open: 'never' }], ['json', { outputFile: 'test-results/results.json' }]]
    : 'list',
  use: {
    ...devices['Desktop Chrome'],
    baseURL: process.env.GHOST_URL || 'http://localhost:2369',
    screenshot: 'only-on-failure',
  },
});
