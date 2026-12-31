import { open } from './lib.ts';
const S = '* { line-height: 1.5 !important; letter-spacing: 0.12em !important; word-spacing: 0.16em !important; } p { margin-bottom: 2em !important; } .katex *, .katex { letter-spacing: 0 !important; word-spacing: 0 !important; line-height: 1.2 !important; }';
for (const [w, h, sp] of [[390, 844, false], [390, 844, true], [320, 256, false], [640, 360, false], [1366, 768, true]] as const) {
  const { browser, page } = await open({ viewport: { width: w, height: h } });
  for (const id of ['vectors', 'gradient-descent', 'attention', 'transformer']) {
    await page.goto(`/lab/${id}`); await page.locator('h1').first().waitFor(); await page.waitForTimeout(900);
    if (sp) await page.addStyleTag({ content: S });
    if (w < 900) await page.getByRole('button', { name: 'Parts', exact: true }).press('Enter');
    await page.waitForTimeout(200);
    const chips = page.locator('.lab-names button'); await chips.last().focus(); await page.waitForTimeout(300);
    const r = await page.evaluate(() => { const e = document.activeElement!.getBoundingClientRect(); const out: string[] = []; for (const q of ['.lab-topic', '.lab-says', '.lab-names', '.lab-exact', '.lab-head', '.lab-picture', 'main', '.lab-topic p', '.lab-says p']) document.querySelectorAll<HTMLElement>(q).forEach(x => { if (x.offsetParent === null && q !== 'main') return; const s = getComputedStyle(x); if (x.scrollHeight > x.clientHeight + 2 || x.scrollWidth > x.clientWidth + 2) out.push(`${q} ${x.scrollWidth}x${x.scrollHeight} in ${x.clientWidth}x${x.clientHeight} (${s.overflowX}/${s.overflowY})`); }); return { chip: [Math.round(e.left), Math.round(e.right), Math.round(e.top), Math.round(e.bottom)], out, doc: [document.documentElement.scrollWidth, document.documentElement.scrollHeight] }; });
    console.log(w, h, sp ? 'SPACING' : '', id, JSON.stringify(r)); await page.screenshot({ path: `tools/final-stage/rev/a11y/lab-${w}x${h}${sp ? '-sp' : ''}-${id}.png` });
  }
  await browser.close();
}
