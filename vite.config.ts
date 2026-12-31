import { execFileSync } from 'node:child_process';
import { readFileSync, writeFileSync } from 'node:fs';
import { gzipSync } from 'node:zlib';
import solid from '@solidjs/vite-plugin';
import tailwindcss from '@tailwindcss/vite';
import { defineConfig, type Plugin } from 'vite';
import { VitePWA } from 'vite-plugin-pwa';
import { isCourseFile } from './src/services/course-files.ts';

/**
 * Tells the first load in index.html which files the first page needs and how large they are, so that it can show real progress. The script and the
 * style sheet are started by it, after they have arrived.
 */
const firstLoad = (): Plugin => {
  let base = '/';
  return {
    name: 'first-load',
    apply: 'build',
    configResolved: config => void (base = config.base),
    transformIndexHtml: {
      order: 'post',
      handler(html, { bundle = {}, chunk }) {
        const wanted = [chunk!.fileName, ...Object.keys(bundle).filter(name => /(index-.*\.css|geologica-.*\.woff2|glass-.*\.bin|(night|day)-.*\.webp|(world|live|space|graphics|glass)-.*\.js)$/.test(name))];
        const files = wanted.map(name => {
          const file = bundle[name]!;
          return [base + name, Buffer.byteLength(file.type === 'chunk' ? file.code : file.source)];
        });
        const without = html.replace(/\s*<script type="module"[^>]*><\/script>/, '').replace(/\s*<link rel="stylesheet"[^>]*>/, '');
        if (files.length < 9 || !without.includes('const ALL = [];')) throw new Error(`The first load needs at least nine files, and there are ${files.length}`);
        return without.replace('const ALL = [];', `const ALL = ${JSON.stringify(files)};`);
      },
    },
  };
};

/** The formula fonts that no formula of the course needs. tests/tooling/fonts.test.ts fails when one does. */
export const UNUSED_FONTS = /KaTeX_(?:Caligraphic-Bold|Fraktur-\w+|Main-(?:Bold)?Italic|SansSerif-\w+|Script-\w+|Typewriter-\w+)\./;

/** Leaves out what no learner needs to download: fonts nobody sees, old font formats, and the spaces in the lesson files. */
const smallDownload = (): Plugin => ({
  name: 'small-download',
  apply: 'build',
  enforce: 'pre',
  transform: (code, id) =>
    /katex[\w.]*\.css/.test(id)
      ? code.replace(/@font-face\s*\{[^}]*\}/g, face => (UNUSED_FONTS.test(face) ? '' : face.replace(/,\s*url\([^)]*\.(?:woff|ttf)\)\s*format\([^)]*\)/g, '')))
      : undefined,
  generateBundle(_, bundle) {
    for (const file of Object.values(bundle)) {
      if (file.type === 'asset' && file.fileName.endsWith('.json')) file.source = JSON.stringify(JSON.parse(String(file.source)));
    }
  },
});

/**
 * Writes course.json: the files of the app, and those of the course with their size on the device and on the way there. The download shows real sizes
 * with it, and checks that nothing is missing. GitHub Pages sends lessons packed, and what is packed already as it is.
 */
const courseList = (): Plugin => ({
  name: 'course-list',
  apply: 'build',
  writeBundle({ dir }, bundle) {
    const names = Object.keys(bundle).filter(name => name === 'index.html' || name.startsWith('assets/'));
    const read = (name: string) => readFileSync(`${dir}/${name}`);
    const app = names.filter(name => !isCourseFile(name)).map(name => [name, read(name).length]);
    const course = names.filter(isCourseFile).map(name => [name, read(name).length, name.endsWith('.json') ? gzipSync(read(name)).length : read(name).length]);
    writeFileSync(`${dir}/course.json`, JSON.stringify({ app, course }));
  },
});

/** The commit that is built and its day, such as "1a2b3c4 2026-12-28", so that nobody has to count versions and a report names the exact code. */
const version = () => {
  try {
    return execFileSync('git', ['log', '-1', '--abbrev=7', '--format=%h %cs'], { encoding: 'utf8' }).trim();
  } catch {
    return undefined; // A copy without its history.
  }
};

export default defineConfig({
  // A GitHub Pages build sets BASE_PATH=/Ai-Math/; everything else is served from the root.
  base: process.env.BASE_PATH ?? '/',
  define: { 'import.meta.env.APP_VERSION': JSON.stringify(version()) ?? 'undefined' },
  // The browser tests use a cache of their own, so they can run beside `npm run dev`.
  cacheDir: process.env.VITE_CACHE_DIR ?? 'node_modules/.vite',
  server: { watch: { ignored: ['**/.claude/worktrees/**', '**/.venv/**', '**/formal/**'] } },
  // The licences of the packages must come along with their code. public/licenses has those that Vite does not see.
  build: {
    license: { fileName: 'licenses/packages.md' },
    // The first load fetches these files itself. A second request would be for nothing, and Safari warns about it.
    modulePreload: false,
  },
  plugins: [
    solid(),
    tailwindcss(),
    firstLoad(),
    smallDownload(),
    courseList(),
    VitePWA({
      strategies: 'injectManifest',
      srcDir: 'src',
      filename: 'sw.ts',
      // A new version waits until the learner asks for it: src/state/update.ts.
      registerType: 'prompt',
      // src/index.tsx does it, after the first page is there.
      injectRegister: false,
      // Only the browser asks for the icons, when it installs the app.
      includeManifestIcons: false,
      manifest: {
        name: 'AI Math Quest',
        short_name: 'Math Quest',
        description: 'Learn the mathematics of modern AI, from zero to research papers. Free, offline and without an account.',
        // Relative to the manifest, so the app installs correctly under any base path.
        start_url: './',
        scope: './',
        display: 'standalone',
        theme_color: '#070c0f',
        background_color: '#070c0f',
        icons: [
          { src: 'icon-192.png', sizes: '192x192', type: 'image/png' },
          { src: 'icon-512.png', sizes: '512x512', type: 'image/png' },
          // Android cuts these into its own shape, so they fill the whole square and keep a wide margin.
          { src: 'icon-maskable-192.png', sizes: '192x192', type: 'image/png', purpose: 'maskable' },
          { src: 'icon-maskable-512.png', sizes: '512x512', type: 'image/png', purpose: 'maskable' },
          { src: 'icon.svg', sizes: 'any', type: 'image/svg+xml' },
        ],
        screenshots: [
          ...[['today', 'The formula lights up as you learn'], ['lesson', 'Short lessons with pictures that move'], ['lab', 'A lab to try things out']].flatMap(([name, label]) => [
            { src: `screenshots/phone-${name}.jpg`, sizes: '824x1648', type: 'image/jpeg', form_factor: 'narrow' as const, label },
            { src: `screenshots/laptop-${name}.jpg`, sizes: '1366x768', type: 'image/jpeg', form_factor: 'wide' as const, label },
          ]),
        ],
        shortcuts: [
          { name: 'Continue', url: './continue', icons: [{ src: 'icon-192.png', sizes: '192x192' }] },
          { name: 'Practice', url: './practice', icons: [{ src: 'icon-192.png', sizes: '192x192' }] },
          { name: 'Lab', url: './lab', icons: [{ src: 'icon-192.png', sizes: '192x192' }] },
        ],
      },
      injectManifest: {
        // The measuring scripts open icon.svg as an empty page. Without it here, the service worker would answer with the app.
        globPatterns: ['index.html', 'course.json', 'icon.svg', 'favicon.svg', 'favicon-32.png', 'assets/*.{js,css,json,webp,bin,woff2}'],
        // Firefox starts only classic service workers.
        rollupFormat: 'iife',
      },
    }),
  ],
});
