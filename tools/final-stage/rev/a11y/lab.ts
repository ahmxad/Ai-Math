/** Each instrument with the keyboard: walk with Tab, press everything, and write down what a status says. */
import { open, URL } from './lib.ts';
const [size = '390x844', motion = 'reduce'] = process.argv.slice(2); const [w, h] = size.split('x').map(Number);
const { browser, page, errors } = await open({ viewport: { width: w!, height: h! }, reducedMotion: motion as 'reduce' });
await page.addInitScript(() => { (window as any).heard = []; new MutationObserver(m => m.forEach(r => { const l = (r.target instanceof Element ? r.target : r.target.parentElement)?.closest('[role=status]'); if (l) (window as any).heard.push(l.textContent); })).observe(document, { subtree: true, childList: true, characterData: true }); });
const heard = async () => { const x: string[] = await page.evaluate(() => { const y = (window as any).heard; (window as any).heard = []; return y; }); return JSON.stringify(x.at(-1) ?? null)?.slice(0, 170) + (x.length > 2 ? ` (${x.length} changes)` : ''); };
for (const id of ['vectors', 'matrices', 'slopes', 'gradient-descent', 'distributions', 'softmax', 'attention', 'transformer']) {
  await page.goto(`/lab/${id}`); await page.locator('h1').first().waitFor(); await page.waitForTimeout(motion === 'reduce' ? 700 : 6500);
  console.log(`\n## ${id} ${size} | title: ${await page.title()} | img: ${(await page.locator('[role=img]').first().getAttribute('aria-label'))?.slice(0, 200)}`);
  console.log('   at the start heard:', await heard());
  const seen = new Set<string>();
  for (let k = 0; k < 45; k++) {
    await page.keyboard.press('Tab');
    const f = await page.evaluate(() => { const e = document.activeElement as HTMLElement; if (!e || e === document.body) return null; const r = e.getBoundingClientRect(); const s = getComputedStyle(e); const mid = document.elementFromPoint(r.x + r.width / 2, r.y + r.height / 2);
      return { tag: e.tagName, type: (e as HTMLInputElement).type, name: e.getAttribute('aria-label') ?? (e.closest('label')?.textContent || e.textContent)?.trim().slice(0, 60), w: Math.round(r.width), h: Math.round(r.height), y: Math.round(r.y), hid: !(mid && (e.contains(mid) || mid.contains(e))), line: s.outlineStyle + ' ' + s.outlineWidth, pressed: e.getAttribute('aria-pressed'), off: e.getAttribute('aria-disabled'), vt: e.getAttribute('aria-valuetext') }; });
    if (!f) break; const key = `${f.tag} ${f.name}`; if (seen.has(key)) { if (k > 30) break; } seen.add(key);
    let after = '';
    if (f.type === 'range') { await page.keyboard.press('ArrowRight'); await page.waitForTimeout(250); after = `→ heard ${await heard()}`; }
    else if (f.tag === 'BUTTON' && !/^(Previous|Next)/.test(f.name ?? '')) { await page.keyboard.press('Enter'); await page.waitForTimeout(f.name === 'Play' ? 2500 : 250); const now = await page.evaluate(() => { const e = document.activeElement as HTMLElement; return e === document.body ? 'BODY' : (e.getAttribute('aria-label') ?? e.textContent)?.trim().slice(0, 30); }); after = `→ heard ${await heard()}${now !== f.name?.slice(0, 30) ? ` focus now: ${now}` : ''}`; }
    console.log(`  ${f.tag}${f.type === 'range' ? '[range]' : ''} "${f.name}" ${f.w}x${f.h}${Math.min(f.w, f.h) < 43.5 ? ' SMALL' : ''}${f.hid ? ' HIDDEN y=' + f.y : ''} ${f.line.startsWith('none') || f.line.endsWith(' 0px') ? 'NO OUTLINE ' : ''}${f.pressed ? 'pressed=' + f.pressed : ''}${f.off ? ' disabled=' + f.off : ''}${f.vt ? ' vt=' + f.vt : ''} ${after}`);
  }
}
console.log(errors.join('\n')); await browser.close();
