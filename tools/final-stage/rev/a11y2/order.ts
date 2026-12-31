/** What happens in which order after "Check answer": the padding, the scroll, the layout. */
import { open, at, byId } from '../a11y/lib.ts';
import { answerWrong } from '../../../../tests/e2e/play.ts';
const [size, ...steps] = process.argv.slice(2); const [w, h] = size!.split('x').map(Number);
const { browser, page, context } = await open({ viewport: { width: w!, height: h! }, hasTouch: true }); page.setDefaultTimeout(4000);
await context.addInitScript(`window.__name = f => f; window.log = [];
  const old = Element.prototype.scrollIntoView; Element.prototype.scrollIntoView = function (...a) { const isPanel = this.getAttribute('role') === 'status'; const r = this.getBoundingClientRect(); const q = document.querySelector('h1'); if (isPanel) log.push('panel at ' + Math.round(r.top) + ', ' + Math.round(r.height) + ' high, padding "' + document.documentElement.style.scrollPaddingTop + '", question ' + getComputedStyle(q).position); old.apply(this, a); if (isPanel) log.push('  after the scroll at ' + Math.round(this.getBoundingClientRect().top) + ' scrollY ' + Math.round(scrollY)); };
  const f = HTMLElement.prototype.focus; HTMLElement.prototype.focus = function (...a) { log.push('focus ' + this.tagName + ' ' + (this.textContent || '').trim().slice(0, 14) + ' ' + JSON.stringify(a[0] ?? {}) + ' scrollY ' + Math.round(scrollY)); f.apply(this, a); };`);
for (const s of steps) { const [slug, k] = s.split(':'); await at(page, slug!, Number(k)); await page.waitForTimeout(200); await page.evaluate(() => ((window as any).log = []));
  await answerWrong(page, byId(slug!).steps[Number(k) - 1]!); await page.waitForTimeout(200);
  const end = () => page.evaluate(() => { const p = [...document.querySelectorAll('main [role=status]')].at(-1)!; const l = [...p.querySelectorAll('p')].find(e => e.textContent!.includes('Not correct'))!.getBoundingClientRect(); return `panel ${Math.round(p.getBoundingClientRect().top)}, "Not correct" at ${Math.round(l.top)}–${Math.round(l.bottom)}, question ends at ${Math.round(document.querySelector('h1')!.getBoundingClientRect().bottom)}, scrollY ${Math.round(scrollY)}`; });
  console.log(s, '\n   ', (await page.evaluate(() => (window as any).log)).join('\n    '), '\n    end:', await end()); await page.screenshot({ path: `tools/final-stage/rev/a11y2/order-${size}-${slug}-${k}.png` });
  await page.evaluate(() => [...document.querySelectorAll('main [role=status]')].at(-1)!.scrollIntoView({ block: 'nearest' })); console.log('    the same scroll once more:', await end()); }
await browser.close();
