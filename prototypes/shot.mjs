/** Photographs worlds at phone size: node prototypes/shot.mjs <out> loom ledger ... [--still] [--w=320] Needs `npx vite prototypes`. */
import { chromium } from '@playwright/test';
const [out, ...rest] = process.argv.slice(2);
const flag = name => rest.find(a => a.startsWith(`--${name}`))?.split('=')[1];
const names = rest.filter(a => !a.startsWith('--'));
const width = Number(flag('w') ?? 390), wait = Number(flag('wait') ?? 1500);
const browser = await chromium.launch({ channel: 'chromium', args: ['--use-angle=gl-egl', '--ignore-gpu-blocklist'] });
await Promise.all(names.map(async name => {
  const page = await browser.newPage({ viewport: { width, height: width === 320 ? 568 : 844 }, deviceScaleFactor: 1 });
  page.on('pageerror', e => console.log(name, 'ERROR', e.message.slice(0, 500)));
  page.on('console', m => m.type() === 'error' && console.log(name, 'console', m.text().slice(0, 300)));
  try {
    // The first visit compiles the world; wait until it has drawn.
    await page.goto(`http://127.0.0.1:4200/${rest.includes('--still') ? '?still&fast' : '?fast'}#${name}/today`);
    await page.waitForFunction(() => document.querySelector('#stage canvas, #stage svg'), null, { timeout: 15000 });
    await page.evaluate(() => document.fonts.ready);
    for (const moment of ['today', 'level', 'lesson', 'wrong', 'right']) {
      if (moment === 'level' || moment === 'lesson') await page.evaluate(m => { location.hash = location.hash.replace(/\/.*/, `/${m}`); }, moment);
      if (moment === 'wrong' || moment === 'right') for (const k of moment === 'wrong' ? ['1', '7', 'Check'] : ['Delete the last digit', '3', 'Check']) await page.getByRole('button', { name: k, exact: true }).click({ timeout: 4000 }).catch(e => console.log(name, moment, k, e.message.slice(0, 120)));
      await page.waitForTimeout(wait);
      await page.screenshot({ path: `${out}/${name}-${moment}.png` });
    }
  } catch (e) { console.log(name, e.message.slice(0, 300)); }
  await page.close();
}));
await browser.close();
