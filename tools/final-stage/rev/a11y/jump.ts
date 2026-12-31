/** After a wrong answer and "Try again": does the page move when the learner taps an answer, a key, a piece? */
import { open, at, byId, OUT, lessons } from './lib.ts';
import { answerWrong } from '../../../../tests/e2e/play.ts';
const [size = '320x640', ...steps] = process.argv.slice(2); const [w, h] = size.split('x').map(Number);
const { browser, page } = await open({ viewport: { width: w!, height: h! }, hasTouch: true, reducedMotion: 'no-preference' });
await page.evaluate(() => localStorage.setItem('ai-math-quest-graphics', 'still'));
let all = 0, moved = 0;
for (const s of steps.length ? steps : lessons.filter((_, i) => i % 22 === 3).flatMap(l => l.steps.flatMap((x, i) => (['mcq', 'fill-number', 'tap-build', 'match-pairs'].includes(x.type) ? [`${l.id.slice(7)}:${i + 1}`] : [])).slice(0, 3))) {
  const [slug, n] = s.split(':'); const step = byId(slug!).steps[Number(n) - 1]!; await at(page, slug!, Number(n)); await page.waitForTimeout(200);
  await answerWrong(page, step); await page.waitForTimeout(700); const main = page.getByTestId('main-button'); if ((await main.textContent()) === 'Try again') { await main.tap(); await page.waitForTimeout(700); }
  const sel = { mcq: '.choice', 'fill-number': '[aria-label="Number keys"] button', 'tap-build': '[aria-label=Parts] button', 'match-pairs': '[aria-label="First column"] button' }[step.type as 'mcq'];
  const t = page.locator(sel).nth(step.type === 'mcq' ? 0 : 1); await t.scrollIntoViewIfNeeded(); await page.waitForTimeout(150);
  const y0 = await t.evaluate(e => e.getBoundingClientRect().top); await page.touchscreen.tap(...(await t.evaluate(e => { const r = e.getBoundingClientRect(); return [r.left + r.width / 2, Math.max(r.top + 6, Math.min(r.top + r.height / 2, innerHeight - 100))] as [number, number]; }))); await page.waitForTimeout(700);
  const y1 = await t.evaluate(e => e.getBoundingClientRect().top); all++; if (Math.abs(y1 - y0) > 2) moved++;
  console.log(`${s} ${step.type}: tapped control was at ${Math.round(y0)}, then at ${Math.round(y1)} (${Math.round(y1 - y0)}px)`);
  if (Math.abs(y1 - y0) > 100) await page.screenshot({ path: `${OUT}/jump-${size}-${slug}-${n}.png` });
}
console.log(`${moved} of ${all} moved`);
await browser.close();
