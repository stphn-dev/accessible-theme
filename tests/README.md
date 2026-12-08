# Accessibility tests

Playwright loads the theme in a local Ghost and runs axe-core (WCAG 2.0, 2.1 and 2.2, A and AA) on each page. See DESIGN-BRIEF §10.2 for what's tested and why.

## Before you run them

1. Start Ghost: `npm run ghost:up`.
2. Import the Northgate demo content (`../accessible-theme-demo/README.md`). The tests visit its pages by slug.
3. Give the tests a staff login, so they can switch the theme's settings. Copy `.env.example` to `.env` and fill it in. `.env` is ignored by git.
4. Install Playwright's browser once: `npx playwright install chromium`.

## Running

- `npm run test:a11y`: all the Playwright checks.
- `npx playwright test -g "Clear"`: only the tests whose name matches.

The tests change the theme's settings in Ghost while they run, and put the preset, color mode and brand header back when they finish. Theme settings are site-wide, so the tests run one at a time.

## The matrix

- **Tier 1** (`axe.spec.mjs`): every template × Clear, Warm and Bold × light and dark × 390 and 1280 px.
- **Tier 2** (`page-checks.spec.mjs`): every template × Clear, Warm and Bold, with default settings. No sideways scrolling at 320 px (400% zoom) or 640 px (200% zoom); every control reachable by Tab with a visible focus ring, on the control or its card; nothing moves with reduced motion on; and no requests to other sites, except Ghost's own Portal and search scripts.
- **Tier 3** (`settings.spec.mjs`): axe on the kitchen-sink page only, at 390 and 1280 px, in each preset with the brand header and footer on, with Light only and Dark only (on a device set to the other mode), and with the extremes of the accent sweep: white, black and mid-gray #767676. The tests also restore the site's accent color when they finish.
