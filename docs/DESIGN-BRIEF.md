# Design brief: accessible Ghost theme for nonprofits

This is the general brief for the whole theme. Each preset (Clear, Warm, Bold) has its own hand-off package with exact tokens and approved comps. This document covers what applies to all of them, why, and how accessibility is enforced.

## 1. What we're building

A free, open-source (MIT) Ghost theme for small nonprofits and community groups that have one technical person at most. It's designed and tested to meet **WCAG 2.2 AA**. It's Mission to Civilize's first project (proposal: GitHub Discussion #3).

**The promise:** an organization can install the theme, set it up through Ghost Admin, and publish an accessible site without writing code. Nothing reachable through the theme's settings can make it inaccessible.

**Name:** pending a poll. Use a neutral working name in `package.json` and folder names until it's chosen.

## 2. Principles, in priority order

1. **Accessibility first.** When a design choice and an accessibility requirement conflict, accessibility wins. Judgment calls go to the maintainer, not an agent. Flag them; don't decide them.
2. **Settings can't break it.** Flexibility exists only where the theme can keep it accessible. Everything else goes through code injection, which is outside the guarantee.
3. **Calm, credible, plain.** The audience is nonprofits, not design studios. Clear structure, readable type and generous spacing beat clever layouts.
4. **Mobile first.** Design and build at phone width first, then widen.
5. **Fast and private.** Lighthouse scores near 100. The theme makes no third-party requests of its own.
6. **Simple to maintain.** Partials instead of repeated markup. Only the settings that earn their place. Ghost's own features before custom ones.

## 3. Org conventions

- Scripts are JavaScript, not TypeScript, with types from JSDoc annotations.
- Build section by section, in small, logical commits. Every commit is signed off with `git commit -s` (DCO).
- Theme files use Handlebars partials for anything that appears more than once.
- Use as little JavaScript as possible. Pages must work without it.

## 4. What users can and can't customize

| Users can | Users can't (from settings) |
| --- | --- |
| Pick a preset (Clear, Warm, Bold) | Set the page background or body text color |
| Set the primary accent (Ghost's Brand accent color) and a secondary accent | Pick colors for individual elements |
| Put the header and footer on the brand color | Change font sizes, line height or line length |
| Use Ghost's built-in heading and body font picker | Upload fonts |
| Choose Auto, Light only or Dark only for color mode | |
| Upload a logo for dark mode | |

**Why:** an organization can be sued over accessibility problems. If the theme lets users pick text and background colors, we can no longer promise it's accessible. Brand identity comes through the logo, the accents, the fonts and where color is used, which is enough for nearly every organization. A brand guide that demands, say, a colored page background behind body text is what code injection is for.

**When people ask for more options:** the answer is more tested presets, not more pickers. Requests that cross the line get a kind, public "no" that links to the code-injection docs. Each decision is recorded publicly so answers stay consistent.

### The four tests for any new setting

A setting is added only if it passes all four. There's no target number of settings.

1. It meets a real need that more than one kind of organization has.
2. It can't be done in the editor or with an existing card.
3. It can't break accessibility, or the theme corrects for it automatically.
4. A non-technical person can understand it from one sentence.

## 5. How color works

- **Presets own the surfaces.** Each preset defines background, alternate background, body text, muted text, UI borders, decorative dividers, links and the focus ring, in light and dark. These are fixed and tested.
- **Accents are only fills.** They go on buttons, bands, the header card and the brand header and footer. They're never used as a text color and never as the only way to tell things apart. Links and focus always use the preset's colors.
- **Text on an accent is always black or white, whichever contrasts more.** Mathematically, one of the two always reaches at least about 4.6:1 against any color, which clears AA's 4.5:1. The baseline is Ghost's `{{contrast_text_color}}` helper, which runs on the server and works in every browser. CSS `contrast-color()` is layered on top where browsers support it.
- **Tints** are pale mixes of an accent into the background, used for callouts and section backgrounds. Body text, muted text and links must pass on every tint.
- **Dark mode** uses the user's accent unchanged. Accent-filled elements get a 1 px border in their text color, so a dark accent like navy still reads as a shape against a dark page.
- **Fallbacks:** a missing or cleared accent falls back to the preset's default.
- **Card colors editors pick:** keep Ghost's own callout colors. They're pale, see-through tints, and all of them pass in every preset and mode. Override the two places where Ghost hard-codes white text, the accent callout and the accent button, with the black-or-white rule. The header card keeps Ghost's behavior: Ghost picks the text color from the background the editor chose.

## 6. Typography

- Each preset sets its own system font stack, with no downloads: Clear and Bold use the sans-serif stack, Warm uses the serif stack. There's no theme setting for this; Ghost's font picker is the one place to change fonts, so users never see two font controls. The picker changes the font family only; sizes, line height and line length stay locked (below).
  - **Modern sans-serif:** `ui-sans-serif, system-ui, -apple-system, 'Segoe UI', Roboto, 'Helvetica Neue', Arial, sans-serif`
  - **Classic serif:** `'Iowan Old Style', 'Palatino Linotype', Palatino, Charter, 'Bitstream Charter', Georgia, Cambria, serif`
- Support Ghost's built-in font picker through `--gh-font-heading` and `--gh-font-body`, with the theme's stack as the fallback, for example `var(--gh-font-body, var(--theme-font-body))`. Ghost loads those fonts from Bunny Fonts. That third-party request is the user's choice, and the docs say so.
- Brand fonts outside Ghost's list get a documented code-injection recipe, not a setting.
- **The type scale is locked.** Body text is 18 to 19 px depending on the preset, on every screen size, with line height 1.6 to 1.65. Reading text never runs wider than about 70 characters.

## 7. Layout

The comps are drawn at three widths: **390 px (mobile), 768 px (tablet) and 1280 px (desktop)**. These are design widths, not breakpoints. Build fluidly, and place breakpoints where the layout needs them, around 700 px and 1100 px.

| | Mobile | Tablet | Desktop |
| --- | --- | --- | --- |
| Side gutters | 20 px | 32 px | 40 px minimum |
| Page container (header, grids, bands, footer) | full width | full width | 1,120 px max, centered |
| Reading column | full width | 680 px | 680 px |
| Narrow text layout | full width | 600 px | 600 px |
| Wide images | text width | container width | 960 px |
| Full-width images | edge to edge | edge to edge | edge to edge |

**Alignment rule:** every section lines up with either the page container or the reading column. Never mix the two within a section.

**Header:**
- On mobile: the site name, Subscribe, and a Menu button with a visible label, `aria-expanded` and `aria-controls`.
- From tablet up: the navigation shows inline. The current page gets `aria-current="page"` and an underline, not color alone.

**Footer:** site name, link list and copyright, plus the address beside the site name from tablet up.

## 8. Templates

| Template | Ghost file | Purpose |
| --- | --- | --- |
| Home | `home.hbs` / `index.hbs` | Hero, key info, what the organization does, latest posts, newsletter signup |
| Post | `post.hbs` | Article with author, date, feature image, related posts and signup |
| Page (default) | `page.hbs` | Title, intro and content in the reading column |
| Page (landing) | `custom-landing.hbs` (listed as "Landing" in Ghost) | A page hero from the page's own title, excerpt and featured image, then full-width editor cards. The hero follows the page's "Show title and feature image" switch: turned off, the page is built entirely from editor cards |
| Page (narrow text) | `custom-narrow.hbs` | Policies and long text, with an optional "On this page" box |
| Tag archive | `tag.hbs` | Tag name, description, posts, pagination |
| Author archive | `author.hbs` | Photo, name, role, bio, links, posts |
| Error | `error-404.hbs`, `error.hbs` | Plain message, home button, popular links |

- **No templates for page types.** About, Programs, Get involved, Support us and Contact are documented *recipes*: instructions plus importable demo content that use the layouts and editor cards above.
- **Every Ghost editor card is styled and tested** in every preset and mode. Turn off Ghost's built-in card CSS (`card_assets` in `package.json`) and keep full control.
- **Ghost's Portal** (sign-in, signup, account) is Ghost's own UI. Document its accessibility problems and report them upstream rather than patching them.

## 9. Components (shared rules)

- **Buttons:** at least 48 px tall, real `<a>` or `<button>` elements. The primary button is the accent fill with black or white text. The secondary button is a 2 px outline in the text color.
- **Tap targets:** at least 44 × 44 px, including footer links and pagination.
- **Links in body text:** always underlined, 1 px, offset 3 px, thickening to 2 px on hover.
- **Focus:** `:focus-visible` with a 3 px solid `currentColor` outline and 3 px offset. Never remove the outline without replacing it.
- **Forms:** every input has a visible `<label>`. Input borders meet 3:1. Errors are announced and tied to their field.
- **Images:** real alt text from Ghost, responsive sizes through `img_url`. Decorative images get `alt=""`.
- **Icons:** inline SVG with `aria-hidden="true"`, next to a visible text label. Icon-only buttons get an `aria-label`.
- **Motion:** none that isn't essential. Respect `prefers-reduced-motion`.
- **Landmarks:** `header`, `nav` (labeled when there's more than one), `main`, `footer`, plus a skip link to `main`.

## 10. How accessibility is enforced

Automated checks run in CI on every pull request. A failing check blocks the merge. Manual checks run before every release.

### 10.1 The contrast script (custom, runs first)

**What it is:** a small Node script with no browser. It reads each preset's token file and computes WCAG 2.x contrast ratios with the standard relative-luminance formula. It fails the build if any required pair drops below its threshold.

**What it checks, for every preset × {light, dark}:**

| Foreground | Backgrounds | Must reach |
| --- | --- | --- |
| Body text, muted text, links | bg, alternate bg, tint, secondary tint | 4.5:1 |
| UI borders (inputs, outlined buttons) | bg, alternate bg | 3:1 |
| Focus ring color | bg, alternate bg | 3:1 |
| Ghost's callout colors (blended over bg) | with body text, muted text and links on top | 4.5:1 |

**The accent sweep:** users pick their own accents, so the script also generates a spread of accent colors. For example, 24 hues × 5 lightness steps, plus pure black, pure white and the mid-gray worst case near 18% luminance. For each one, it checks:

- The black-or-white text choice reaches 4.5:1 on the accent.
- Body text, muted text and links still reach 4.5:1 on the tints made from it.

**Output:** a readable table of every pair and its ratio, so a failure says exactly which preset, mode, pair and value broke. That same table is also how new presets are approved: a contributor's preset must pass this script before design review.

**Why a custom script:** automated page scanners only check colors that happen to appear on the page they load. This script checks every combination the settings allow, including ones no demo page shows.

### 10.2 Automated page checks (axe-core in Playwright)

**What it is:** Playwright loads the theme on a local Ghost instance seeded with demo content, and runs axe-core with the WCAG 2.0, 2.1 and 2.2 A and AA rules on every page.

**The matrix:**
- **Pages:** every template, plus the kitchen-sink page, which holds every editor card in every variation.
- **Presets:** Clear, Warm, Bold.
- **Modes:** light and dark, using `prefers-color-scheme` emulation, plus the Light-only and Dark-only settings.
- **Settings:** brand-colored header and footer on and off, and a handful of accent colors from the sweep (including a very light one and a very dark one).
- **Widths:** 390 px and 1280 px.

**Also tested in Playwright, beyond axe:**
- At 320 px wide and at 200% zoom, the page has no horizontal scrolling (WCAG reflow).
- Every interactive element is reachable by Tab, and the focused element is visible.
- With `prefers-reduced-motion` on, nothing animates.

**Limits:** axe finds roughly a third to half of real accessibility problems. Passing it means "no known automated failures," not "accessible." That's why the manual checks below exist.

### 10.3 Other automated checks

- **gscan:** Ghost's theme validator. Zero errors, and warnings reviewed.
- **Lighthouse CI:** home, post and kitchen-sink pages on mobile. Accessibility and Best Practices must score 100. Performance and SEO should score 95 or higher, with a lower score flagged for review rather than blocking the merge.
- **No third-party requests:** a Playwright check fails if any page with default settings requests a resource from another domain.

### 10.4 Manual checks (before every release)

- **Keyboard only:** complete real tasks (subscribe, open the menu, use toggles, page through archives) without a mouse.
- **Screen readers:** VoiceOver on macOS and iOS, and NVDA on Windows. Check headings, landmarks, link names, form labels and errors, and toggle cards.
- **Real content:** long titles, missing feature images, posts without excerpts, very long navigation.
- **An older browser:** an iPhone on iOS 16 or another browser without `light-dark()`. The page must be readable and usable in light mode (§10.5).
- **Disabled testers:** before v1.0 and whenever possible after. Their feedback outranks any automated result.

### 10.5 Browser support

Some visitors can't update their browser: an older iPhone stuck on iOS 16, or a hand-me-down computer. Browser support is part of accessibility, so the policy is:

- **Current browsers get the full design.** The CSS relies on features that became widely available between 2022 and 2024: `color-mix()`, `:has()` and `light-dark()`. It doesn't use cascade layers (`@layer`): a browser without them ignores every layered rule, which leaves a page with no styles at all. The stylesheets load in order (tokens, theme, content, presets) and that order, with plain selector specificity, decides which rule wins. Newer features, like `contrast-color()`, are used only as enhancements behind `@supports`.
- **Older browsers get a readable, usable page in light mode.** A fallback block at the end of `tokens.css` sets each preset's light colors when `light-dark()` isn't supported, and uses the alternate ground for tinted fields when `color-mix()` isn't either. The page won't look exactly as designed, but text, links, focus and controls keep the same tested contrast.
- **Sizes follow the visitor's browser text size.** Type and spacing are in `rem` and breakpoints in `em`, so a larger default font size enlarges the page and switches to narrower layouts sooner. Lines, corner radii and tap-target minimums stay in `px`.
- **Don't add a feature newer than this baseline** for anything that affects reading or using the page, unless it has a fallback that meets the same bar.

## 11. Documentation and wording

- The accessibility statement and theme docs must include: **"Settings can't make your site inaccessible. Custom CSS can."**
- Say the theme is *designed and tested to meet WCAG 2.2 AA*. **Never** say a site using it is "compliant." Content (alt text, captions, heading order, link text) is the site owner's responsibility, and the docs say so plainly.
- `CUSTOMIZING.md` explains the customization limits and the four tests, and the docs explain the code-injection escape hatch.
- Recipes explain how to build common nonprofit pages from layouts and cards.

## 12. Out of scope for v1.0

Payments and donation processing (link out instead), an events system or calendar (events are ordinary posts), translations and right-to-left layouts, a visitor light/dark toggle, fixes to Ghost core, and paid or premium versions.
