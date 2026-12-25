import solid from '@solidjs/vite-plugin';
import tailwindcss from '@tailwindcss/vite';
import { defineConfig, type Plugin } from 'vite';
import { VitePWA } from 'vite-plugin-pwa';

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

export default defineConfig({
  // A GitHub Pages build sets BASE_PATH=/Ai-Math/; everything else is served from the root.
  base: process.env.BASE_PATH ?? '/',
  // The browser tests use a cache of their own, so they can run beside `npm run dev`.
  cacheDir: process.env.VITE_CACHE_DIR ?? 'node_modules/.vite',
  server: { watch: { ignored: ['**/.claude/worktrees/**', '**/.venv/**', '**/formal/**'] } },
  plugins: [
    solid(),
    tailwindcss(),
    firstLoad(),
    VitePWA({
      strategies: 'generateSW',
      // A new version waits until the learner asks for it: src/state/update.ts.
      registerType: 'prompt',
      // src/index.tsx does it, after the first page is there.
      injectRegister: false,
      includeAssets: ['icon.svg', 'apple-touch-icon.png'],
      manifest: {
        name: 'AI Math Quest',
        short_name: 'Math Quest',
        description: 'Learn the maths behind modern AI, starting from zero.',
        // Relative to the manifest, so the app installs correctly under any base path.
        start_url: './',
        scope: './',
        display: 'standalone',
        theme_color: '#070c0f',
        background_color: '#070c0f',
        icons: [
          { src: 'icon-192.png', sizes: '192x192', type: 'image/png' },
          { src: 'icon-512.png', sizes: '512x512', type: 'image/png' },
          { src: 'icon-512.png', sizes: '512x512', type: 'image/png', purpose: 'maskable' },
          { src: 'icon.svg', sizes: 'any', type: 'image/svg+xml' },
        ],
      },
      workbox: {
        // KaTeX also ships woff and ttf; every browser that runs this app uses woff2.
        globPatterns: ['**/*.{html,js,css,json,svg,png,webp,bin,woff2}'],
        navigateFallback: 'index.html',
        cleanupOutdatedCaches: true,
        // The first version also serves the page that is open already.
        clientsClaim: true,
      },
    }),
  ],
});
