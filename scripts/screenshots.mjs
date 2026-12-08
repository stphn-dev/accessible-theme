// Side-by-side screenshots: each theme page in local Ghost next to its comp, in
// each preset, light and dark, at 390 and 1280 px (BUILD.md, milestone reviews).
// Writes screenshots/index.html, which shows the pairs.
//
// Usage: npm run screenshots -- [page ...] [--presets=clear,warm] [--modes=light] [--widths=390]
// Pages: home post page landing narrow tag author 404 cards (default: all).
// Needs local Ghost with the demo content and the .env login (tests/README.md),
// and the comps in ../accessible-presets (or COMPS_DIR).
import { existsSync, mkdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { createServer } from 'node:http';
import { extname, join, normalize, resolve } from 'node:path';
import { chromium } from '@playwright/test';

if (existsSync('.env')) process.loadEnvFile('.env');
const { getAccent, getSettings, setSettings } = await import('../tests/helpers/ghost-admin.mjs');

const GHOST_URL = process.env.GHOST_URL || 'http://localhost:2369';
const COMPS_DIR = resolve(process.env.COMPS_DIR || '../accessible-presets');
const OUT = resolve('screenshots');

/** Each template: its comp file and the demo-content page that uses it. */
const PAGES = {
  home: { comp: 'index.html', ghost: '/' },
  post: { comp: 'post.html', ghost: '/we-stopped-asking-for-proof-of-address-heres-what-happened/' },
  page: { comp: 'page.html', ghost: '/about/' },
  landing: { comp: 'landing.html', ghost: '/volunteer/' },
  narrow: { comp: 'narrow.html', ghost: '/accessibility/' },
  tag: { comp: 'tag.html', ghost: '/tag/news/' },
  author: { comp: 'author.html', ghost: '/author/marcus/' },
  404: { comp: '404.html', ghost: '/this-page-does-not-exist/' },
  cards: { comp: 'cards.html', ghost: '/every-editor-card/' },
};

// ---- Arguments ----
const args = process.argv.slice(2);
/** @param {string} name @param {string[]} fallback */
const option = (name, fallback) => args.find((a) => a.startsWith(`--${name}=`))?.split('=')[1].split(',') ?? fallback;
const pageNames = args.filter((a) => !a.startsWith('--'));
const unknown = pageNames.filter((p) => !(p in PAGES));
if (unknown.length) throw new Error(`Unknown page: ${unknown.join(', ')}. Pages: ${Object.keys(PAGES).join(' ')}`);
const pages = pageNames.length ? pageNames : Object.keys(PAGES);
const presets = option('presets', ['clear', 'warm', 'bold']);
const modes = /** @type {('light' | 'dark')[]} */ (option('modes', ['light', 'dark']));
const widths = option('widths', ['390', '1280']).map(Number);

if (!existsSync(join(COMPS_DIR, 'index.html'))) throw new Error(`No comps in ${COMPS_DIR}. Set COMPS_DIR.`);

// ---- A small static server for the comps ----
const TYPES = { '.html': 'text/html', '.css': 'text/css', '.js': 'text/javascript', '.svg': 'image/svg+xml', '.jpg': 'image/jpeg', '.png': 'image/png', '.webp': 'image/webp', '.woff2': 'font/woff2' };
const server = createServer((req, res) => {
  const path = normalize(decodeURIComponent(new URL(req.url || '/', 'http://x').pathname)).replace(/^(\.\.[/\\])+/, '');
  const file = join(COMPS_DIR, path);
  if (!file.startsWith(COMPS_DIR) || !existsSync(file)) { res.writeHead(404).end(); return; }
  res.writeHead(200, { 'Content-Type': TYPES[/** @type {keyof TYPES} */ (extname(file))] || 'application/octet-stream' }).end(readFileSync(file));
});
await new Promise((done) => server.listen(0, '127.0.0.1', () => done(null)));
const compsUrl = `http://127.0.0.1:${/** @type {import('node:net').AddressInfo} */ (server.address()).port}`;

// ---- Match the comps' preview settings to Ghost's ----
const original = await getSettings();
const accent = await getAccent();
const compQuery = new URLSearchParams({
  logo: 'wide', cover: 'on', feature: 'on', brand: 'off', mode: 'auto', type: 'default',
  primary: accent, secondary: String(original.secondary_accent),
});

/**
 * Load a page with every image loaded, and screenshot it whole.
 * @param {import('@playwright/test').Page} page @param {string} url @param {string} file
 */
async function capture(page, url, file) {
  await page.goto(url, { waitUntil: 'networkidle' });
  await page.addStyleTag({ content: '.demo { display: none !important; } *, *::before, *::after { transition: none !important; animation: none !important; }' });
  await page.evaluate(async () => {
    document.querySelectorAll('img[loading="lazy"]').forEach((img) => { /** @type {HTMLImageElement} */ (img).loading = 'eager'; });
    await Promise.all([...document.images].map((img) => img.complete || new Promise((done) => { img.onload = img.onerror = done; })));
    await document.fonts.ready;
  });
  await page.screenshot({ path: join(OUT, file), fullPage: true, type: 'jpeg', quality: 80 });
}

rmSync(OUT, { recursive: true, force: true });
mkdirSync(OUT, { recursive: true });
const browser = await chromium.launch();
/** @type {{ name: string, preset: string, mode: string, width: number, comp: string, theme: string }[]} */
const shots = [];
try {
  for (const preset of presets) {
    await setSettings({ preset: preset[0].toUpperCase() + preset.slice(1), color_mode: 'Auto', brand_header_footer: false });
    for (const mode of modes) {
      for (const width of widths) {
        const context = await browser.newContext({ colorScheme: mode, viewport: { width, height: 900 } });
        const page = await context.newPage();
        for (const name of pages) {
          const { comp, ghost } = PAGES[/** @type {keyof PAGES} */ (name)];
          const base = `${name}-${preset}-${mode}-${width}`;
          await capture(page, `${compsUrl}/${comp}?preset=${preset}&${compQuery}`, `${base}-comp.jpg`);
          await capture(page, `${GHOST_URL}${ghost}`, `${base}-theme.jpg`);
          shots.push({ name, preset, mode, width, comp: `${base}-comp.jpg`, theme: `${base}-theme.jpg` });
          process.stdout.write('.');
        }
        await context.close();
      }
    }
  }
} finally {
  await browser.close();
  server.close();
  await setSettings({ preset: original.preset, color_mode: original.color_mode, brand_header_footer: original.brand_header_footer });
}

// ---- The report ----
const rows = pages.map((name) => `<h2 id="${name}">${name}</h2>\n${shots.filter((s) => s.name === name).map((s) => `
<section>
  <h3>${s.preset}, ${s.mode}, ${s.width}px</h3>
  <div class="pair" style="--w: ${s.width}px">
    <figure><figcaption>Comp</figcaption><a href="${s.comp}"><img src="${s.comp}" alt="Comp: ${s.name}, ${s.preset}, ${s.mode}, ${s.width}px"></a></figure>
    <figure><figcaption>Theme</figcaption><a href="${s.theme}"><img src="${s.theme}" alt="Theme: ${s.name}, ${s.preset}, ${s.mode}, ${s.width}px"></a></figure>
  </div>
</section>`).join('')}`).join('\n');
writeFileSync(join(OUT, 'index.html'), `<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>Comp and theme, side by side</title>
<style>
  body { font: 16px/1.5 system-ui, sans-serif; margin: 2rem; background: #f4f4f4; color: #111; }
  nav a { margin-right: 1rem; }
  .pair { display: grid; grid-template-columns: repeat(2, minmax(0, var(--w))); gap: 1.5rem; align-items: start; }
  figure { margin: 0; }
  figcaption { font-weight: 600; }
  img { display: block; width: 100%; height: auto; border: 1px solid #999; background: #fff; }
  section { margin-bottom: 3rem; }
</style>
</head>
<body>
<h1>Comp and theme, side by side</h1>
<p>Generated ${new Date().toISOString().slice(0, 16).replace('T', ' ')} UTC. Comp on the left, theme in local Ghost on the right. Open an image for full size.</p>
<nav>${pages.map((p) => `<a href="#${p}">${p}</a>`).join('')}</nav>
${rows}
</body>
</html>
`);
console.log(`\n${shots.length} pairs: ${join(OUT, 'index.html')}`);
