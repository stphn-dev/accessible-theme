// One URL per template, from the Northgate demo content (../accessible-theme-demo).
// `pending` names a template the theme doesn't have yet: until it exists, Ghost
// serves its own page, and the test is skipped instead of failing on Ghost's markup.

/** @type {{ name: string, path: string, pending?: string }[]} */
export const PAGES = [
  { name: 'home', path: '/' },
  { name: 'post', path: '/we-stopped-asking-for-proof-of-address-heres-what-happened/' },
  { name: 'page', path: '/about/' },
  { name: 'tag', path: '/tag/news/' },
  { name: 'author', path: '/author/marcus/' },
  { name: 'kitchen sink', path: '/every-editor-card/' },
  { name: '404', path: '/this-page-does-not-exist/', pending: 'error.hbs' },
];

export const PRESETS = /** @type {const} */ (['Clear', 'Warm', 'Bold']);
export const MODES = /** @type {const} */ (['light', 'dark']);
export const WIDTHS = [390, 1280];
