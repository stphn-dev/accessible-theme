// Turns Playwright's JSON results into a short Markdown report for CI: the
// pull request comment and the run's summary page. Prints it to stdout.
//
// Usage (CI): node scripts/ci-report.mjs > report.md
import { existsSync, readFileSync } from 'node:fs';

const RESULTS = 'test-results/results.json';
// The comment marker, so CI updates its own comment instead of adding new ones.
const MARKER = '<!-- accessibility-report -->';
// GitHub refuses comments over 65,536 characters.
const MAX_LENGTH = 60_000;
const SHOWN_FAILURES = 30;

const runUrl = process.env.GITHUB_RUN_ID
  ? `${process.env.GITHUB_SERVER_URL}/${process.env.GITHUB_REPOSITORY}/actions/runs/${process.env.GITHUB_RUN_ID}`
  : '';
const runLink = runUrl ? ` [See the run](${runUrl}).` : '';

if (!existsSync(RESULTS)) {
  console.log(`${MARKER}\n## Accessibility checks didn't run\n\nA step before the checks failed, such as starting or seeding Ghost.${runLink}`);
  process.exit(0);
}

/**
 * @typedef {{ status: string, error?: { message?: string } }} Result
 * @typedef {{ title: string, tests: { status: string, results: Result[] }[] }} Spec
 * @typedef {{ title: string, specs?: Spec[], suites?: Suite[] }} Suite
 */
const report = JSON.parse(readFileSync(RESULTS, 'utf8'));

/** @type {{ title: string, message: string }[]} */
const failures = [];
let passed = 0;
let skipped = 0;

/** @param {Suite} suite @param {string[]} path */
function walk(suite, path) {
  // The top-level suite is the file name; leave it out of the titles.
  const here = path.length || !suite.title.endsWith('.mjs') ? [...path, suite.title] : path;
  for (const spec of suite.specs ?? []) {
    for (const test of spec.tests) {
      if (test.status === 'skipped') skipped++;
      else if (test.status === 'expected' || test.status === 'flaky') passed++;
      else {
        const result = test.results.at(-1);
        failures.push({
          title: [...here, spec.title].filter(Boolean).join(' › '),
          // Playwright colors its messages for terminals.
          message: (result?.error?.message ?? result?.status ?? 'failed').replace(/\u001b\[[0-9;]*m/g, ''),
        });
      }
    }
  }
  for (const child of suite.suites ?? []) walk(child, here);
}
for (const suite of report.suites) walk(suite, []);

const counts = `${failures.length} failed, ${passed} passed, ${skipped} skipped.`;
if (!failures.length) {
  console.log(`${MARKER}\n## ✅ Accessibility checks pass\n\n${counts}${runLink}`);
  process.exit(0);
}

let body = `${MARKER}\n## ❌ Accessibility checks failed\n\n${counts}${runLink} Failure screenshots are in the run's \`playwright-report\` artifact.\n`;
for (const { title, message } of failures.slice(0, SHOWN_FAILURES)) {
  const entry = `\n<details><summary>${title}</summary>\n\n\`\`\`\n${message.split('\n').slice(0, 40).join('\n').replaceAll('```', "'''")}\n\`\`\`\n</details>\n`;
  if (body.length + entry.length > MAX_LENGTH) break;
  body += entry;
}
const shown = (body.match(/<details>/g) ?? []).length;
if (shown < failures.length) body += `\n…and ${failures.length - shown} more. The full list is in the run's log.\n`;
console.log(body);
