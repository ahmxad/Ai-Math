import { open, at, byId } from '../a11y/lib.ts';
import { answerWrong } from '../../../../tests/e2e/play.ts';
const { browser, page, context } = await open({ viewport: { width: 206, height: 390 }, hasTouch: true, deviceScaleFactor: 2 }); await context.addInitScript('window.__name = f => f'); page.setDefaultTimeout(4000);
await at(page, 'now-and-next', 8); await page.waitForTimeout(300); await answerWrong(page, byId('now-and-next').steps[7]!); await page.waitForTimeout(500);
await page.screenshot({ path: 'tools/final-stage/rev/a11y2/phone200-a.png' });
const hit = () => page.evaluate(() => { const b = document.querySelector('[data-testid=main-button]')!.getBoundingClientRect(); const e = document.elementFromPoint(b.left + b.width / 2, b.top + b.height / 2); return { button: [Math.round(b.top), Math.round(b.bottom)], hit: e?.closest('button,h1,label')?.tagName + ' ' + e?.textContent?.slice(0, 30), question: document.querySelector('h1')!.getBoundingClientRect().bottom, y: scrollY, max: document.documentElement.scrollHeight - innerHeight }; });
console.log(await hit()); await page.evaluate(() => scrollTo(0, 1e5)); await page.waitForTimeout(200); console.log('at the end', await hit()); await page.screenshot({ path: 'tools/final-stage/rev/a11y2/phone200-b.png' });
await page.evaluate(() => scrollTo(0, 0)); await page.waitForTimeout(200); console.log('at the top', await hit());
// Is any answer visible at any scroll position?
const vis = await page.evaluate(async () => { let best = 0; for (let y = 0; y < document.documentElement.scrollHeight; y += 20) { scrollTo(0, y); await new Promise(r => requestAnimationFrame(r)); let n = 0; for (let py = 2; py < innerHeight; py += 4) { const e = document.elementFromPoint(100, py); if (e && document.querySelector('.player-work, [role=status]') && (e.closest('.player-work') || e.closest('main [role=status]'))) n += 4; } best = Math.max(best, n); } return best; }); console.log('most px of answers or explanation visible at any scroll position:', vis);
await browser.close();
