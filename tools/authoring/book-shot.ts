import { mkdirSync } from 'node:fs';
import { chromium } from '@playwright/test';
import { preview } from 'vite';
mkdirSync('reports/book', { recursive: true });
const server = await preview({ preview: { port: 4194, strictPort: true }, logLevel: 'error' });
const browser = await chromium.launch();
for (const theme of ['light', 'dark'] as const) {
  const page = await browser.newPage({ viewport: { width: 390, height: 844 }, colorScheme: theme });
  await page.goto('http://localhost:4194/book');
  await page.locator('h1').waitFor();
  await page.screenshot({ path: `reports/book/${theme}-top.png` });
  await page.evaluate(() => { const all = [...document.querySelectorAll('details')]; for (const one of all.slice(-20, -12)) one.open = true; all.at(-20)!.scrollIntoView(); });
  await page.screenshot({ path: `reports/book/${theme}-open.png` });
}
await browser.close();
await server.close();
