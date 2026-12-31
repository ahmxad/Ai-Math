/** Contrast theme: matrices and letters with a hat, as they are, and with two small rules. */
import { open, at, lessons } from '../a11y/lib.ts';
const FIX = '@media (forced-colors: active) { :root:root { color-scheme: light dark !important } .katex { forced-color-adjust: preserve-parent-color !important } }';
const steps = ['rows-meet-vector:1', 'prediction:3', 'fair-start:3', 'which-length:10', 'gradient:7'];
for (const scheme of ['light', 'dark'] as const) for (const fix of [false, true]) {
  const { browser, page } = await open({ viewport: { width: 390, height: 700 }, hasTouch: true, forcedColors: 'active', colorScheme: scheme });
  for (const s of steps) { const [slug, n] = s.split(':'); await at(page, slug!, Number(n)); if (fix) await page.addStyleTag({ content: FIX }); await page.waitForTimeout(300); await page.screenshot({ path: `tools/final-stage/rev/a11y2/fc-${scheme}-${fix ? 'fixed' : 'now'}-${slug}.png` }); }
  await browser.close(); }
const has = (re: RegExp) => { const l = new Set<string>(); let n = 0; for (const x of lessons) for (const s of x.steps) if (re.test(JSON.stringify(s))) { l.add(x.id); n++; } return `${n} steps in ${l.size} lessons`; };
console.log('letters with a hat, bar or tilde:', has(/\\\\(hat|bar|tilde)/)); console.log('matrices:', has(/"matrix-grid"|"mini-transformer"/)); console.log('matrix questions:', (() => { let n = 0; for (const x of lessons) for (const s of x.steps) if (s.type !== 'story' && (s.visual?.kind === 'matrix-grid' || s.visual?.kind === 'mini-transformer')) n++; return n; })());
