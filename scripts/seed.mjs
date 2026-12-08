// Sets up local Ghost with the Northgate demo content in demo/, so nobody sets
// Ghost up by hand. Local setup and CI both use it (BUILD.md, M0).
//
// Usage: npm run ghost:up, then npm run ghost:seed
//
// On a fresh Ghost it creates the staff account, clears Ghost's sample posts,
// copies in the demo images and media, imports the demo export, and activates
// the theme. On a Ghost that's already set up, it signs in with the .env login
// and only imports the demo content if it isn't there yet.
//
// The login comes from GHOST_ADMIN_EMAIL and GHOST_ADMIN_PASSWORD (or .env).
// If neither is set, it makes one up and writes it to .env for the tests.
import { execFileSync } from 'node:child_process';
import { randomBytes } from 'node:crypto';
import { existsSync, readFileSync, writeFileSync } from 'node:fs';

if (existsSync('.env')) process.loadEnvFile('.env');

const GHOST_URL = process.env.GHOST_URL || 'http://localhost:2369';
const API = `${GHOST_URL}/ghost/api/admin`;
const CONTAINER = process.env.GHOST_CONTAINER || 'accessible-theme-ghost-1';
const EXPORT = 'demo/northgate-demo.ghost.json';
const THEME = 'accessible-theme';

let cookie = '';

/** @param {string} method @param {string} path @param {unknown} [body] */
async function api(method, path, body) {
  const isForm = body instanceof FormData;
  const res = await fetch(`${API}${path}`, {
    method,
    headers: {
      Origin: GHOST_URL,
      'Accept-Version': 'v6.0',
      ...(cookie && { Cookie: cookie }),
      ...(body !== undefined && !isForm && { 'Content-Type': 'application/json' }),
    },
    body: body === undefined ? undefined : isForm ? body : JSON.stringify(body),
  });
  const setCookie = res.headers.get('set-cookie');
  if (setCookie) cookie = setCookie.split(';')[0];
  const text = await res.text();
  if (!res.ok) throw new Error(`${method} ${path}: ${res.status} ${text.slice(0, 300)}`);
  // The session endpoint answers with plain text, not JSON.
  try { return text ? JSON.parse(text) : {}; } catch { return {}; }
}

/** Wait until Ghost answers; it takes a while after `ghost:up`. */
async function waitForGhost() {
  const deadline = Date.now() + 180_000;
  for (;;) {
    try {
      const res = await fetch(`${API}/site/`, { headers: { 'Accept-Version': 'v6.0' } });
      if (res.ok) return;
    } catch { /* Not listening yet. */ }
    if (Date.now() > deadline) throw new Error(`Ghost didn't answer at ${GHOST_URL} within 3 minutes. Is it running (npm run ghost:up)?`);
    await new Promise((done) => setTimeout(done, 2000));
  }
}

/** @param {string[]} args */
const docker = (args) => execFileSync('docker', args, { stdio: 'inherit' });

const step = (/** @type {string} */ message) => console.log(`- ${message}`);

// ---- Sign in, or set Ghost up ----
console.log(`Seeding ${GHOST_URL}`);
await waitForGhost();

let email = process.env.GHOST_ADMIN_EMAIL;
let password = process.env.GHOST_ADMIN_PASSWORD;
const { setup } = await api('GET', '/authentication/setup/');
const fresh = !setup[0].status;

if (fresh) {
  if (!email || !password) {
    email = 'admin@example.com';
    password = `local-${randomBytes(9).toString('hex')}`;
    writeFileSync('.env', `GHOST_URL=${GHOST_URL}\nGHOST_ADMIN_EMAIL=${email}\nGHOST_ADMIN_PASSWORD=${password}\n`);
    step(`Made a local login and saved it to .env: ${email}`);
  }
  const data = JSON.parse(readFileSync(EXPORT, 'utf8')).db[0].data;
  const title = data.settings.find((/** @type {{key: string}} */ s) => s.key === 'title').value;
  await api('POST', '/authentication/setup/', { setup: [{ name: 'Local Admin', email, password, blogTitle: title }] });
  step(`Set up Ghost with the staff account ${email}`);
} else if (!email || !password) {
  throw new Error('Ghost is already set up. Put its staff login in .env (GHOST_ADMIN_EMAIL and GHOST_ADMIN_PASSWORD), or start over with npm run ghost:reset.');
}
await api('POST', '/session/', { username: email, password });

// ---- Theme ----
// Activate before importing: the export names this theme as the active one, and
// once the import has set that, activating again skips loading its settings.
await api('PUT', `/themes/${THEME}/activate/`);
step(`Activated the ${THEME} theme`);

// ---- Demo content ----
const { pages } = await api('GET', '/pages/?filter=slug:every-editor-card&fields=id');
if (pages.length) {
  step('The demo content is already there; skipping the import');
} else {
  if (fresh) {
    // A fresh Ghost has sample posts and an "about" page that would take the demo's slugs.
    await api('DELETE', '/db/');
    step("Removed Ghost's sample content");
  }

  docker(['cp', 'demo/content/images/.', `${CONTAINER}:/var/lib/ghost/content/images/`]);
  docker(['cp', 'demo/content/media/.', `${CONTAINER}:/var/lib/ghost/content/media/`]);
  // docker cp writes as root; Ghost runs as node and writes resized copies next to them.
  docker(['exec', '-u', 'root', CONTAINER, 'chown', '-R', 'node:node', '/var/lib/ghost/content/images', '/var/lib/ghost/content/media']);
  step('Copied the demo images and media into Ghost');

  const form = new FormData();
  form.append('importfile', new Blob([readFileSync(EXPORT)], { type: 'application/json' }), 'northgate-demo.ghost.json');
  await api('POST', '/db/', form);
  step('Imported the demo posts, pages, tags, navigation and settings');

  // Ghost tags everything it imports with an internal #import-<date> tag. It isn't
  // demo content. Ghost adds it a moment after the import returns, so wait for it.
  for (let tries = 0; tries < 15; tries++) {
    const { tags } = await api('GET', "/tags/?filter=slug:~^'hash-import-'&fields=id&limit=all");
    if (tags.length) {
      for (const { id } of tags) await api('DELETE', `/tags/${id}/`);
      step("Removed Ghost's #import tag");
      break;
    }
    await new Promise((done) => setTimeout(done, 1000));
  }
}

// Ghost's importer leaves the theme's own settings out, so set the dark logo from the export.
const exported = JSON.parse(readFileSync(EXPORT, 'utf8')).db[0].data.custom_theme_settings;
const logoDark = exported.find((/** @type {{key: string}} */ s) => s.key === 'logo_dark')?.value;
if (logoDark) {
  await api('PUT', '/custom_theme_settings/', { custom_theme_settings: [{ key: 'logo_dark', value: logoDark.replace('__GHOST_URL__', GHOST_URL) }] });
  step('Set the dark-mode logo');
}

console.log(`Done. Sign in at ${GHOST_URL}/ghost/ as ${email}.`);
