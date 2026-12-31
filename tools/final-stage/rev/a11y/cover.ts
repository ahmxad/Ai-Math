/** After a wrong answer the question stays below the bar. Which focused controls does it cover? Walks with Tab, Shift+Tab and the arrows, real keys only. */
import { open, at, byId, OUT } from './lib.ts';
import { answerWrong } from '../../../../tests/e2e/play.ts';
const [size, ...steps] = process.argv.slice(2); const [w, h] = size!.split('x').map(Number);
const { browser, page } = await open({ viewport: { width: w!, height: h! }, hasTouch: true });
const state = () => page.evaluate(() => {
  const e = document.activeElement as HTMLElement; const box = (e.closest('label') ?? e) as HTMLElement; const r = box.getBoundingClientRect(); const main = document.querySelector('main')!;
  const head = document.querySelector('header')!.getBoundingClientRect(); const q = document.querySelector('h1')!; const sticky = getComputedStyle(q).position === 'sticky'; const qr = q.getBoundingClientRect(); const foot = document.querySelector('.player-foot')!.getBoundingClientRect();
  const top = Math.max(head.bottom, sticky ? qr.bottom : 0); const seen = Math.max(0, Math.min(r.bottom, foot.top) - Math.max(r.top, top));
  return { tag: `${e.tagName} ${(e.getAttribute('aria-label') ?? box.textContent)!.replace(/\s+/g, ' ').trim().slice(0, 40)}`, inFoot: !main.contains(e), top: Math.round(r.top), bottom: Math.round(r.bottom), free: `${Math.round(top)}–${Math.round(foot.top)}`, seen: Math.round((seen / r.height) * 100), scroll: Math.round(scrollY) };
});
for (const s of steps) {
  const [slug, n] = s.split(':'); await at(page, slug!, Number(n)); await page.waitForTimeout(250);
  const step = byId(slug!).steps[Number(n) - 1]!;
  const before = await page.evaluate(() => { const f = document.querySelector('.player-foot')!.getBoundingClientRect(); return Math.round(f.top - document.querySelector('header')!.getBoundingClientRect().bottom); });
  await answerWrong(page, step); await page.waitForTimeout(450); await page.getByTestId('main-button').focus(); await page.keyboard.press('Enter'); await page.waitForTimeout(150);
  const bad: string[] = []; let shot = false; let n1 = 0;
  const walk = async (key: string, times: number) => { for (let i = 0; i < times; i++) { await page.keyboard.press(key); await page.waitForTimeout(40); const p = await state(); if (p.tag.startsWith('BODY') || p.inFoot) continue; n1++; if (p.seen < 1) { bad.push(`${key}: ${p.tag} at ${p.top}–${p.bottom}, free ${p.free}, seen ${p.seen}%`); if (!shot) { shot = true; await page.screenshot({ path: `${OUT}/cover-${size}-${slug}-${n}.png` }); } } } };
  await walk('Tab', 18); await walk('Shift+Tab', 18);
  if (['mcq', 'spot-error'].includes(step.type)) { await page.evaluate(() => (document.querySelector('input:checked') as HTMLElement)?.focus()); await walk('ArrowDown', 4); await walk('ArrowUp', 4); }
  console.log(`${s} ${step.type} free height before ${before}px; after wrong: ${(await state()).free}; fully covered ${bad.length} of ${n1} stops\n  ${[...new Set(bad)].slice(0, 6).join('\n  ')}`);
}
await browser.close();
