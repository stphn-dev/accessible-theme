# Upstream fixes

Accessibility problems in code the theme doesn't own: Ghost and the vendored Video.js player. Some the theme works around; others it can only document. Fixing them at the source helps every Ghost site, and lets the theme drop its workarounds.

Ghost is one repository, [TryGhost/Ghost](https://github.com/TryGhost/Ghost):

- `koenig/kg-default-nodes`: editor card HTML
- `ghost/core`: helpers and their templates
- `clients/portal`, `clients/sodo-search` and `clients/comments-ui`: Portal, search and comments

Video.js is [videojs/video.js](https://github.com/videojs/video.js) (`packages/html`).

**Status** is one of: *not reported*, *reported* (with a link), *fixed in* (a version). When a fix ships, remove the theme's workaround and note the version here.

## Ghost: editor card HTML (`koenig/kg-default-nodes`)

### Toggle and product card titles are `<h4>`
- **Problem:** the level is fixed, so it skips levels under an `h2`.
- **WCAG:** 1.3.1, heading order.
- **Theme:** can't change it; listed in the README's known limits.
- **Status:** not reported.

### Toggle card's button is separate from its heading
- **Problem:** the heading and an icon-only button are separate elements, so the heading isn't the control.
- **WCAG:** 4.1.2.
- **Theme:** rebuilds it as one button inside the heading (`initToggles` in theme.js).
- **Status:** not reported.

### Signup card has no label, and every card uses `id="email"`
- **Problem:** the email field has only a placeholder for a label. Every card on a page uses the same id. Success and error messages aren't announced.
- **WCAG:** 1.3.1, 3.3.2, 4.1.2 and 4.1.3.
- **Theme:** adds a label and unique ids, and announces messages through live regions (`initSignupCards`).
- **Status:** not reported.

### File card's link name ends in "download-circle"
- **Problem:** the icon SVG's `<title>` becomes part of the link's name.
- **WCAG:** 2.4.4, 2.5.3.
- **Theme:** removes the title (`initCardLabels`).
- **Status:** not reported.

### Product card's star rating has no text alternative
- **Problem:** five unlabeled SVGs; the rating isn't available to screen readers.
- **WCAG:** 1.1.1.
- **Theme:** names the row "Rated N out of 5" (`initCardLabels`).
- **Status:** not reported.

### Audio card thumbnail has `alt="audio-thumbnail"`
- **Problem:** a decorative image with a meaningless text alternative.
- **WCAG:** 1.1.1.
- **Theme:** sets `alt=""` (`initMedia`).
- **Status:** not reported.

## Ghost: core (`ghost/core`)

### The default gated-post box sets text in the accent color
- **Problem:** the box in `frontend/helpers/tpl/content-cta.hbs` uses the site accent as the button's text color. Contrast depends on whatever accent the site picks.
- **WCAG:** 1.4.3.
- **Theme:** overrides it with `partials/content-cta.hbs`.
- **Status:** not reported.

## Ghost: search (`clients/sodo-search`)

### Low-contrast text
- **Problem:** the "Posts" section label and the result excerpts are below 4.5:1 (axe: 4 nodes).
- **WCAG:** 1.4.3.
- **Theme:** can't style inside the iframe; listed in the README.
- **Status:** not reported.

### Focus isn't returned on close
- **Problem:** after Escape, focus goes to the top of the page, not the control that opened search.
- **WCAG:** 2.4.3.
- **Theme:** restores focus (`initSearchFocus`).
- **Status:** not reported.

## Ghost: comments (`clients/comments-ui`)

The theme leaves comments out because of these problems (README, BUILD.md).

### Low-contrast text
- **Problem:** dates, counts and secondary text are below 4.5:1 (axe: 7–8 nodes).
- **WCAG:** 1.4.3.
- **Status:** not reported.

### The "more" menu button has no name
- **Problem:** the button has no accessible name. This shows for signed-in members.
- **WCAG:** 4.1.2.
- **Status:** not reported.

### Like button's name doesn't match its text
- **Problem:** it's named "Like" but shows a count.
- **WCAG:** 2.5.3.
- **Status:** not reported.

### Commenter names are `<h4>`
- **Problem:** this skips heading levels.
- **WCAG:** 1.3.1.
- **Status:** not reported.

### Every visitor loads Gravatar
- **Problem:** commenters' pictures load from gravatar.com, sending hashed emails to a third party. Ghost's `privacy.useGravatar` config turns this off, but that's a server setting.
- **WCAG:** none; it's a privacy issue.
- **Status:** not reported.

## Ghost: Portal (`clients/portal`)

### Not yet audited
- **Problem:** Portal (sign-up, sign-in and account) hasn't been checked yet. The theme links to it and doesn't restyle it.
- **Status:** audit Portal with axe and a screen reader, then file what's found.

## Video.js (`packages/html`, 10.8.0)

### The time display is a toggle whose name doesn't match its text
- **Problem:** it shows "0:01" but is named "Show remaining time, 1 second elapsed." The wording can't be overridden to match.
- **WCAG:** 2.5.3.
- **Theme:** removes the `toggle` attribute (`finishPlayer`).
- **Status:** not reported.

### Playback-rate button may not match its text
- **Problem:** it's named "Playback rate, 1" and shows "1×". axe doesn't flag it; check with voice control before reporting.
- **WCAG:** 2.5.3?
- **Status:** to check.
