import { open, at, byId, OUT } from './lib.ts';
import { answerWrong } from '../../../../tests/e2e/play.ts';
const [size = '320x640', wrong = 'wrong'] = process.argv.slice(2); const [w, h] = size.split('x').map(Number);
const { browser, page } = await open({ viewport: { width: w!, height: h! }, hasTouch: true });
await at(page, 'read-attention', 3); await page.waitForTimeout(300);
if (wrong === 'wrong') { await answerWrong(page, byId('read-attention').steps[2]!); await page.waitForTimeout(450); await page.getByTestId('main-button').focus(); await page.keyboard.press('Enter'); await page.waitForTimeout(300); }
await page.evaluate(() => { addEventListener('scroll', () => ((window as any).log ??= []).push(`scroll ${Math.round(scrollY)}`)); });
const s = () => page.evaluate(() => { const e = document.activeElement!; const r = (e.closest('label') ?? e).getBoundingClientRect(); const i = e.getBoundingClientRect(); const l = (window as any).log; (window as any).log = []; return `${e.tagName} ${(e as HTMLInputElement).value ?? ''} box ${Math.round(r.top)}–${Math.round(r.bottom)} input ${Math.round(i.top)} scrollY ${Math.round(scrollY)} ${l ?? ''}`; });
for (let i = 0; i < 12; i++) { await page.keyboard.press('Tab'); if (await page.evaluate(() => document.activeElement!.matches('input[type=radio]'))) break; }
console.log('tabbed', await s());
for (const key of ['ArrowDown', 'ArrowDown', 'ArrowDown', 'ArrowDown', 'ArrowUp', 'ArrowUp']) { await page.keyboard.press(key); await page.waitForTimeout(500); console.log(key, await s()); if (key === 'ArrowUp') await page.screenshot({ path: `${OUT}/arrow-${size}-${wrong}.png` }); }
await browser.close();
