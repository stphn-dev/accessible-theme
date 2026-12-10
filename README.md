# Accessible Ghost theme for nonprofits

A free, MIT-licensed [Ghost](https://ghost.org) 6 theme for small nonprofits and community groups, designed and tested to meet WCAG 2.2 AA. An organization sets it up from Ghost Admin alone, with no code: pick a preset, add a logo, cover image and accent color, and the site stays accessible whatever they choose.

**Settings can't make your site inaccessible. Custom CSS can.** Every option the theme offers has been tested. Flexibility comes from more tested presets, not more pickers.

> **Status: in development.** The setup, checks and CSS are in place; the templates are being built now, one at a time. It isn't ready to install on a real site yet.

## What it offers

- **Three presets** that share the same markup and differ only in CSS: **Clear** (tinted fields, keylines, small corners), **Warm** and **Bold**. See them in the [design comps](https://accessible-presets.mission-to-civilize.workers.dev/).
- **Light and dark**, following each visitor's device, or forced to one with the Color mode setting.
- **Ghost's own Brand settings**: logo, cover image, accent color and fonts. Text on the accent color is black or white, whichever reads better.
- **Five theme settings** in Ghost Admin (Design → Theme): Preset, Color mode, Brand-colored header and footer, Secondary accent, and a Dark-mode logo.
- **No third-party requests** from the theme, system fonts only, and pages that work without JavaScript.

## "On this page" for narrow pages

The **Narrow** page template (for policies and long text) can open with an "On this page" box. Add it yourself: put an **HTML card** first in the page and paste this, with one link per heading. Ghost gives each heading an id made from its text in lowercase, with hyphens for spaces ("Known problems" becomes `known-problems`).

```html
<nav class="plate toc" aria-labelledby="toc-title">
  <div class="plate-head">
    <h2 id="toc-title">On this page</h2>
  </div>
  <div class="plate-body">
    <ol>
      <li><a href="#first-heading">First heading</a></li>
      <li><a href="#second-heading">Second heading</a></li>
    </ol>
  </div>
</nav>
```

The theme doesn't build this box with a script: it would appear after the page loads and push the text down. If you rename a heading, update its link too.

## Known limits

- **Ghost renders toggle-card and product-card titles as `<h4>`**, which can skip a heading level. That's in Ghost's own card markup, so the theme can't fix it.
- **An uploaded logo is assumed to include its wordmark.** The theme never prints the site title next to an image logo. Ghost recommends a logo of 600 × 72 px. Without a logo, the site title is shown instead.
- **Portal** (Ghost's sign-up and account pop-up) is Ghost's own interface. The theme links to it but doesn't restyle it, and it hasn't been audited yet.
- **Search is Ghost's own search window.** The header's Search button opens it (on small screens it's the last row of the Menu), and so does Ctrl+K or Cmd+K. When it closes, the theme puts focus back where it was. Inside the window, the "Posts" label and the result excerpts are below 4.5:1 contrast. The theme can't restyle Ghost's window. Search needs JavaScript, so the button only appears with it.
- **No comments.** Ghost's comments fail WCAG AA: text contrast, a button with no name, and skipped heading levels. They also make every visitor's browser load commenters' pictures from Gravatar. So the theme leaves them out, and Ghost's Commenting setting has no effect with it. To add them anyway, put `{{comments}}` in `post.hbs` after the closing `</footer>`; the theme's accessibility promise doesn't cover them.

Problems in Ghost's and Video.js's own code, and what the theme does about each, are tracked in [docs/UPSTREAM.md](docs/UPSTREAM.md).

## Developing

You need [Node.js](https://nodejs.org) 24 or later and [Docker](https://www.docker.com/products/docker-desktop/).

```sh
git clone https://github.com/stphn-dev/accessible-theme.git
cd accessible-theme
npm install
npx playwright install chromium   # once, for the accessibility checks
npm run ghost:up                  # Ghost 6 at http://localhost:2368
npm run ghost:seed                # demo content, a local login, theme activated
```

`ghost:seed` saves the local login it creates to `.env` (git ignores it). Sign in at http://localhost:2368/ghost/ with it.

This folder is mounted into Ghost as the theme, so edits to CSS, JavaScript and templates show up on reload. After adding a new template file or changing `package.json`, run `npm run ghost:restart`.

### Commands

| Command | What it does |
|---|---|
| `npm run ghost:up` | Starts local Ghost 6 in Docker at http://localhost:2368, with this folder as the theme |
| `npm run ghost:seed` | Loads the demo content from `demo/` and activates the theme. Safe to run again |
| `npm run ghost:restart` | Restarts Ghost. Needed after adding a template or changing `package.json` |
| `npm run ghost:logs` | Ghost's logs. Look here first when something doesn't render |
| `npm run ghost:down` | Stops Ghost and keeps its data |
| `npm run ghost:reset` | Stops Ghost and **deletes its data**. Run `ghost:up` and `ghost:seed` to start fresh |
| `npm test` | All the checks below |
| `npm run test:contrast` | The color contrast check |
| `npm run test:gscan` | gscan, Ghost's theme validator |
| `npm run test:a11y` | The Playwright and axe checks. Needs Ghost running and seeded |
| `npm run screenshots -- [page ...]` | Each theme page next to its design comp. Open `screenshots/index.html` |

## How accessibility is checked

The rules are in [docs/DESIGN-BRIEF.md](docs/DESIGN-BRIEF.md) §10. In short:

- **Contrast** (`scripts/check-contrast.mjs`): every text and background pair in every preset, in light and dark, at 4.5:1 or better, including against a sweep of accent colors a user could pick.
- **gscan**: Ghost's own theme validator.
- **axe-core in Playwright** (`tests/`), WCAG 2.0, 2.1 and 2.2, A and AA, in three tiers:
  1. Every template, in every preset, light and dark, at 390 and 1280 px.
  2. On every template: no sideways scrolling at 320 px and at 200% zoom, every control reachable by Tab with a visible focus, nothing moving with reduced motion on, and no requests to other sites.
  3. The kitchen-sink page (every editor card) with each setting a user can change: brand header, forced light and dark, and extreme accent colors.

  [tests/README.md](tests/README.md) has the details.
- **By hand**, before each release: screen readers, keyboard only, zoom and more ([DESIGN-BRIEF §10.4](docs/DESIGN-BRIEF.md)). Automated checks find only part of the problems.

### In CI

GitHub Actions ([.github/workflows/check.yml](.github/workflows/check.yml)) runs on every pull request and push to `main`, in two jobs:

- **gscan and contrast**, without Ghost.
- **Accessibility**: starts Ghost in Docker, seeds it, and runs the Playwright checks. The report shows on the run's summary page and, for a pull request, in a comment that each run updates. Failure screenshots are in the run's `playwright-report` artifact.

## Demo content

`demo/` holds the Northgate Community Pantry, a fictional food pantry: posts, pages, navigation, images, and the kitchen-sink page with every editor card. The tests and screenshots use it. It's for development only and isn't part of the theme package. See [demo/README.md](demo/README.md).

## What's where

| Path | What it is |
|---|---|
| `*.hbs`, `partials/` | The Handlebars templates |
| `assets/css/` | `tokens.css` (colors and type per preset), `theme.css` (layout and components), `content.css` (editor cards), `presets.css` (what differs per preset) |
| `assets/js/theme.js` | The little JavaScript there is: the Menu button and toggle cards |
| `scripts/` | Contrast check, Ghost seeding, screenshots, the CI report |
| `tests/` | The Playwright and axe checks |
| `demo/` | Demo content for local Ghost |
| `docs/` | Product, design and build docs (below) |
| `compose.dev.yaml` | Local Ghost in Docker |

## Docs

- [docs/PRODUCT.md](docs/PRODUCT.md): who the theme is for and what it promises.
- [docs/DESIGN-BRIEF.md](docs/DESIGN-BRIEF.md): the rules: what users can and can't change, color, components, and how accessibility is checked.
- [docs/DESIGN.md](docs/DESIGN.md): the design system.
- [docs/BUILD.md](docs/BUILD.md): how the comps map to Ghost, decisions made, and the milestones.
- [docs/UPSTREAM.md](docs/UPSTREAM.md): accessibility problems in Ghost's and Video.js's own code, what the theme does about each, and whether they're reported.
- [AGENTS.md](AGENTS.md): the working rules, for people and AI agents alike.

## Contributing

Commits are small and signed off (`git commit -s`), under the [Developer Certificate of Origin](https://developercertificate.org/). Run `npm test` before you open a pull request.

## License

[MIT](LICENSE)
