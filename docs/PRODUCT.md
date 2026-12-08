# Product

<!-- impeccable:product-schema 1 -->

## Platform

web

## Stack

A Ghost 6 theme in plain Handlebars, CSS and JavaScript. No build step, no framework, no third-party requests. Minimal JavaScript; pages must work without it. It reuses the markup and CSS of the approved design comps (https://accessible-presets.mission-to-civilize.workers.dev/).

## Users

- **Primary:** the one technical-ish person (often a volunteer) at a small nonprofit or community group who installs the theme and sets it up through Ghost Admin without writing code.
- **Secondary:** the visitors to those sites: people looking for help, hours, a way to volunteer or give, or the latest news. This includes disabled people using screen readers, keyboard, zoom and switch access, people on old phones and slow connections, and people reading in a second language.

## Product Purpose

A free, MIT-licensed Ghost theme, designed and tested to meet WCAG 2.2 AA, that lets a small organization publish an accessible site from Ghost Admin alone. Success: an org installs it, adds its logo, cover image and accent color, picks a preset, and the result looks credible, distinctly theirs and accessible, with no code.

## Positioning

"Settings can't make your site inaccessible. Custom CSS can." Every option the theme exposes is pre-tested; flexibility comes from more tested presets, not more pickers. Mission to Civilize's first project.

## Operating Context

- Customization channels: preset (Clear, Warm, Bold), Ghost's Brand accent plus a secondary accent, brand-colored header/footer toggle, typeface style (Modern sans / Classic serif), Ghost font picker, color mode (Auto / Light / Dark), **Publication logo** (real image logos, often not wordmarks, sometimes wide, sometimes square), dark-mode logo, and **Publication cover** image (the main way an org personalizes its home page).
- Templates: Home, Post, Page, Full-width landing, Narrow text, Tag, Author, Error, plus every Ghost editor card.
- Full rules live in `DESIGN-BRIEF.md`; it is binding.

## Capabilities and Constraints

- System font stacks only (Modern sans / Classic serif); Ghost font picker via `--gh-font-heading` / `--gh-font-body`.
- Locked type scale: body 18–19 px, line height 1.6–1.65, measure ≤ ~70ch.
- Presets own surfaces, text, links and focus colors in light and dark. Accents are fills only; text on an accent is black or white, whichever contrasts more.
- One shared HTML structure for all presets; presets differ through CSS only (switched by a class on `<html>`).
- Layout widths, header, footer, component and enforcement rules: DESIGN-BRIEF.md §7–10.
- Open: final theme name (pending poll; use a neutral working name).

## Brand Commitments

- Wording: "designed and tested to meet WCAG 2.2 AA". Never call a site "compliant".
- **Anti-target: a bland, Bootstrap-style look.** The previous Claude Design presets (theme-preset-*.zip) were rejected for exactly that: generic, template-like, and one layout recolored three times. Never use them as a starting point. Every preset must look designed and have a clear point of view.
- The U.S. Web Design System (designsystem.digital.gov) sets the bar for polish. Use it as a reference, not as a look to copy.
- Real orgs have image logos (not just wordmarks) and a Publication cover image. Designs must show both, and they are the main way each site feels like the org's own.

## Evidence on Hand

- No real customer orgs, testimonials or stats. Demo content is one shared fictional organization, labeled as demo content; nothing it says is a claim about real people.
- Photography in `assets/` belongs to Mission to Civilize (space themed) and is not suited to a generic nonprofit demo.

## Product Principles

1. Accessibility wins every conflict; judgment calls go to the maintainer.
2. Nothing reachable from settings can break it.
3. Calm, credible, plain, and still distinctly the org's own through logo, cover and accent.
4. Mobile first, fast, private.
5. Simple to maintain: shared markup, presets as CSS.

## Accessibility & Inclusion

WCAG 2.2 AA minimum, enforced by contrast script, axe in Playwright, reflow at 320 px / 200% zoom, keyboard and screen-reader passes, and testing with disabled people before v1.0.
