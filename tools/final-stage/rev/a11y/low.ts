/** Zoom and low screens: what is left between the bars, and whether everything can be reached. */
import { open, at, byId, OUT } from './lib.ts';
import { answerWrong } from '../../../../tests/e2e/play.ts';
for (const [name, w, h] of [['1280x1024 at 400%', 320, 256], ['1366x768 window (657 high) at 400%', 341, 164], ['1280x720 at 200%', 640, 360], ['1366x768 window at 200%', 683, 328], ['phone on its side', 844, 390], ['laptop 1366x657', 1366, 657]] as const) {
  const { browser, page } = await open({ viewport: { width: w, height: h }, hasTouch: true });
  for (const [slug, n] of [['at-most', 9], ['now-and-next', 8], ['read-attention', 11]] as const) {
    const free = () => page.evaluate(() => { const q = document.querySelector('h1')!; const s = getComputedStyle(q).position === 'sticky'; const head = document.querySelector('header')!.getBoundingClientRect().bottom; const foot = document.querySelector('.player-foot')!.getBoundingClientRect().top; scrollTo(0, 400); const qb = s && innerWidth < 1024 ? Math.max(head, q.getBoundingClientRect().bottom) : head; return { bars: Math.round(foot - head), withQuestion: Math.round(foot - qb), wide: document.documentElement.scrollWidth - innerWidth }; });
    await at(page, slug, n); await page.waitForTimeout(250); const a = await free(); await page.waitForTimeout(100); await page.screenshot({ path: `${OUT}/low-${w}x${h}-${slug}.png` });
    await answerWrong(page, byId(slug).steps[n - 1]!).catch(e => console.log('   could not answer:', String(e).split('\n')[0])); await page.waitForTimeout(400); const b = await free(); await page.waitForTimeout(100); await page.screenshot({ path: `${OUT}/low-${w}x${h}-${slug}-wrong.png` });
    console.log(`${name} (${w}x${h}) ${slug}:${n}: between the bars ${a.bars}px; after a wrong answer, below the question ${b.withQuestion}px; wider ${a.wide}`);
  }
  await browser.close();
}
