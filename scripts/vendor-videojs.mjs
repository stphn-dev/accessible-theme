// Builds the self-hosted Video.js 10 player the theme ships in
// assets/vendor/videojs/: one self-contained file per player, as the Video.js
// self-hosting guide recommends, so the theme makes no CDN requests and has
// no build step of its own. Run it only when upgrading Video.js, then commit
// the output:
//
//   npm install --save-dev --save-exact @videojs/html@<version>
//   npm run vendor:videojs
//
// Output: video.js and audio.js, each registering its player and the Neutral
// skin and adding the player's light-DOM layout rules (Video.js's
// global.css) to the page, plus one LICENSE covering everything bundled.
import { mkdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { createRequire } from 'node:module';
import { dirname, join } from 'node:path';
import { build } from 'esbuild';

const require = createRequire(import.meta.url);
const pkgDir = dirname(require.resolve('@videojs/html/package.json'));
const { version } = JSON.parse(readFileSync(join(pkgDir, 'package.json'), 'utf8'));
const OUT = 'assets/vendor/videojs';

rmSync(OUT, { recursive: true, force: true });
mkdirSync(OUT, { recursive: true });

for (const kind of ['video', 'audio']) {
  const result = await build({
    stdin: {
      contents: [
        `import '@videojs/html/${kind}/player';`,
        `import '@videojs/html/${kind}/neutral-skin';`,
        `import css from ${JSON.stringify(join(pkgDir, 'dist/default/define/global.css'))};`,
        `if (!document.querySelector('style[data-videojs-global]')) {`,
        `  const style = Object.assign(document.createElement('style'), { textContent: css });`,
        `  style.dataset.videojsGlobal = '';`,
        `  document.head.append(style);`,
        `}`,
      ].join('\n'),
      resolveDir: process.cwd(),
    },
    bundle: true,
    format: 'esm',
    minify: true,
    target: 'es2022',
    loader: { '.css': 'text' },
    legalComments: 'eof',
    metafile: true,
    banner: { js: `/*! Video.js ${version} (${kind} player, Neutral skin) | Apache-2.0 | https://videojs.org | see LICENSE */` },
    outfile: join(OUT, `${kind}.js`),
  });
  // Name every package bundled in, so an upgrade shows anything new to license-check.
  const packages = new Set(Object.keys(result.metafile.inputs)
    .map((file) => file.match(/node_modules\/((?:@[^/]+\/)?[^/]+)/)?.[1])
    .filter(Boolean));
  console.log(`${kind}.js includes: ${[...packages].sort().join(', ')}`);
}

// One LICENSE for everything bundled: Video.js (Apache-2.0) and Lit's
// @lit/context (BSD-3-Clause), whose license text must travel with the code.
const litDir = join(pkgDir, '..', '..', '@lit', 'context');
writeFileSync(join(OUT, 'LICENSE'), [
  `Video.js ${version}\n\n${readFileSync(join(pkgDir, 'LICENSE'), 'utf8').trim()}`,
  `@lit/context (bundled by Video.js)\n\n${readFileSync(join(litDir, 'LICENSE'), 'utf8').trim()}`,
].join('\n\n' + '='.repeat(72) + '\n\n') + '\n');
console.log(`Video.js ${version} bundled into ${OUT}/`);
