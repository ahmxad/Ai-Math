/** The questions with the longest text: how much of the screen is left for the answers while the question stays? */
import { open, at, byId, lessons } from '../a11y/lib.ts';
import { answerWrong, mainButton } from '../../../../tests/e2e/play.ts';
const long = lessons.flatMap(l => l.steps.flatMap((x, i) => (x.type !== 'story' && !(x.type === 'slider-lab' && !x.goal) ? [{ s: `${l.id.slice(7)}:${i + 1}`, n: x.prompt.replace(/\$[^$]*\$/g, m => 'x'.repeat(Math.ceil(m.length / 3))).length }] : []))).sort((a, b) => b.n - a.n).slice(0, 9);
for (const [w, h] of process.argv.slice(2).map(x => x.split('x').map(Number)) as [number, number][]) {
  const { browser, page } = await open({ viewport: { width: w, height: h }, hasTouch: true }); page.setDefaultTimeout(4000); await page.context().addInitScript('window.__name = f => f'); const out: string[] = [];
  for (const { s } of long) { const [slug, n] = s.split(':'); await at(page, slug!, Number(n)); await page.waitForTimeout(120); try { await answerWrong(page, byId(slug!).steps[Number(n) - 1]!); } catch { out.push(`${s} ?`); continue; } await page.waitForTimeout(150);
    const r = await page.evaluate(() => { scrollTo(0, 500); const st = (x: Element) => getComputedStyle(x).position === 'sticky'; const q = document.querySelector('h1')!; const f = document.querySelector('.player-foot')!; const low = st(f) ? f.getBoundingClientRect().top : innerHeight; return { room: Math.round(low - Math.max(0, st(document.querySelector('header')!) ? document.querySelector('header')!.getBoundingClientRect().bottom : 0, st(q) ? q.getBoundingClientRect().bottom : 0)), q: (q as HTMLElement).offsetHeight, sticky: st(q) }; });
    // Where is "Try again", and can the explanation be read by scrolling?
    out.push(`${s} question ${r.q} room ${r.room}`); if (r.room < 60) await page.screenshot({ path: `tools/final-stage/rev/a11y2/room-${w}x${h}-${slug}-${n}.png` }); }
  console.log(`${w}x${h}\n   ${out.join('\n   ')}`); await browser.close(); }
