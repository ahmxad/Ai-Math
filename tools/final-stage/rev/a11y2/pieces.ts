/** "Match pairs" and "build the answer" with the keyboard alone: what is said, and where is the focus? */
import { open, at, byId, lessons } from '../a11y/lib.ts';
const { browser, page, context } = await open({ viewport: { width: 390, height: 844 }, hasTouch: true }); page.setDefaultTimeout(4000);
await context.addInitScript(`window.__name = f => f; window.heard = []; new MutationObserver(m => { const s = new Set(); for (const r of m) { const l = (r.target instanceof Element ? r.target : r.target.parentElement)?.closest('[role=status]'); if (l) s.add(l); } for (const l of s) heard.push(l.textContent.trim().replace(/\\s+/g, ' ').slice(0, 90)); }).observe(document, { subtree: true, childList: true, characterData: true });`);
const heard = () => page.evaluate(() => { const h = (window as any).heard; (window as any).heard = []; return JSON.stringify(h); });
const who = () => page.evaluate(() => { const a = document.activeElement!; return a === document.body ? 'BODY' : `${a.tagName} "${(a.getAttribute('aria-label') ?? a.textContent)!.trim().replace(/\s+/g, ' ').slice(0, 40)}"`; });
const find = (type: string, k: number) => { const all = lessons.flatMap(l => l.steps.flatMap((s, i) => (s.type === type ? [[l.id.slice(7), i + 1] as const] : []))); return [all[k]!, all[Math.floor(all.length / 2)]!, all.at(-1)!]; };
const press = async (sel: string) => { await page.locator(sel).first().focus(); await page.keyboard.press('Enter'); await page.waitForTimeout(60); };
for (const [s, n] of find('match-pairs', 2)) { await at(page, s, n); await page.waitForTimeout(250); await heard(); const step: any = byId(s).steps[n - 1]; console.log(`\n${s}:${n} match-pairs ${step.pairs.length}`);
  const pair = async (a: string, b: string) => { await press(`[aria-label="First column"] button[value="${a}"]`); await press(`[aria-label="Second column"] button[value="${b}"]`); console.log('  ', a === b ? 'right' : 'wrong', await heard(), '| focus', await who()); };
  await pair(step.pairs[0].id, step.pairs[0].id); await pair(step.pairs[1].id, step.pairs[2]?.id ?? step.pairs[0].id); for (const p of step.pairs.slice(1)) await pair(p.id, p.id); }
for (const [s, n] of find('tap-build', 1)) { await at(page, s, n); await page.waitForTimeout(250); await heard(); const step: any = byId(s).steps[n - 1]; console.log(`\n${s}:${n} tap-build ${step.tokens.length}`);
  for (const t of step.tokens.slice(0, 3)) await press(`[aria-label="Parts"] button[value="${t.id}"]`); console.log('   added 3:', await who());
  await press('[aria-label="Your answer"] button:nth-of-type(2)'); console.log('   removed the second:', await who(), 'pressed', await page.evaluate(() => document.activeElement?.getAttribute('aria-pressed')), 'left', await page.locator('[aria-label="Your answer"] button').count());
  await page.getByTestId('main-button').press('Enter'); await page.waitForTimeout(450); console.log('   checked:', await heard(), await who());
  await press('[aria-label="Your answer"] button:nth-of-type(1)'); console.log('   removed after a wrong answer:', await who(), await page.evaluate(() => { const e = document.activeElement!.getBoundingClientRect(); const q = document.querySelector('h1')!.getBoundingClientRect(); return `at ${Math.round(e.top)}, question ends at ${Math.round(q.bottom)}`; }));
  await press('[aria-label="Your answer"] button:nth-of-type(1)'); console.log('   removed the last one:', await who()); }
await browser.close();
