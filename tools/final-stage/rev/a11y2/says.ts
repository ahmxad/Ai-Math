/** The words under a picture of the Lab had a fixed height, and now they can grow. Do they grow while a control moves, and does the picture move then? */
import { open } from '../a11y/lib.ts';
const { browser, page, context } = await open({ viewport: { width: 390, height: 844 }, hasTouch: true }); await context.addInitScript('window.__name = f => f'); page.setDefaultTimeout(4000);
for (const size of process.argv.slice(2)) { const [w, h] = size.split('x').map(Number); await page.setViewportSize({ width: w!, height: h! }); const out: string[] = [];
  for (const id of ['vectors', 'matrices', 'slopes', 'gradient-descent', 'distributions', 'softmax', 'attention', 'transformer']) { await page.goto(`/lab/${id}`); await page.locator('h1').first().waitFor(); await page.waitForTimeout(500);
    const r = await page.evaluate(async () => { const says = document.querySelector('.lab-says') as HTMLElement; const pic = document.querySelector('.lab-picture') as HTMLElement; const min = parseFloat(getComputedStyle(says).minHeight); const heights = new Map<number, string>(); const pics = new Set<number>(); const note = () => { heights.set(says.offsetHeight, says.innerText.replace(/\s+/g, ' ').slice(0, 90)); pics.add(pic.offsetHeight); };
      const tick = () => new Promise(r => setTimeout(r, 12)); note();
      const press = [...document.querySelectorAll<HTMLElement>('.lab-now button, .lab-controls button, .lab-exact button, [aria-label="Try this"] button')].filter(b => !/Play|Previous|Next|Numbers/.test(b.textContent! + b.getAttribute('aria-label')));
      const ranges = () => [...document.querySelectorAll<HTMLInputElement>('.lab input[type=range]')];
      for (const x of ranges()) { const [a, b, s] = [Number(x.min), Number(x.max), Number(x.step) || 0.1]; const n = Math.min(24, Math.round((b - a) / s)); for (let i = 0; i <= n; i++) { x.value = String(a + ((b - a) * i) / n); x.dispatchEvent(new Event('input', { bubbles: true })); await tick(); note(); } }
      for (const b of press.slice(0, 14)) { if (!b.isConnected) continue; b.click(); await tick(); await tick(); note(); }
      return { min, heights: [...heights].sort((a, b) => a[0] - b[0]).map(([a, t]) => `${a}`).join('/'), worst: [...heights].sort((a, b) => b[0] - a[0])[0]![1], pics: [...pics].join('/'), ranges: ranges().length, buttons: press.length }; });
    out.push(`${id}: at least ${r.min}, was ${r.heights}; picture ${r.pics} (${r.ranges} sliders, ${r.buttons} buttons)${r.heights.includes('/') ? `  longest: ${r.worst}` : ''}`); }
  console.log(`${size}\n   ${out.join('\n   ')}`); }
await browser.close();
