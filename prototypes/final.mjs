/** Photographs the three rebuilds: node prototypes/final.mjs <out> cloth ... [--w=320] [--light] [--still] [--only=today,level] Each world has its own steps to answer. */
import { chromium } from '@playwright/test';
const [out, ...rest] = process.argv.slice(2);
const flag = name => rest.find(a => a.startsWith(`--${name}`))?.split('=')[1];
const names = rest.filter(a => !a.startsWith('--')), width = Number(flag('w') ?? 390), only = flag('only')?.split(',');
const tag = `${width === 320 ? '-320' : ''}${rest.includes('--light') ? '-light' : ''}${rest.includes('--still') ? '-still' : ''}`;
const press = async (page, ...labels) => { for (const name of labels) await page.getByRole('button', { name, exact: typeof name === 'string' }).click({ timeout: 4000, force: true }); };
const slide = async (page, value) => { await page.getByRole('slider').evaluate((s, v) => { s.value = v; s.dispatchEvent(new Event('input', { bubbles: true })); }, String(value)); await press(page, /^(Check|Light|Walk it)$/); };
const wrong = { cloth: page => press(page, /3 by 5/, /2 by 1/, 'Check') }, right = { cloth: page => press(page, /3 by 5/, /2 by 1/, /3 by 1/, /2 by 5/, 'Check') };
const browser = await chromium.launch({ channel: 'chromium', args: ['--use-angle=gl-egl', '--ignore-gpu-blocklist'] });
await Promise.all(names.map(async name => {
  const page = await browser.newPage({ viewport: { width, height: width === 320 ? 568 : 844 }, deviceScaleFactor: 2 });
  page.on('pageerror', e => console.log(name, 'ERROR', e.message.slice(0, 600)));
  page.on('console', m => m.type() === 'error' && console.log(name, 'console', m.text().slice(0, 300)));
  const query = ['fast', rest.includes('--light') && 'other', 'bare', rest.includes('--still') && 'still'].filter(Boolean).join('&');
  try {
    await page.goto(`http://127.0.0.1:4200/?${query}#${name}/today`);
    await page.waitForFunction(() => document.querySelector('#stage canvas'), null, { timeout: 15000 });
    for (const moment of ['today', 'level', 'lesson', 'wrong', 'right']) {
      if (moment === 'level' || moment === 'lesson') await page.evaluate(m => { location.hash = location.hash.replace(/\/.*/, `/${m}`); }, moment);
      if (moment === 'wrong') await (wrong[name] ?? (p => slide(p, 17)))(page);
      if (moment === 'right') await (right[name] ?? (p => slide(p, 13)))(page);
      await page.waitForTimeout(moment === 'today' ? (rest.includes('--still') ? 1500 : 5200) : rest.includes('--still') ? 700 : 2300);
      if (!only || only.includes(moment)) await page.screenshot({ path: `${out}/${name}${tag}-${moment}.png` });
    }
  } catch (e) { console.log(name, e.message.slice(0, 400)); }
  await page.close();
}));
await browser.close();
