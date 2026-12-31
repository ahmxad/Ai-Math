import { open, at } from '../a11y/lib.ts';
const { browser, page } = await open({ viewport: { width: 390, height: 844 }, hasTouch: true });
page.setDefaultTimeout(4000); await page.context().addInitScript('window.__name = f => f');
const who = () => page.evaluate(() => { const a = document.activeElement!; return `${a.tagName.toLowerCase()} "${a === document.body ? '' : (a.getAttribute('aria-label') ?? a.textContent ?? '').trim().replace(/\s+/g, ' ').slice(0, 60)}" in dialog ${!!a.closest('dialog')} | h1 "${document.querySelector('h1')?.textContent?.slice(0, 40)}" ${location.pathname}${location.search} dialogs ${document.querySelectorAll('dialog[open]').length}`; });
const say = async (n: string) => { await page.waitForTimeout(500); console.log(n.padEnd(40), await who()); };
await page.goto('/symbols'); await page.locator('h1').first().waitFor(); await page.waitForTimeout(2300);
const chip = page.locator('main button[aria-haspopup], .symbol-wall button').nth(3);
await chip.focus(); await page.keyboard.press('Enter'); await say('symbols: open sheet');
console.log(await page.locator('dialog[open] a, dialog[open] button').evaluateAll(l => l.map(a => `${a.getAttribute('href') ?? 'b'}:${(a.getAttribute('aria-label') ?? a.textContent ?? '').trim().slice(0, 30)}`)));
await page.keyboard.press('Escape'); await say('Escape');
await chip.focus(); await page.keyboard.press('Enter'); await page.waitForTimeout(400);
const link = page.locator('dialog[open] a').first(); if (await link.count()) { await link.focus(); await page.keyboard.press('Enter'); await say('link in the sheet'); await page.goBack(); await say('Back'); }
await page.goto('/book/vectors'); await page.waitForTimeout(2300); const b = page.locator('main button').nth(2); await b.focus(); await page.keyboard.press('Enter'); await say('book: open'); await page.keyboard.press('Escape'); await say('Escape');
const l2 = async () => { await b.focus(); await page.keyboard.press('Enter'); await page.waitForTimeout(400); const l = page.locator('dialog[open] a').first(); if (await l.count()) { await l.focus(); await page.keyboard.press('Enter'); await say('link in the sheet (book)'); } }; await l2();
await page.goto('/practice'); await page.waitForTimeout(2300); await page.locator('main details summary').first().click(); await page.locator('main a[href^="/practice/topic/"]').first().focus(); await page.keyboard.press('Enter'); await page.waitForTimeout(800); await say('topic');
await page.goto('/settings'); await page.waitForTimeout(2300); const r = page.getByRole('button', { name: /reset|delete/i }).first(); if (await r.count()) { await r.focus(); await page.keyboard.press('Enter'); await say('reset dialog'); await page.keyboard.press('Escape'); await say('Escape'); }
// a sheet in a lesson with a wrong answer: scroll padding stays?
await browser.close();
