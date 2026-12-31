/** Drags the first handle of each instrument all over the picture. Does the height of the words change? */
import { open } from '../a11y/lib.ts';
const { browser, page, context } = await open({ viewport: { width: 390, height: 844 } }); await context.addInitScript('window.__name = f => f'); page.setDefaultTimeout(4000);
for (const size of process.argv.slice(2)) { const [w, h] = size.split('x').map(Number); await page.setViewportSize({ width: w!, height: h! }); const out: string[] = [];
  for (const id of ['vectors', 'matrices', 'slopes', 'gradient-descent', 'distributions', 'attention', 'transformer']) { await page.goto(`/lab/${id}`); await page.locator('h1').first().waitFor(); await page.waitForTimeout(500); const box = (await page.locator('.lab-picture').boundingBox())!;
    const handles = await page.evaluate(() => [...document.querySelectorAll('.lab-picture button, .lab-picture [role=slider], .lab-picture [tabindex="0"]')].map(e => { const r = e.getBoundingClientRect(); return [r.x + r.width / 2, r.y + r.height / 2, (e.getAttribute('aria-label') ?? e.textContent)!.trim().slice(0, 20)] as const; }));
    const hs = new Map<number, string>(); const ps = new Set<number>(); const note = async () => { const [a, t, p] = await page.evaluate(() => { const e = document.querySelector('.lab-says') as HTMLElement; return [e.offsetHeight, e.innerText.replace(/\s+/g, ' ').slice(0, 110), (document.querySelector('.lab-picture') as HTMLElement).offsetHeight] as const; }); hs.set(a, t); ps.add(p); }; await note();
    for (const [x, y] of handles.slice(0, 2)) { await page.mouse.move(x, y); await page.mouse.down(); for (let i = 0; i < 40; i++) { await page.mouse.move(box.x + 20 + ((box.width - 40) * ((i * 7) % 40)) / 40, box.y + 30 + ((box.height - 60) * (i % 8)) / 8, { steps: 2 }); if (i % 2) await note(); } await page.mouse.up(); await note(); }
    out.push(`${id}: ${handles.length} handles; words ${[...hs.keys()].join('/')}; picture ${[...ps].join('/')}${hs.size > 1 ? '  ' + [...hs].sort((a, b) => b[0] - a[0])[0]![1] : ''}`); }
  console.log(`${size}\n   ${out.join('\n   ')}`); }
await browser.close();
