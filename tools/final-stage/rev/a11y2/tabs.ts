import { open } from '../a11y/lib.ts';
const { browser, page, context } = await open({ viewport: { width: 390, height: 844 }, hasTouch: true }); await context.addInitScript('window.__name = f => f');
await page.goto('/symbols'); await page.waitForTimeout(2300);
for (let i = 0; i < 24; i++) { await page.keyboard.press('Tab'); await page.waitForTimeout(400); console.log(await page.evaluate(() => { const e = document.activeElement!; const r = e.getBoundingClientRect(); return `${e.tagName} ${e.textContent!.trim().slice(0, 26)} x ${Math.round(r.left)}–${Math.round(r.right)} y ${Math.round(r.top)} ${r.left >= 0 && r.right <= innerWidth ? '' : 'CUT'}`; })); }
await page.screenshot({ path: 'tools/final-stage/rev/a11y2/tabs.png' }); await browser.close();
