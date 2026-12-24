/**
 * Photographs a movement between two screens: node prototypes/flight.mjs <out folder> <world> <from> <to> <ms>...
 * For example: node prototypes/flight.mjs /tmp/x light lesson today 80 260 450 700 1100. Needs `npx vite prototypes`.
 */
import { chromium } from '@playwright/test';
const [out, name, from, to, ...times] = process.argv.slice(2);
const browser = await chromium.launch({ channel: 'chromium', args: ['--use-angle=gl-egl', '--ignore-gpu-blocklist'] });
const page = await browser.newPage({ viewport: { width: 390, height: 844 } });
page.on('pageerror', e => { console.log(e.message.slice(0, 400)); process.exitCode = 1; });
await page.goto(`http://127.0.0.1:4200/#${name}/${from}`); await page.waitForFunction(() => document.querySelector('#stage canvas')); await page.waitForTimeout(3500);
await page.evaluate(m => { location.hash = location.hash.replace(/\/.*/, `/${m}`); }, to);
const start = Date.now();
for (const ms of times) { await page.waitForTimeout(Math.max(0, ms - (Date.now() - start))); await page.screenshot({ path: `${out}/${name}-${from}-${to}-${ms}.png` }); }
await browser.close();
