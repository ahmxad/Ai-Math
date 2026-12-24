import solid from '@solidjs/vite-plugin';
import tailwindcss from '@tailwindcss/vite';
import { defineConfig } from 'vite';
import { VitePWA } from 'vite-plugin-pwa';

export default defineConfig({
  // A GitHub Pages build sets BASE_PATH=/Ai-Math/; everything else is served from the root.
  base: process.env.BASE_PATH ?? '/',
  // The browser tests use a cache of their own, so they can run beside `npm run dev`.
  cacheDir: process.env.VITE_CACHE_DIR ?? 'node_modules/.vite',
  server: { watch: { ignored: ['**/.claude/worktrees/**', '**/.venv/**', '**/formal/**'] } },
  plugins: [
    solid(),
    tailwindcss(),
    VitePWA({
      strategies: 'generateSW',
      registerType: 'autoUpdate',
      includeAssets: ['icon.svg', 'apple-touch-icon.png'],
      manifest: {
        name: 'AI Math Quest',
        short_name: 'Math Quest',
        description: 'Learn the mathematics behind modern AI, from absolute zero.',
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
      },
    }),
  ],
});
