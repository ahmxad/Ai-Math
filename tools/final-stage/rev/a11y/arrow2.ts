import { open, at, byId } from './lib.ts';
import { answerWrong } from '../../../../tests/e2e/play.ts';
const { browser, page } = await open({ viewport: { width: 320, height: 640 }, hasTouch: true });
await page.addInitScript(() => { const L: string[] = ((window as any).log = []); for (const [o, k] of [[window, 'scrollTo'], [window, 'scrollBy'], [Element.prototype, 'scrollIntoView'], [HTMLElement.prototype, 'focus']] as const) { const old = (o as any)[k]; (o as any)[k] = function (...a: unknown[]) { L.push(`${k}(${JSON.stringify(a)}) on ${(this as Element).tagName ?? 'window'} ${new Error().stack!.split('\n').slice(2, 4).join('<')}`); return old.apply(this, a); }; } addEventListener('scroll', () => L.push(`scroll ${Math.round(scrollY)}`)); new MutationObserver(m => L.push(`mutation ${m.map(r => `${r.type}:${(r.target as Element).nodeName}.${(r.target as Element).className?.toString().slice(0, 20)}${r.attributeName ?? ''}+${r.addedNodes.length}-${r.removedNodes.length}`).join(' ')}`)).observe(document, { subtree: true, childList: true, attributes: true, characterData: true }); });
await at(page, 'read-attention', 3); await page.waitForTimeout(300);
await answerWrong(page, byId('read-attention').steps[2]!); await page.waitForTimeout(450); await page.getByTestId('main-button').focus(); await page.keyboard.press('Enter'); await page.waitForTimeout(300);
for (let i = 0; i < 12; i++) { await page.keyboard.press('Tab'); if (await page.evaluate(() => document.activeElement!.matches('input[type=radio]'))) break; }
await page.evaluate(() => ((window as any).log.length = 0));
await page.keyboard.press('ArrowDown'); await page.waitForTimeout(500); console.log((await page.evaluate(() => (window as any).log)).join('\n'));
await browser.close();
