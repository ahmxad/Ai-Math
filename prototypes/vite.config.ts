import { defineConfig } from 'vite';

/** The explorations of stage 5B. Not part of the app and never built into it: npx vite prototypes */
export default defineConfig({
  root: import.meta.dirname,
  cacheDir: '../node_modules/.vite-prototypes',
  server: { host: '127.0.0.1', port: 4200, strictPort: true },
  build: { outDir: '../node_modules/.prototypes-dist', emptyOutDir: true, target: 'es2023' },
});
