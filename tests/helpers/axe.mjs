import AxeBuilder from '@axe-core/playwright';
import { expect } from '@playwright/test';

// WCAG 2.0, 2.1 and 2.2, levels A and AA (DESIGN-BRIEF §10.2).
const TAGS = ['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22a', 'wcag22aa'];

/**
 * Run axe on the page and fail with a readable list of violations.
 * The full axe results are attached to the test report.
 * @param {import('@playwright/test').Page} page
 * @param {import('@playwright/test').TestInfo} testInfo
 */
export async function expectNoAxeViolations(page, testInfo) {
  const results = await new AxeBuilder({ page }).withTags(TAGS).analyze();
  if (results.violations.length) {
    await testInfo.attach('axe-violations.json', { body: JSON.stringify(results.violations, null, 2), contentType: 'application/json' });
  }
  const summary = results.violations.map((v) =>
    `${v.id} (${v.impact}): ${v.help}\n${v.nodes.slice(0, 5).map((n) => `    ${n.target.join(' ')}`).join('\n')}`);
  expect(summary, 'axe violations').toEqual([]);
}
