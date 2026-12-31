import { open, at } from './lib.ts';
const { browser, page } = await open({ viewport: { width: 390, height: 844 } });
await page.addInitScript(() => { (window as any).heard = []; new MutationObserver(m => m.forEach(r => { const l = (r.target instanceof Element ? r.target : r.target.parentElement)?.closest('[role=status]'); if (l) (window as any).heard.push(l.textContent); })).observe(document, { subtree: true, childList: true, characterData: true }); });
await at(page, 'weight-and-bias', 2); await page.waitForTimeout(300);
for (const name of ['w: more', 'w: more', 'w: less', 'b: more']) { await page.evaluate(() => ((window as any).heard = [])); await page.getByRole('button', { name, exact: true }).focus(); await page.keyboard.press('Enter'); await page.waitForTimeout(200); console.log(name, '→ heard', JSON.stringify(await page.evaluate(() => (window as any).heard)), 'img label:', (await page.locator('[role=img]').first().getAttribute('aria-label'))!.slice(0, 90)); }
await browser.close();
