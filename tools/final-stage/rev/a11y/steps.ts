import { open, at, lessons } from './lib.ts';
import { audit } from './audit.ts';
import { answerWrong, answerRight } from '../../../../tests/e2e/play.ts';
const [size = '320x640', theme = 'light', offset = '0', spacing = ''] = process.argv.slice(2); const [w, h] = size.split('x').map(Number);
const { browser, page, errors } = await open({ viewport: { width: w!, height: h! }, hasTouch: true, colorScheme: theme as 'light' });
await page.evaluate(t => localStorage.setItem('ai-math-quest-theme', t), theme);
const seen = new Map<string, string[]>(); let n = 0; const end = Date.now() + 80_000;
const add = (kind: string, text: string, where: string) => { const k = `${kind}: ${text}`; seen.set(k, [...(seen.get(k) ?? []), where]); };
const list = lessons.flatMap(l => l.steps.map((s, i) => ({ l, s, i }))).filter((_, k) => k % 29 === Number(offset));
for (const { l, s, i } of list) {
  if (Date.now() > end) break; const slug = l.id.slice(7); await at(page, slug, i + 1); await page.waitForTimeout(150); n++;
  if (spacing) await page.addStyleTag({ content: '* { line-height: 1.5 !important; letter-spacing: 0.12em !important; word-spacing: 0.16em !important; } p { margin-bottom: 2em !important; } .katex *, .katex { letter-spacing: 0 !important; word-spacing: 0 !important; line-height: 1.2 !important; }' });
  const states = [''];
  const look = async (state: string) => { const a = await page.evaluate(audit); for (const k of ['problems', 'targets', 'low', 'edges', 'cut'] as const) for (const t of a[k]) if (!t.includes('Downloading the app') && !t.startsWith('1.00 A')) add(k, t.replace(/"[^"]*"/g, m => (k === 'problems' ? m : m.slice(0, 26))), `${slug}:${i + 1}${state}`); };
  await look(states[0]!);
  if (s.type !== 'story' && !(s.type === 'slider-lab' && !s.goal)) { try { await answerWrong(page, s); await page.waitForTimeout(200); await look(' wrong'); if (await page.getByTestId('main-button').textContent() === 'Try again') { await page.waitForTimeout(420); await page.getByTestId('main-button').tap(); } await answerRight(page, s); await page.waitForTimeout(1200); await look(' right'); } catch (e) { add('could not play', String(e).split('\n')[0]!.slice(0, 100), `${slug}:${i + 1}`); } }
}
console.log(`${n} steps at ${size} ${theme} ${spacing}`); for (const [k, v] of seen) console.log(`${v.length}× ${k}   [${v.slice(0, 3).join(', ')}]`); console.log(errors.filter(e => !e.includes('Playwright')).join('\n')); await browser.close();
