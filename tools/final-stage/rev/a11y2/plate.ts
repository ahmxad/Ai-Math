import { open, at, byId } from '../a11y/lib.ts';
import { answerRight } from '../../../../tests/e2e/play.ts';
for (const fix of [0, 1]) { const { browser, page } = await open({ viewport: { width: 390, height: 620 }, hasTouch: true, forcedColors: 'active', colorScheme: 'dark' });
  const css = async () => { if (fix) await page.addStyleTag({ content: '@media (forced-colors: active) { .katex { forced-color-adjust: preserve-parent-color } }' }); await page.waitForTimeout(200); };
  await at(page, 'distance-from-zero', 8); await css(); await answerRight(page, byId('distance-from-zero').steps[7]!); await page.waitForTimeout(200); await page.screenshot({ path: `tools/final-stage/rev/a11y2/plate-${fix}-1.png` });
  for (const [i, [s, n]] of ([['fair-start', 4], ['sharing', 10], ['under-the-e', 6], ['closer-and-closer', 8]] as const).entries()) { await at(page, s, n); await css(); await page.screenshot({ path: `tools/final-stage/rev/a11y2/plate-${fix}-${i + 2}.png` }); } await browser.close(); }
