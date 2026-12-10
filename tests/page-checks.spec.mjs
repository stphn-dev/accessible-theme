// Tier 2 of the test matrix: checks axe can't make, on every template in each
// preset, with default settings. DESIGN-BRIEF §10.2 and §10.3.
import { expect, test } from '@playwright/test';
import { PAGES, PRESETS } from './helpers/pages.mjs';
import { restoreSettingsAfterAll, usePreset } from './helpers/settings.mjs';

// Ghost's own Portal and search scripts are the only allowed outside requests.
const ALLOWED_OUTSIDE = /^https:\/\/cdn\.jsdelivr\.net\/ghost\//;

restoreSettingsAfterAll();

for (const preset of PRESETS) {
  test.describe(preset, () => {
    usePreset(preset);

    for (const { name, path, pending } of PAGES) {
      test.describe(name, () => {
        test.beforeEach(() => { test.fixme(!!pending, `Waiting for ${pending}`); });

        // WCAG 1.4.10 Reflow. 320 px is 1280 px at 400% zoom; 640 px is 1280 px at 200%.
        for (const width of [320, 640]) {
          test(`no sideways scrolling at ${width}px`, async ({ page }) => {
            await page.setViewportSize({ width, height: 900 });
            await page.goto(path);
            expect(await overflowingElements(page), 'elements wider than the viewport').toEqual([]);
          });
        }

        // WCAG 2.1.1 Keyboard and 2.4.7 Focus Visible.
        test('every control is reachable by Tab, with a visible focus', async ({ page }) => {
          await page.goto(path);
          const expected = await markFocusables(page);
          /** @type {Set<string>} */
          const reached = new Set();
          /** @type {string[]} */
          const unseen = [];
          for (let i = 0; i < expected.length + 20; i++) {
            await page.keyboard.press('Tab');
            const focused = await focusedElement(page);
            if (!focused) continue;
            if (reached.has(focused.id)) break; // Wrapped around to the start.
            reached.add(focused.id);
            if (!focused.visible) unseen.push(focused.label);
          }
          const missed = expected.filter((el) => !reached.has(el.id)).map((el) => el.label);
          expect(missed, 'controls Tab never reaches').toEqual([]);
          expect(unseen, 'controls with no visible focus indicator').toEqual([]);
        });

        // WCAG 2.3.3 Animation from Interactions.
        test('nothing animates with reduced motion on', async ({ page }) => {
          await page.emulateMedia({ reducedMotion: 'reduce' });
          await page.goto(path);
          expect(await movingElements(page), 'elements with motion').toEqual([]);
        });

        // DESIGN-BRIEF §10.3: no third-party requests.
        test('no requests to other sites', async ({ page, baseURL }) => {
          /** @type {string[]} */
          const outside = [];
          page.on('request', (request) => {
            const url = request.url();
            if (url.startsWith('data:') || url.startsWith('blob:')) return;
            if (new URL(url).origin !== new URL(/** @type {string} */ (baseURL)).origin && !ALLOWED_OUTSIDE.test(url)) outside.push(url);
          });
          await page.goto(path, { waitUntil: 'networkidle' });
          expect(outside, 'requests to other sites').toEqual([]);
        });
      });
    }
  });
}

/** Elements that stick out past the right edge, as short labels. @param {import('@playwright/test').Page} page */
function overflowingElements(page) {
  return page.evaluate(() => {
    const limit = document.documentElement.clientWidth;
    if (document.documentElement.scrollWidth <= limit) return [];
    return [...document.querySelectorAll('body *')]
      .filter((el) => el.getBoundingClientRect().right > limit + 1)
      // Report the outermost offenders only.
      .filter((el, _, all) => !all.includes(/** @type {Element} */ (el.parentElement)))
      .slice(0, 10)
      .map((el) => `${el.tagName.toLowerCase()}${el.getAttribute('class') ? `.${el.getAttribute('class')?.trim().split(/\s+/).join('.')}` : ''} (right edge ${Math.round(el.getBoundingClientRect().right)}px)`);
  });
}

/**
 * Give every control a Tab can land on a test id, and list them in page order.
 * Looks inside open shadow roots too: the media players (Video.js) render
 * their controls there.
 * @param {import('@playwright/test').Page} page
 */
function markFocusables(page) {
  return page.evaluate(() => {
    const selector = 'a[href], button, input:not([type="hidden"]), select, textarea, summary, iframe, audio[controls], video[controls], [tabindex]';
    /** @param {Document | ShadowRoot} root @returns {Element[]} */
    const deep = (root) => [...root.querySelectorAll('*')].flatMap((el) => [
      ...(el.matches(selector) ? [el] : []),
      ...(el.shadowRoot ? deep(el.shadowRoot) : []),
    ]);
    return deep(document)
      .filter((el) => {
        const html = /** @type {HTMLElement} */ (el);
        return html.tabIndex >= 0 && !html.matches(':disabled') && !html.closest('[inert]') && html.checkVisibility({ visibilityProperty: true });
      })
      .map((el, i) => {
        el.setAttribute('data-test-focus', String(i));
        const text = (el.getAttribute('aria-label') || el.textContent || '').trim().replace(/\s+/g, ' ').slice(0, 40);
        return { id: String(i), label: `${el.tagName.toLowerCase()} "${text}"` };
      });
  });
}

/**
 * The focused control, and whether it shows a focus indicator: an outline at
 * least 2 px wide or a box shadow, on the control or on a close parent. Cards
 * draw the ring around the whole card (`.post-card:has(a:focus-visible)`).
 * @param {import('@playwright/test').Page} page
 */
function focusedElement(page) {
  return page.evaluate(() => {
    let el = document.activeElement;
    // Inside a web component, activeElement is the host: follow it to the control.
    while (el?.shadowRoot?.activeElement) el = el.shadowRoot.activeElement;
    if (!el || el === document.body) return null;
    /** @param {Element} node */
    const ring = (node) => {
      const style = getComputedStyle(node);
      return (style.outlineStyle !== 'none' && parseFloat(style.outlineWidth) >= 2) || style.boxShadow !== 'none';
    };
    let visible = ring(el);
    for (let parent = el.parentElement, n = 0; !visible && parent && parent !== document.body && n < 4; parent = parent.parentElement, n++) {
      visible = ring(parent);
    }
    const text = (el.getAttribute('aria-label') || el.textContent || '').trim().replace(/\s+/g, ' ').slice(0, 40);
    /** @param {Element} node */
    const markLate = (node) => {
      const counter = /** @type {{ lateFocus?: number }} */ (window);
      counter.lateFocus = (counter.lateFocus ?? 0) + 1;
      const id = `late-${counter.lateFocus}`;
      node.setAttribute('data-test-focus', id);
      return id;
    };
    return {
      // A control that wasn't listed up front (one a component rendered
      // later) gets its own id here, so two of the same tag aren't mistaken
      // for focus wrapping around.
      id: el.getAttribute('data-test-focus') ?? markLate(el),
      label: `${el.tagName.toLowerCase()} "${text}"`,
      visible,
    };
  });
}

/** Elements with a running animation, a transition or smooth scrolling. @param {import('@playwright/test').Page} page */
function movingElements(page) {
  return page.evaluate(() => {
    /** @param {string} value */
    const longest = (value) => Math.max(...value.split(',').map((v) => parseFloat(v) * (v.trim().endsWith('ms') ? 0.001 : 1)));
    /** @param {Element} el */
    const label = (el) => `${el.tagName.toLowerCase()}${el.getAttribute('class') ? `.${el.getAttribute('class')?.trim().split(/\s+/).join('.')}` : ''}`;
    /** @type {string[]} */
    const found = [];
    for (const el of [document.documentElement, ...document.querySelectorAll('body, body *')]) {
      for (const pseudo of [null, '::before', '::after']) {
        const style = getComputedStyle(el, pseudo);
        if (pseudo && style.content === 'none') continue;
        // The theme's reduced-motion rule sets durations to 0.01 ms.
        if (longest(style.transitionDuration) > 0.001) found.push(`${label(el)}${pseudo ?? ''}: transition ${style.transitionDuration}`);
        if (style.animationName !== 'none' && longest(style.animationDuration) > 0.001) found.push(`${label(el)}${pseudo ?? ''}: animation ${style.animationName}`);
      }
    }
    if (getComputedStyle(document.documentElement).scrollBehavior === 'smooth') found.push('html: smooth scrolling');
    return found.slice(0, 20);
  });
}
