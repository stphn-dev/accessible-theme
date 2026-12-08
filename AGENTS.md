# Accessible Ghost theme for nonprofits (working name)

A free, MIT-licensed Ghost 6 theme for small nonprofits, designed and tested to meet WCAG 2.2 AA. It has three presets (Clear, Warm, Bold) that share the same markup. Only the CSS differs between them.

Read these before changing anything:

1. `docs/PRODUCT.md`: who the theme is for and what it promises.
2. `docs/DESIGN-BRIEF.md`: the product rules (what users can and can't customize, color, components, how accessibility is enforced).
3. `docs/DESIGN.md`: the design system (Civic Wayfinding: signs, directory, door plates, "you are here").
4. `docs/BUILD.md`: how the theme maps to the design comps, the decisions already made, Ghost details, milestones and open questions.

## Commands

| Command | What it does |
|---|---|
| `npm install` | Installs the dev-only test tools: gscan, Playwright and axe. Then `npx playwright install chromium` once |
| `npm run ghost:up` | Starts local Ghost 6 in Docker at http://localhost:2369 with this folder mounted as the theme `accessible-theme` |
| `npm run ghost:seed` | Sets up local Ghost with the demo content in `demo/` and activates the theme. On a fresh Ghost it creates a local login and saves it to `.env`. Safe to run again |
| `npm run ghost:restart` | Restarts Ghost. Needed after adding a template file or changing `package.json` |
| `npm run ghost:logs` | Ghost's logs. Check here first when something doesn't render |
| `npm run ghost:down` | Stops Ghost and keeps its data. `npm run ghost:reset` wipes it |
| `npm test` | gscan (`--v6`), the contrast script, and the Playwright + axe checks. Must pass before any commit. The Playwright checks need local Ghost, seeded with `npm run ghost:seed` |
| `npm run test:a11y` | Only the Playwright + axe checks |
| `npm run screenshots -- [page ...]` | Each theme page next to its comp, in every preset, light and dark, at 390 and 1280 px. Open `screenshots/index.html`. Narrow it with `--presets=clear`, `--modes=light` or `--widths=390` |

## Hard rules

- **No build step.** The theme is plain Handlebars, CSS and JavaScript, served as-is. Dev-only test tools are the only dependencies. Ask before adding anything else.
- **JavaScript is plain JS with JSDoc types**, as native ES modules. Use as little as possible. Every page must work without it.
- **Partials for anything that appears more than once.** Pass values as parameters; don't copy a block with small differences.
- **Colors come from tokens.** No hex values outside `assets/css/tokens.css`. The contrast script parses that file, so keep its one-declaration-per-line format.
- **Accents are fills only.** They're never used as a text color. Text on an accent is black or white.
- **No third-party requests from the theme.** Use system font stacks only. If Ghost injects a third-party request through `{{ghost_head}}`, list it in the summary; don't hack around it.
- **`card_assets` off.** The theme styles every editor card itself.
- **Commits are small and signed off** (`git commit -s`, DCO). Commit only when the maintainer asks.

## Accessibility

The goal is zero known issues against WCAG 2.2 AA, in every preset, in light and dark, with the brand header on and off.

- Semantic HTML first. Landmarks, a skip link, one `h1`, headings in order, real `<a>` and `<button>`.
- Visible `:focus-visible` on everything. Tap targets of at least 44 px, buttons at least 48 px tall.
- No horizontal scrolling at 320 px wide or at 200% zoom. Respect `prefers-reduced-motion`.
- Run `npm test` and Lighthouse (mobile), and try each section by keyboard alone, before calling it done. Automated checks catch only part of the problems; DESIGN-BRIEF §10.4 lists the manual checks.

**Judgment calls belong to the maintainer.** When an accessibility question has no clear answer, stop, explain the options and ask. Record the decision in a code comment or the README.
