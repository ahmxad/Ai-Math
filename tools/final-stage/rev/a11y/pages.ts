import { writeFileSync } from 'node:fs';
import { open, lessons, OUT } from './lib.ts';
import { audit } from './audit.ts';
import { saveProgress } from '../../../../tests/e2e/open-step.ts';
import { newProgress, recordAnswer, finishLesson, bookmark, aimAt } from '../../../../src/services/progress.ts';
export const paths = ['/', '/course', '/course/numbers', '/course/list', '/course/goals', '/course/map', '/formula', '/practice', '/practice/mistakes', '/review', '/repeat', '/placement', '/symbols', '/book', '/book/numbers', '/book/vectors', '/papers', '/bookmarks', '/search', '/lab', '/progress', '/settings', '/settings/backup', '/settings/downloads', '/install', '/nothing-here', '/lesson/nothing', '/practice/topic/nothing'];
export const richProgress = () => {
  const old = new Date(Date.now() - 20 * 864e5); let p = newProgress(old);
  for (const l of lessons.slice(0, 14)) { p = l.steps.reduce((q, s, i) => (s.type === 'story' ? q : recordAnswer(q, l, { stepId: s.id, correct: i % 4 !== 3, tries: i % 4 === 3 ? 2 : 1, ...(i % 4 === 3 && { mistake: { said: '7', why: 'You counted $2$ too many.' } }) }, old)), p); p = finishLesson(p, l, old); }
  p = bookmark(p, lessons[3]!.id, true, old); p = bookmark(p, 'symbol.dot-product' as never, true, old); return aimAt(p, null, old);
};
if (process.argv[1]!.endsWith('pages.ts')) {
  const theme = process.argv[2] ?? 'dark'; const [w, h] = (process.argv[3] ?? '390x844').split('x').map(Number); const rich = process.argv[4] !== 'new';
  const { browser, page, errors } = await open({ viewport: { width: w!, height: h! }, colorScheme: theme as 'dark' });
  await page.evaluate(t => localStorage.setItem('ai-math-quest-theme', t), theme);
  if (rich) await saveProgress(page, richProgress());
  const out: string[] = []; const full = process.argv[5] === 'full';
  for (const path of paths) {
    await page.goto(path); await page.locator('h1').first().waitFor({ state: 'attached', timeout: 8000 }).catch(() => out.push('NO H1')); await page.waitForTimeout(250);
    const a = await page.evaluate(audit);
    out.push(`\n## ${path}  «${a.title}»  focus=${a.active.split('\n')[0]}`);
    if (full) out.push(`land: ${a.land.join(' ')}`, `heads: ${a.heads.join(' | ')}`, `names: ${a.names.join(' | ')}`);
    a.low = a.low.filter(x => !x.includes('Downloading the app')); a.edges = a.edges.filter(x => !x.startsWith('1.00 A'));
    for (const k of ['problems', 'targets', 'low', 'edges', 'cut'] as const) if (a[k].length) out.push(`${k}: ${a[k].slice(0, 14).join(' || ')}`);
  }
  out.push(`console: ${errors.filter(e => !e.includes('blocked by Playwright')).join('\n')}`);
  writeFileSync(`${OUT}/pages-${theme}-${w}-${rich ? 'rich' : 'new'}.txt`, out.join('\n')); console.log(out.join('\n'));
  await browser.close();
}
