/** After a wrong answer: can the first line of the explanation be seen, and is the scroll padding away after leaving in every way? */
import { open, at, byId, lessons } from '../a11y/lib.ts';
import { answerWrong, answerRight, mainButton } from '../../../../tests/e2e/play.ts';
const [size = '320x640', off = '3', motion = 'reduce'] = process.argv.slice(2); const [w, h] = size.split('x').map(Number);
const { browser, page, context } = await open({ viewport: { width: w!, height: h! }, hasTouch: true, reducedMotion: motion as 'reduce' }); await context.addInitScript('window.__name = f => f'); page.setDefaultTimeout(4000);
await page.evaluate(() => localStorage.setItem('ai-math-quest-graphics', 'still'));
const pad = () => page.evaluate(() => document.documentElement.style.scrollPaddingTop);
const list = lessons.filter((_, i) => i % 24 === Number(off)).flatMap(l => l.steps.flatMap((x, i) => (x.type !== 'story' && !(x.type === 'slider-lab' && !x.goal) ? [`${l.id.slice(7)}:${i + 1}`] : [])).filter((_, i) => i % 3 === 0).slice(0, 3));
let n = 0, hidden = 0, right = 0; const pads: string[] = [];
for (const s of list) { const [slug, k] = s.split(':'); const step = byId(slug!).steps[Number(k) - 1]!; await at(page, slug!, Number(k)); await page.waitForTimeout(150);
  const look = (t: string) => page.evaluate(t => { const p = [...document.querySelectorAll('main [role=status] p')].find(e => e.textContent!.includes(t))!; const r = p.getBoundingClientRect(); const st = (x: Element) => getComputedStyle(x).position === 'sticky'; const q = document.querySelector('h1')!; const head = document.querySelector('header')!; const f = document.querySelector('.player-foot')!; return { top: Math.round(r.top), bottom: Math.round(r.bottom), from: Math.round(Math.max(0, st(head) ? head.getBoundingClientRect().bottom : 0, st(q) ? q.getBoundingClientRect().bottom : 0)), to: Math.round(st(f) ? f.getBoundingClientRect().top : innerHeight) }; }, t);
  try { await answerWrong(page, step); } catch { continue; } await page.waitForTimeout(motion === 'reduce' ? 120 : 900); n++; const a = await look('Not correct'); if (a.top < a.from - 6 || a.top > a.to - 12) { hidden++; console.log(s, step.type, 'explanation not in sight', a); }
  const way = n % 5;
  if (way === 0) { await page.goBack(); await page.waitForTimeout(300); }
  else if (way === 1) { await page.locator('header a').first().press('Enter'); await page.waitForTimeout(400); }
  else if (way === 2 && step.type !== 'match-pairs') { try { await answerWrong(page, step); } catch { /* the same answer again is stale */ } const show = page.getByRole('button', { name: 'Show answer' }); if (await show.count()) { await show.press('Enter'); await page.waitForTimeout(200); const f = await page.evaluate(() => document.activeElement?.textContent?.trim().slice(0, 20)); if (f !== 'Continue') console.log(s, 'focus after Show answer:', f); } else continue; }
  else { try { await answerRight(page, step); await page.waitForTimeout(motion === 'reduce' ? 120 : 900); const b = await look('Correct'); right++; if (b.top < b.from - 6 || b.top > b.to - 12) { hidden++; console.log(s, step.type, '"Correct" not in sight', b); } } catch (e) { console.log(s, 'right failed', String(e).split('\n')[0]); } }
  if (await pad()) pads.push(`${s} way ${way}: ${await pad()} at ${page.url()}`);
}
console.log(`${size} ${motion}: ${n} wrong and ${right} right answers, ${hidden} times the first line was not in sight; paddings left: ${pads.join('; ') || 'none'}`);
await browser.close();
