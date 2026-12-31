import { open, at, byId } from '../a11y/lib.ts';
import { answerWrong } from '../../../../tests/e2e/play.ts';
const { browser, page } = await open({ viewport: { width: 390, height: 844 }, hasTouch: true });
for (const [s, n] of [['distance-from-zero', 8], ['which-length', 10]] as const) { await at(page, s, n); await page.waitForTimeout(250); await answerWrong(page, byId(s).steps[n - 1]!); console.log(`## ${s}:${n}\n` + (await page.locator('body').ariaSnapshot()).slice(0, 2600)); }
await browser.close();
