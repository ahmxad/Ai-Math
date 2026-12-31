import { open, at, byId } from '../a11y/lib.ts';
import { answerRight, answerWrong } from '../../../../tests/e2e/play.ts';
const scheme = process.argv[2]! as 'light';
const { browser, page, context } = await open({ viewport: { width: 390, height: 700 }, hasTouch: true, forcedColors: 'active', colorScheme: scheme }); await context.addInitScript('window.__name = f => f'); page.setDefaultTimeout(4000);
const shot = (n: string) => page.screenshot({ path: `tools/final-stage/rev/a11y2/fs-${scheme}-${n}.png` });
await at(page, 'read-attention', 6); await answerWrong(page, byId('read-attention').steps[5]!); await page.waitForTimeout(500); await shot('1');
await at(page, 'distance-from-zero', 8); await answerRight(page, byId('distance-from-zero').steps[7]!); await page.waitForTimeout(300); await shot('2');
await at(page, 'brackets-first', 6); const st: any = byId('brackets-first').steps[5]; for (const s of ['First column', 'Second column']) await page.locator(`[aria-label="${s}"] button[value="${st.pairs[0].id}"]`).tap(); await page.locator(`[aria-label="First column"] button[value="${st.pairs[1].id}"]`).tap(); await page.waitForTimeout(200); await shot('3');
await at(page, 'rows-meet-vector', 1); await page.locator('input[type=range]').focus(); await page.keyboard.press('ArrowRight'); await page.waitForTimeout(200); await shot('4');
for (const [i, p] of ['/lab/vectors', '/lab/attention', '/symbols', '/settings', '/course'].entries()) { await page.goto(p); await page.locator('h1').first().waitFor(); await page.waitForTimeout(1200); await page.keyboard.press('Tab'); await page.keyboard.press('Tab'); await shot(String(5 + i)); }
await browser.close();
