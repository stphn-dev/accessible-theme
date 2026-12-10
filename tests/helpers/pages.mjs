// One URL per template, from the Northgate demo content (demo/).
// `pending` names a template the theme doesn't have yet: until it exists, Ghost
// serves its own page, and the test is skipped instead of failing on Ghost's markup.

/** @type {{ name: string, path: string, pending?: string }[]} */
export const PAGES = [
  { name: 'home', path: '/' },
  { name: 'post', path: '/we-stopped-asking-for-proof-of-address-heres-what-happened/' },
  { name: 'members-only post', path: '/volunteer-briefing-the-december-schedule/' },
  { name: 'page', path: '/about/' },
  { name: 'landing', path: '/volunteer/' },
  { name: 'narrow', path: '/accessibility/' },
  { name: 'post list', path: '/page/2/' },
  { name: 'tag', path: '/tag/news/' },
  { name: 'tag page 2', path: '/tag/news/page/2/' },
  { name: 'author', path: '/author/marcus/' },
  { name: 'author page 2', path: '/author/marcus/page/2/' },
  { name: 'kitchen sink', path: '/every-editor-card/' },
  { name: '404', path: '/this-page-does-not-exist/' },
];

export const PRESETS = /** @type {const} */ (['Clear', 'Warm', 'Bold']);
export const MODES = /** @type {const} */ (['light', 'dark']);
export const WIDTHS = [390, 1280];

// The demo site's accent, used wherever a test isn't varying the accent.
export const DEMO_ACCENT = '#0057B8';
// The extremes of the contrast script's accent sweep: white, black, and the
// mid-gray where neither black nor white text does well.
export const SWEEP_ACCENTS = ['#FFFFFF', '#000000', '#767676'];
