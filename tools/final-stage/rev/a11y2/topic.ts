import { open, byId } from '../a11y/lib.ts';
import { saveProgress } from '../../../../tests/e2e/open-step.ts';
import { newProgress, recordAnswer, finishLesson } from '../../../../src/services/progress.ts';
const { browser, page } = await open({ viewport: { width: 390, height: 844 }, hasTouch: true });
page.setDefaultTimeout(4000); await page.context().addInitScript('window.__name = f => f');
await page.evaluate(() => { (window as any).x = 1; });
const watch = () => page.evaluate(() => { const log: string[] = (window as any).log = []; const t0 = performance.now(); let last = ''; const f = () => { const a = document.activeElement!; const s = `${location.pathname} ${a.tagName} "${a === document.body ? '' : a.textContent!.trim().slice(0, 30)}" h1 "${document.querySelector('h1')?.textContent}"`; if (s !== last) log.push(`${Math.round(performance.now() - t0)} ms ${s}`); last = s; if (performance.now() - t0 < 1500) requestAnimationFrame(f); }; f(); });
const go = async (sel: string, n = 0) => { await page.locator(sel).nth(n).focus(); await watch(); await page.keyboard.press('Enter'); await page.waitForTimeout(1600); console.log(sel, '\n  ', (await page.evaluate(() => (window as any).log)).join('\n   ')); };
await page.goto('/practice'); await page.locator('h1').first().waitFor(); await page.waitForTimeout(2500);
await go('main a[href^="/practice/topic/"]', 0);
console.log(await page.evaluate(() => document.querySelector('main')?.innerText.slice(0, 300)));
await page.goto('/practice'); await page.waitForTimeout(2500); await go('main a[href="/practice/mistakes"]'); await page.goto('/practice'); await page.waitForTimeout(2500); await go('main a[href="/placement"]'); await go('main button');
// With finished lessons, 40 days ago.
let p = newProgress(new Date(Date.now() - 40 * 864e5)); const then = new Date(Date.now() - 40 * 864e5);
for (const s of ['steps-to-the-right', 'same-number', 'steps-to-the-left', 'smaller-or-larger']) { const l = byId(s); for (const st of l.steps) if (st.type !== 'story') p = recordAnswer(p, l, { stepId: st.id, correct: true, tries: 1 }, then); p = finishLesson(p, l, then); }
await saveProgress(page, p); await page.goto('/practice'); await page.waitForTimeout(2500);
console.log(await page.evaluate(() => document.querySelector('main')?.innerText.slice(0, 200)));
await go('main a[href="/review"]'); await page.goto('/practice'); await page.waitForTimeout(2500); await go('main a[href^="/practice/topic/"]', 0);
await browser.close();
