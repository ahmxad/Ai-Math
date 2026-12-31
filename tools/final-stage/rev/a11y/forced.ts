import { open, at, OUT, lessons } from './lib.ts';
const { browser, page } = await open({ viewport: { width: 390, height: 760 }, forcedColors: 'active', colorScheme: 'dark' });
const first = (kind: string, more = (v: any) => true) => { for (const l of lessons) { const i = l.steps.findIndex(s => s.visual?.kind === kind && more(s.visual)); if (i >= 0) return [l.id.slice(7), i + 1] as const; } throw kind; };
const list = [first('fraction'), first('probability-chart'), first('arithmetic-groups', v => v.operation === 'subtract'), first('arithmetic-groups', v => v.operation === 'add'), first('matrix-grid', v => v.interactive && v.product), first('number-line', v => v.marks.some((m: any) => m.isMean)), first('neural-network'), first('mini-transformer', v => v.interactive), first('function-graph', v => v.interactive), first('function-machine')];
for (const [slug, n] of list) { await at(page, slug, n); await page.waitForTimeout(250); await page.screenshot({ path: `${OUT}/forced-${slug}-${n}.png` }); console.log(slug, n); }
await browser.close();
