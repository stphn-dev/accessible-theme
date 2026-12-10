# Build brief: accessible Ghost theme for nonprofits

## 1. What we're building

The Handlebars theme behind the approved design comps at https://accessible-presets.mission-to-civilize.workers.dev/: one set of templates and partials, with three presets (Clear, Warm, Bold) selected by a theme setting and driven by CSS only. Ghost 6, MIT, WCAG 2.2 AA. The working name is pending a poll: use `accessible-theme` for `package.json`, the folder and the local Ghost theme.

## 2. Sources of truth

| Question | Where the answer is |
| --- | --- |
| What users can and can't customize, color rules, components, how accessibility is tested | `docs/DESIGN-BRIEF.md` |
| The visual system and its named rules | `docs/DESIGN.md` |
| Exact markup, classes and CSS | The comps: [`tools/partials.mjs`](https://accessible-presets.mission-to-civilize.workers.dev/tools/partials.mjs), [`tools/build.mjs`](https://accessible-presets.mission-to-civilize.workers.dev/tools/build.mjs), [`tools/cards.mjs`](https://accessible-presets.mission-to-civilize.workers.dev/tools/cards.mjs) and [`css/`](https://accessible-presets.mission-to-civilize.workers.dev/css/presets.css) |
| Which preset does what | The comps' [README](https://accessible-presets.mission-to-civilize.workers.dev/README.md), "The design" |
| Who the product is for | `docs/PRODUCT.md` |

When the comps and DESIGN-BRIEF disagree, ask. Don't pick one.

The comps are published at https://accessible-presets.mission-to-civilize.workers.dev/ and aren't in this repo. Open any page there and use the Preview settings bar to switch preset, color mode, logo, cover, featured image and brand header. During the build they're the visual target: match them, and if a comp looks wrong, say so. Once M0 copies their CSS into `assets/`, this theme is the source of truth and the comps are a historical reference.

## 3. Porting the comps

**Markup parity is the rule.** The CSS carries the preset designs, so the Handlebars must output the comps' elements, class names, attributes and nesting. Diff a rendered page against its comp when in doubt. If Ghost's markup forces a CSS change (editor cards, Portal, members forms, pagination), make the smallest change and list it in the milestone summary: what changed, where, and why. Never restyle quietly. A change that would alter how a preset looks goes to the maintainer first.

**Carry over as-is**, into `assets/`:

- `css/tokens.css`, `theme.css`, `content.css`, `presets.css`. They're keyed off attributes on `<html>`, so they need almost no change. The comps used cascade layers (`@layer`); the theme doesn't, so it degrades in browsers without them (DESIGN-BRIEF §10.5). Load the four files with `<link>` tags in that order.
- `js/theme.js` (the Menu disclosure and accessible toggle cards).
- `tools/check-contrast.mjs` goes in `scripts/` and becomes `npm run test:contrast`.

**Don't carry over** (demo only): `css/demo.css`, `js/demo.js`, the Preview settings bar, the inline BOOT script in `partials.mjs`, `tools/build.mjs`, and every `data-demo-*` attribute. The comp photos are demo content for the local Ghost instance, not theme assets. `images/CREDITS.md` has their licenses.

**Partials.** `tools/partials.mjs` and `tools/cards.mjs` were written to mirror the future partials. Port each exported function to `partials/<name>.hbs`: `header`, `footer`, `signupBand` → `signup-band`, `wayfinder`, `postCard` → `post-card`, `postRow` → `post-row`, `notice`, `directory`, `sign`, `icon` (inline SVG, `aria-hidden`), and the hero. `cards.mjs` is the kitchen-sink content: rebuild it as real editor content in local Ghost, not as a template.

## 4. Comps → templates

| Comp | Ghost file | Notes |
| --- | --- | --- |
| `index.html` | `home.hbs` | The homepage only. `index.hbs` is the paginated post list (`/page/2/`), built from the same notices. |
| `post.html` | `post.hbs` | |
| `page.html` | `page.hbs` | |
| `landing.html` | `custom-landing.hbs` | Page hero from the page's own title, excerpt and featured image, then full-width editor content |
| `narrow.html` | `custom-narrow.hbs` | "On this page" box: see section 9 |
| `tag.html` | `tag.hbs` | |
| `author.html` | `author.hbs` | |
| `404.html` | `error-404.hbs` | Always the no-image hero (`hero--plain hero--static`) |
| *(no comp)* | `error.hbs` | Same layout as the 404, with a generic message |
| `cards.html` | *(content, not a template)* | The kitchen-sink page in local Ghost, used by every test |

## 5. Demo controls → Ghost data

Each Preview-bar control stands in for something Ghost provides. Every attribute the CSS reads stays on `<html>`.

| Comp | In the theme |
| --- | --- |
| `data-preset` | Custom setting `preset` (select: Clear, Warm, Bold; default Clear), lowercased with `{{#match}}` |
| `data-color-mode` | Custom setting `color_mode` (select: Auto, Light only, Dark only → `auto` / `light` / `dark`) |
| `data-type` | Dropped. Each preset keeps its own font stack, and Ghost's font picker (through `--gh-font-body` / `--gh-font-heading` in tokens.css) is the only font control, so users don't see two. Remove the `data-type` rules from tokens.css when porting. |
| `data-brand-header` | Custom setting `brand_header_footer` (boolean) |
| `--accent-primary` | `{{@site.accent_color}}`, in an inline `<style>` in `default.hbs` |
| `--accent-secondary` | Custom setting `secondary_accent` (color) |
| `--accent-*-text` | `{{contrast_text_color @site.accent_color}}` and `{{contrast_text_color @custom.secondary_accent}}`: black or white, decided on the server (DESIGN-BRIEF §5; [helper docs](https://docs.ghost.org/themes/helpers/utility/contrast_text_color)). The helper returns `#FFFFFF` for a missing or invalid color, so give `secondary_accent` a default in `package.json`. The docs only show `@site.accent_color` as its input, so check in M1 that the secondary accent setting works with it too. The CSS `contrast-color()` refinement in tokens.css stays. |
| Dark-mode logo (`.logo-dark`) | Custom setting `logo_dark` (image), falling back to `@site.logo` |
| `data-demo-logo` | `{{#if @site.logo}}`: image logo alone, otherwise the site title as a wordmark |
| `data-demo-cover` | `{{#if @site.cover_image}}` on the homepage hero |
| `data-demo-feature` | `{{#if feature_image}}` on post and page heroes |

That's five custom settings out of Ghost's limit of 20. Each new one must pass the four tests in DESIGN-BRIEF §4.

## 6. Decisions already made

- **Clear is "tinted fields":** soft accent washes, 1 px keylines, 4 px corners. Route lines with stops were tried and rejected. Don't bring them back.
- **Light and dark** are both supported. The setting is Auto (the default), Light only or Dark only. There's no visitor toggle.
- **Logos include their wordmark.** When there's an image logo, never print the site title next to it. On the brand-colored header, an image logo sits on a small plate in the page color.
- **Focus ring:** the preset's focus color, switching to the accent's text color inside accent fills (not `currentColor`). Approved.
- **The filled secondary sign stays**, and Bold's signup band uses the secondary accent as a fill.
- **Heroes use the item's own featured image**, never only the Publication cover. Every hero has a designed no-image state: from 1100 px the statement sits on the left, with the lede and route signs on the right. The homepage hero uses the Publication cover and has the same no-image state.
- **Don't stack heroes.** Gate the template's page hero on `@page.show_title_and_feature_image`, so an editor who opens a page with a header card doesn't get two heroes.
- **The theme README must say:** Ghost renders toggle-card and product-card titles as `<h4>`, which skips a heading level, and the theme can't fix it (tracked in UPSTREAM.md). It must also say that an uploaded logo is assumed to include the wordmark (Ghost recommends 600 × 72).
- **No `routes.yaml` required.** The theme works with Ghost's default routes and doesn't assume a site structure. `/` renders `home.hbs`, `/page/2/` onward `index.hbs`. There's no separate all-posts URL, so route links like "All news" go to pages that always exist (a post's primary tag page).
- **Homepage:** `home.hbs` renders `/`. Optional theme convention: a page with the slug `home` is the homepage's editor content. Its title, excerpt and featured image (else the Publication cover) make the hero, and its content follows. Without one, the hero is the site title, description and Publication cover. The setup docs must say: the page also shows at `/home/`; its "Show title and feature image" switch has no effect on the homepage (Ghost hides it from `{{#get}}`); the slug must be exactly `home` (not `home-2`).
- **A header card first takes over the top of the page.** On the homepage and pages, content that opens with Ghost's header card hides the theme's hero or title block (CSS `:has()`), keeping its `h1` for screen readers, since the card's heading is an `h2`. Posts keep their title block. The header card's own accessibility (editor-chosen colors, lazy top image) is M2 card work.
- **Portal is Ghost's own UI.** Link to it (`data-portal="signup"`). Its accessibility problems are documented and reported upstream (docs/UPSTREAM.md), not patched.
- **Search is Ghost's own UI too.** A Search button (`data-ghost-search`) beside Subscribe, or as the last row of the Menu on small screens, opens it. theme.js returns focus on close, the one problem the theme can reach. The window's low-contrast text is listed in the README.
- **No comments.** Ghost's comments fail AA (contrast, an unnamed button, heading order) and load Gravatar for every visitor, so the theme doesn't call `{{comments}}`. The README says how to add them back. Revisit if Ghost fixes them.

## 7. Ghost details to get right

- `package.json`: `"card_assets": false`, `image_sizes` matching the comp `sizes` attributes, the custom settings above, and `posts_per_page`.
- Images: `{{img_url feature_image size="…"}}` with `srcset` and `sizes`, real alt text (`feature_image_alt`), `loading="lazy"` except the hero image.
- **The signup band is Ghost's Signup card**, added in the editor (reusable as a Snippet), not hard-coded in the shell. theme.js gives it a visible label and announces success and errors (`role="status"` / `role="alert"`). Its showing is left to Ghost: Portal reveals it once its script loads, so it doesn't appear without JavaScript. If that shows up as a layout shift in Lighthouse, revisit it then.
- The header and footer navigation use `{{navigation}}` and `{{navigation type="secondary"}}` with custom `partials/navigation.hbs`, keeping `aria-current="page"`.
- The wayfinder breadcrumb is built from the context (`{{#is}}`, primary tag, author). It doesn't appear on the homepage.
- Pagination is real links with 44 px targets, inside a labeled `nav`.
- Reference every asset with `{{asset}}`.

## 8. Milestones

Stop after each one with a summary: what changed, side-by-side screenshots, any CSS changes made to fit Ghost's markup, `npm test` results (gscan, contrast, axe and the Playwright checks) for every template so far, Lighthouse (mobile) for the pages touched, and any open questions.

**Side-by-side screenshots.** For each template touched, show the theme page next to its comp in all three presets, in light and dark, at 390 and 1280 px. Match the comp's Preview settings to the Ghost settings (logo, cover, featured image, brand header). Call out every visible difference, even one you think is fine.

- **M0: Setup and checks.** `package.json` (settings, image sizes, `card_assets`), the folder structure, the CSS and JS from the comps in `assets/`, and local Ghost running with the theme active. Seed the demo content: the Northgate posts, pages, tags, author, navigation and the kitchen-sink page. Set up the automated checks from DESIGN-BRIEF §10 now, so every later milestone runs them:
  - `npm run test:contrast`: the contrast script with the accent sweep (§10.1).
  - `npm run test:a11y`: Playwright + axe-core (WCAG 2.0, 2.1 and 2.2 A and AA) over the §10.2 matrix: presets, light and dark, the Light-only and Dark-only settings, brand header on and off, a few sweep accents, 390 and 1280 px. Plus reflow at 320 px and 200% zoom, Tab reachability with a visible focus, reduced motion, and no third-party requests (§10.2–10.3).
  - `npm test` runs gscan and both of the above.
  - `npm run ghost:seed`: one script that sets up a fresh Ghost through its setup and Admin APIs. It creates a throwaway local admin, activates the theme, imports the demo content and navigation, and can switch custom theme settings (`/ghost/api/admin/custom_theme_settings/`) so the tests can walk the settings matrix. Local setup and CI both use it, so nobody sets Ghost up by hand.
  - **GitHub Actions** (`.github/workflows/check.yml`), on every pull request and on pushes to `main`:
    - A fast job with no Ghost: `npm ci`, gscan, and the contrast script.
    - An accessibility job: start Ghost 6 in Docker with the theme mounted, wait until it responds, run `npm run ghost:seed`, install Playwright's Chromium (cached), and run `npm run test:a11y`. If it fails, upload the Playwright report and screenshots as artifacts so the failure can be seen without rerunning it locally.
    - Split the accessibility job by preset (a matrix of Clear, Warm and Bold) if one run gets slow.
    - `permissions: contents: read`, actions pinned to a version, and no secrets: the admin account exists only inside the job.
    - Report in the M0 summary how long each job takes.
  - A failure blocks the merge once the maintainer makes both jobs required checks in the repo's branch protection settings. That step is the maintainer's: list it in the M0 summary.
  Start the page list with whatever exists; each milestone adds its templates to it.
- **M1: Shell.** `default.hbs` with the `<html>` attributes from settings, the accent `<style>`, skip link, header with logo states and the Menu disclosure, footer, wayfinder. (The signup band became the editor's Signup card; see section 7.) Brand header on and off.
- **M2: Post and page.** `post.hbs`, `page.hbs`, featured image on and off, related posts ("Keep reading" directory), every editor card on the kitchen-sink page in every preset.
- **M3: Homepage.** `home.hbs`: hero with cover on and off, the door plates, the directory, the latest notices. Content source per section 9.
- **M4: Archives.** `index.hbs`, `tag.hbs`, `author.hbs`, pagination.
- **M5: Custom pages and errors.** Landing, narrow with "On this page", `error-404.hbs`, `error.hbs`.
- **M6: Release checks and docs.** Lighthouse CI on home, post and the kitchen-sink page (§10.3), and the manual release checklist from §10.4 as `docs/RELEASE-CHECKLIST.md`. README, `CUSTOMIZING.md` and the accessibility statement, including "Settings can't make your site inaccessible. Custom CSS can."

## 9. Open questions (ask, don't decide)

1. **Landing template name.** *Decided:* `custom-landing.hbs`. The hero is optional through the page's "Show title and feature image" switch (DESIGN-BRIEF §8).
2. **Homepage content.** *Decided:* the editor. A page with the slug `home`, read with `{{#get}}`, supplies the hero and the content below it (door plates, directory, buttons via a header card). No new settings. See section 6, "Homepage".
3. **"On this page" on narrow pages.** Handlebars can't read the content's headings. *Decided:* the editor writes the box in an HTML card first in the content (markup in the README); content.css keeps the plate's look inside `.gh-content`. A script was rejected: inserting the box after load shifts the layout (CLS).
4. **Header action.** The comp's header sign is "Subscribe" (Portal). Should it hide when members are off (`@site.members_enabled`), and can an org relabel it?
5. **Footer columns.** The comp has three titled link columns plus an address. Ghost's secondary navigation is one flat list. Should the footer be one list, or be grouped by a naming convention?
6. **Theme name** (pending the poll).
