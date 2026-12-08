// Reads and changes the theme's custom settings through Ghost's Admin API,
// signed in as a staff user. The tests use it to walk the settings matrix.

const GHOST_URL = process.env.GHOST_URL || 'http://localhost:2368';
const API = `${GHOST_URL}/ghost/api/admin`;

// Ghost allows 100 sign-ins an hour, and Playwright starts a new worker after
// every failed test. So tests/global-setup.mjs signs in once and hands the
// session to every worker in GHOST_SESSION_COOKIE.
let cookie = process.env.GHOST_SESSION_COOKIE || '';

/** @param {string} method @param {string} path @param {unknown} [body] */
async function api(method, path, body) {
  const res = await fetch(`${API}${path}`, {
    method,
    headers: {
      Origin: GHOST_URL,
      'Accept-Version': 'v6.0',
      ...(cookie && { Cookie: cookie }),
      ...(body !== undefined && { 'Content-Type': 'application/json' }),
    },
    body: body === undefined ? undefined : JSON.stringify(body),
  });
  const setCookie = res.headers.get('set-cookie');
  if (setCookie) cookie = setCookie.split(';')[0];
  const text = await res.text();
  if (!res.ok) throw new Error(`${method} ${path}: ${res.status} ${text.slice(0, 300)}`);
  // The session endpoint answers with plain text, not JSON.
  try { return text ? JSON.parse(text) : {}; } catch { return {}; }
}

/** Signs in unless already signed in. @returns {Promise<string>} the session cookie */
export async function signIn() {
  if (cookie) return cookie;
  const username = process.env.GHOST_ADMIN_EMAIL;
  const password = process.env.GHOST_ADMIN_PASSWORD;
  if (!username || !password) {
    throw new Error('Set GHOST_ADMIN_EMAIL and GHOST_ADMIN_PASSWORD (see tests/README.md).');
  }
  await api('POST', '/session/', { username, password });
  return cookie;
}

/** The theme's custom settings as { key: value }. @returns {Promise<Record<string, unknown>>} */
export async function getSettings() {
  await signIn();
  const { custom_theme_settings } = await api('GET', '/custom_theme_settings/');
  return Object.fromEntries(custom_theme_settings.map((/** @type {{key: string, value: unknown}} */ s) => [s.key, s.value]));
}

/** The site's accent color (Settings → Design → Brand). @returns {Promise<string>} */
export async function getAccent() {
  await signIn();
  const { settings } = await api('GET', '/settings/');
  return settings.find((/** @type {{key: string}} */ s) => s.key === 'accent_color').value;
}

/** @param {string} hex */
export async function setAccent(hex) {
  await signIn();
  await api('PUT', '/settings/', { settings: [{ key: 'accent_color', value: hex }] });
}

/** Change some custom settings and leave the rest alone. @param {Record<string, unknown>} values */
export async function setSettings(values) {
  await signIn();
  const settings = Object.entries(values).map(([key, value]) => ({ key, value }));
  await api('PUT', '/custom_theme_settings/', { custom_theme_settings: settings });
}
