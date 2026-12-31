import { open, at } from '../a11y/lib.ts';
const { browser, page } = await open({ viewport: { width: 390, height: 700 }, hasTouch: true, forcedColors: 'active', colorScheme: 'light' });
await at(page, 'rows-meet-vector', 1); await page.waitForTimeout(300);
const look = (n: string) => page.evaluate(() => { const c = [...document.querySelectorAll('.matrix-brackets *')].filter(e => e.children.length === 0 && /^\d+$/.test(e.textContent!.trim())); return `scheme ${getComputedStyle(document.documentElement).colorScheme}, prefers dark ${matchMedia('(prefers-color-scheme: dark)').matches}, page ${getComputedStyle(document.documentElement).backgroundColor}, numbers ${[...new Set(c.map(e => getComputedStyle(e).color))].join(' ')}`; }).then(x => console.log(n, x));
await look('now:'); const t = await page.addStyleTag({ content: '@media (forced-colors: active) { :root:root { color-scheme: light dark !important } }' }); await page.waitForTimeout(100); await look('color-scheme !important:');
await page.evaluate(() => document.documentElement.removeAttribute('data-theme')); await page.waitForTimeout(100); await look('without data-theme:');
await page.evaluate(() => document.documentElement.setAttribute('data-theme', 'light')); await page.waitForTimeout(100); await look('light:'); void t;
await browser.close();
