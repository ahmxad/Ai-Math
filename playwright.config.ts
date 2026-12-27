import { defineConfig, devices } from '@playwright/test';

const DEV_URL = 'http://localhost:5183';
const BUILT_URL = 'http://localhost:4183';

/**
 * Whether everything fits is the same in both, so it is only looked at in `built`, which is faster.
 * `dev` runs against the dev server, the only build in which Solid reports diagnostics.
 * `built` runs against dist/, the only build with a service worker.
 */
export default defineConfig({
  testDir: 'tests/e2e',
  outputDir: 'test-results',
  forbidOnly: true,
  // Every test has its own browser context, so tests of one file can run side by side too.
  fullyParallel: true,
  workers: 3,
  reporter: 'list',
  use: { ...devices['Pixel 7'], trace: 'retain-on-failure' },
  projects: [
    { name: 'dev', testIgnore: ['**/pwa.spec.ts', '**/fit.spec.ts', '**/wide.spec.ts', '**/large-letters.spec.ts'], use: { baseURL: DEV_URL } },
    { name: 'built', use: { baseURL: BUILT_URL } },
    {
      name: 'built-small-phone',
      testMatch: '**/app.spec.ts',
      use: { baseURL: BUILT_URL, viewport: { width: 320, height: 568 } },
    },
  ],
  webServer: [
    {
      command: 'npx vite --port 5183 --strictPort',
      url: DEV_URL,
      env: { VITE_CACHE_DIR: 'node_modules/.vite-e2e' },
    },
    { command: 'npx vite preview --port 4183 --strictPort', url: BUILT_URL },
  ],
});
