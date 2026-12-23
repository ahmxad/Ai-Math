/**
 * Photographs every step of the given lessons, for looking at pictures and text together:
 *   npm run screenshots -- <output folder> [lesson-slug ...]
 * Uses the last build. Writes sheets of up to five steps, in the light and the dark theme.
 */
import { mkdirSync, readFileSync, readdirSync } from 'node:fs';
import { join } from 'node:path';
import { chromium, type Browser } from '@playwright/test';
import { preview } from 'vite';
import type { Lesson } from '../src/contracts/curriculum.ts';
import { newProgress, recordAnswer } from '../src/services/progress.ts';

const [out, ...wanted] = process.argv.slice(2);
if (!out) throw new Error('Say where to put the pictures');
mkdirSync(out, { recursive: true });

const folder = 'src/content/lessons';
const all = readdirSync(folder, { recursive: true, encoding: 'utf8' }).filter(path => path.endsWith('.json'));
const lessons = all
  .map(path => JSON.parse(readFileSync(join(folder, path), 'utf8')) as Lesson)
  .filter(({ id }) => wanted.length === 0 || wanted.includes(id.replace('lesson.', '')));

const PORT = 4193;
const PER_SHEET = 5;
const size = { width: 390, height: 844 };

async function photograph(browser: Browser, lesson: Lesson, theme: 'light' | 'dark') {
  const slug = lesson.id.replace('lesson.', '');
  const context = await browser.newContext({ viewport: size, colorScheme: theme, serviceWorkers: 'block' });
  const page = await context.newPage();
  await page.goto(`http://localhost:${PORT}/`);
  await page.locator('h1').waitFor();
  const shots: string[] = [];
  for (const index of lesson.steps.keys()) {
    const before = lesson.steps[index - 1];
    const now = new Date();
    // The app continues after the last answered step, so this opens exactly the wanted one.
    const progress = before
      ? recordAnswer(newProgress(now), lesson, { stepId: before.id, correct: true, tries: 1 }, now)
      : newProgress(now);
    await page.evaluate(
      progress =>
        new Promise<void>((done, fail) => {
          const open = indexedDB.open('ai-math-quest');
          open.onerror = () => fail(open.error);
          open.onsuccess = () => {
            const write = open.result.transaction('progress', 'readwrite');
            write.objectStore('progress').put({ id: 'learner', schemaVersion: progress.schemaVersion, progress });
            write.oncomplete = () => (open.result.close(), done());
          };
        }),
      progress,
    );
    await page.goto(`http://localhost:${PORT}/lesson/${slug}`);
    await page.locator('h1').waitFor();
    await page.evaluate(() => document.fonts.ready);
    const isCut = await page.evaluate(() => [...document.querySelectorAll('main *')].some(box => box.scrollWidth > box.clientWidth + 1 && getComputedStyle(box).overflowX === 'auto'));
    if (isCut && theme === 'light') console.log(`${slug}, step ${index + 1}: a formula is wider than the screen`);
    // Page end: the whole step in one picture. The line shows where a phone screen ends.
    shots.push((await page.screenshot({ fullPage: true })).toString('base64'));
  }
  for (let start = 0; start < shots.length; start += PER_SHEET) {
    const cells = shots
      .slice(start, start + PER_SHEET)
      .map((shot, index) => `<figure><figcaption>${start + index + 1} ${lesson.steps[start + index]!.id}</figcaption><img src="data:image/png;base64,${shot}"></figure>`);
    await page.setViewportSize({ width: PER_SHEET * (size.width + 10), height: size.height });
    await page.setContent(
      `<style>body{margin:0;display:flex;gap:10px;align-items:start;background:#888;font:16px sans-serif}figure{margin:0}img{display:block;width:${size.width}px}</style>${cells.join('')}`,
    );
    await page.screenshot({ path: join(out!, `${slug}-${theme}-${start / PER_SHEET + 1}.png`), fullPage: true });
    await page.setViewportSize(size);
  }
  await context.close();
}

const server = await preview({ preview: { port: PORT, strictPort: true }, logLevel: 'error' });
const browser = await chromium.launch();
try {
  const jobs = lessons.flatMap(lesson => (['light', 'dark'] as const).map(theme => () => photograph(browser, lesson, theme)));
  const worker = async () => {
    for (let job = jobs.shift(); job; job = jobs.shift()) await job();
  };
  await Promise.all([worker(), worker(), worker()]);
} finally {
  await browser.close();
  await server.close();
}
console.log(`Photographed ${lessons.length} lesson(s) in ${out}`);
