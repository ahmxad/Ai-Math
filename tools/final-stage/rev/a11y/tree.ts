import { open, at } from './lib.ts';
const { browser, page } = await open({ viewport: { width: 1366, height: 768 } });
for (const s of process.argv.slice(2)) { if (s.startsWith('/')) { await page.goto(s); await page.locator('h1').first().waitFor({ state: 'attached' }); } else { const [a, n] = s.split(':'); await at(page, a!, Number(n)); } await page.waitForTimeout(500); console.log(`##### ${s}\n${await page.locator('body').ariaSnapshot()}`); }
await browser.close();
