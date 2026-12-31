/** After a wrong answer: is a control with the focus ever covered, does the page move at a new choice, and is the scroll padding taken back? usage: size offset every */
import { open, at, byId, lessons } from '../a11y/lib.ts';
import { answerWrong, answerRight, mainButton } from '../../../../tests/e2e/play.ts';
const [size = '320x640', off = '11', every = '22', fresh = ''] = process.argv.slice(2); const [w, h] = size.split('x').map(Number);
const { browser, page, errors } = await open({ viewport: { width: w!, height: h! }, hasTouch: true });
page.setDefaultTimeout(4000); await page.context().addInitScript('window.__name = f => f');
const state = () => page.evaluate(() => {
  const e = document.activeElement as HTMLElement; if (e === document.body) return null; const box = (e.closest('label') ?? e) as HTMLElement; const r = box.getBoundingClientRect(); const main = document.querySelector('main')!;
  const q = document.querySelector('h1')!; const stick = (x: Element) => getComputedStyle(x).position === 'sticky'; const head = document.querySelector('header')!; const f = document.querySelector('.player-foot')!;
  const top = Math.max(0, stick(head) ? head.getBoundingClientRect().bottom : 0, stick(q) ? q.getBoundingClientRect().bottom : 0); const low = stick(f) ? f.getBoundingClientRect().top : innerHeight; const seen = Math.max(0, Math.min(r.bottom, low) - Math.max(r.top, top));
  return { tag: `${e.tagName} ${(e.getAttribute('aria-label') ?? box.textContent)!.replace(/\s+/g, ' ').trim().slice(0, 40)}`, out: !main.contains(e), h: r.height, room: Math.round(low - top), seen: Math.round((seen / Math.min(r.height, Math.max(1, low - top))) * 100), scroll: scrollY };
});
const pad = () => page.evaluate(() => document.documentElement.style.scrollPaddingTop);
let stops = 0, hidden = 0, half = 0, moves = 0, moved = 0; const pads: string[] = [];
const list = lessons.filter((_, i) => i % Number(every) === Number(off)).flatMap(l => l.steps.flatMap((x, i) => (x.type !== 'story' && !(x.type === 'slider-lab' && !x.goal) ? [`${l.id.slice(7)}:${i + 1}`] : [])).filter((_, i) => i % 3 === 1).slice(0, 3));
for (const s of list) {
  const [slug, n] = s.split(':'); const step = byId(slug!).steps[Number(n) - 1]!; await at(page, slug!, Number(n)); await page.waitForTimeout(150);
  if (await pad()) pads.push(`${s} at the start ${await pad()}`);
  try { await answerWrong(page, step); } catch (e) { console.log(s, 'no wrong answer', String(e).split('\n')[0]); continue; }
  await page.waitForTimeout(430); if (!(await pad())) pads.push(`${s} none after wrong`);
  const bad: string[] = [];
  const walk = async (key: string, times: number, how = '') => { for (let i = 0; i < times; i++) { const y0 = await page.evaluate(() => scrollY); await page.keyboard.press(key); await page.waitForTimeout(30); const p = await state(); if (!p || p.out) continue; stops++; if (p.seen < 1) { hidden++; bad.push(`${how}${key}: ${p.tag} (${Math.round(p.h)} high, room ${p.room})`); } else if (p.seen < 50) { half++; bad.push(`half ${how}${key}: ${p.tag} ${p.seen}% (${Math.round(p.h)} high, room ${p.room})`); } void y0; } };
  // With the focus on "Try again", straight back.
  await page.getByTestId('main-button').focus(); await walk('Shift+Tab', 8, 'from the button ');
  if (['mcq', 'spot-error'].includes(step.type)) { await page.evaluate(() => (document.querySelector('input:checked') as HTMLElement)?.focus()); await page.waitForTimeout(60);
    for (const key of ['ArrowDown', 'ArrowDown', 'ArrowDown', 'ArrowUp']) { const y0 = await page.evaluate(() => scrollY); await page.keyboard.press(key); await page.waitForTimeout(60); const p = (await state())!; stops++; moves++; if (p.seen < 1) { hidden++; bad.push(`${key}: ${p.tag}`); } if (Math.abs(p.scroll - y0) > h! / 2) { moved++; bad.push(`${key} moved ${Math.round(p.scroll - y0)}`); } } }
  const main = mainButton(page); if ((await main.textContent()) === 'Try again') { await main.press('Enter'); await page.waitForTimeout(100); }
  await walk('Tab', 14); await walk('Shift+Tab', 14);
  if (bad.length) console.log(`${s} ${step.type}\n   ${[...new Set(bad)].slice(0, 6).join('\n   ')}`);
  if (Number(n) % 2 === 0 || step.type === 'match-pairs') { await page.getByRole('button', { name: 'Previous step' }).press('Enter', { timeout: 2000 }).catch(() => {}); await page.waitForTimeout(120); if (await pad()) pads.push(`${s} after Previous ${await pad()}`); }
  else { try { await answerRight(page, step); if (await pad()) pads.push(`${s} after right ${await pad()}`); await page.waitForTimeout(420); await main.press('Enter'); await page.waitForTimeout(120); if (await pad()) pads.push(`${s} next step ${await pad()}`); } catch (e) { console.log(s, 'right failed', String(e).split('\n')[0]); } }
}
console.log(`${size}: ${list.length} steps, ${stops} stops, ${hidden} covered, ${half} less than half seen, ${moved} of ${moves} arrows moved the page by more than half a screen; paddings wrong: ${pads.join('; ') || 'none'}; errors: ${errors.filter(e => !e.includes('Service Worker')).join(' ') || 'none'}`);
await browser.close();
