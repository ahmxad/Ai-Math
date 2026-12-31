/**
 * Photographs pages and steps of the last build, for looking at them:
 *   npm run look -- <output folder> [options] [what ...]
 *
 *   what      /course          a page
 *             chain-rule       every step of a lesson
 *             chain-rule:3,5   some steps. chain-rule:3:wrong and :right show them after an answer
 *             nothing          every step of every lesson
 *   --size=390x844,1366x768    the first is the default. Below 768 px a picture shows the whole page, above it what fits on the screen
 *   --theme=dark,light         both are the default
 *   --done=40                  so many lessons are finished. None is the default
 *   --row=5                    pictures in one row of a sheet
 *
 * Writes sheets that hold several pictures: <what>-<size>-<theme>-<number>.png
 */
import { mkdirSync } from 'node:fs';
import { join } from 'node:path';
import { chromium, type Browser } from '@playwright/test';
import { preview } from 'vite';
import { finishLesson, newProgress } from '../src/services/progress.ts';
import { openStep, saveProgress } from '../tests/e2e/open-step.ts';
import { answerRight, answerWrong, lessons } from '../tests/e2e/play.ts';

const [out, ...rest] = process.argv.slice(2);
if (!out || out.startsWith('-')) throw new Error('Say where to put the pictures');
mkdirSync(out, { recursive: true });
const option = (name: string, otherwise: string) => rest.find(text => text.startsWith(`--${name}=`))?.split('=')[1] ?? otherwise;
const sizes = option('size', '390x844').split(',').map(text => text.split('x').map(Number) as [number, number]);
const themes = option('theme', 'dark,light').split(',');
const asked = rest.filter(text => !text.startsWith('--'));
const wanted = asked.length > 0 ? asked : lessons.map(({ id }) => id.replace('lesson.', ''));

const PORT = 4193;
const base = `http://localhost:${PORT}`;
const now = new Date();
const progress = lessons.slice(0, Number(option('done', '0'))).reduce((saved, lesson) => finishLesson(saved, lesson, now), newProgress(now));

/** Everything that belongs on one sheet: a name for each picture, and how to get there. */
function shotsOf(what: string) {
  if (what.startsWith('/')) return [{ name: what }];
  const [slug, numbers, state] = what.split(':');
  const lesson = lessons.find(({ id }) => id === `lesson.${slug}`);
  if (!lesson) throw new Error(`There is no lesson ${slug}`);
  const chosen = numbers ? numbers.split(',').map(number => Number(number) - 1) : [...lesson.steps.keys()];
  return chosen.map(index => ({ name: `${slug} ${index + 1} ${lesson.steps[index]!.id} ${state ?? ''}`, lesson, index, state }));
}

async function photograph(browser: Browser, what: string, [width, height]: [number, number], theme: string) {
  const isPhone = width < 768;
  const context = await browser.newContext({ viewport: { width, height }, hasTouch: true, serviceWorkers: 'block', reducedMotion: 'reduce' });
  await context.addInitScript(chosen => localStorage.setItem('ai-math-quest-theme', chosen), theme);
  const page = await context.newPage();
  page.on('pageerror', error => console.error(`${what}: ${error.message}`));
  await page.goto(`${base}/`);
  await saveProgress(page, progress);
  const cells: string[] = [];
  for (const shot of shotsOf(what)) {
    if ('lesson' in shot) await openStep(page, shot.lesson, shot.index, base);
    else await page.goto(base + shot.name);
    await page.locator('h1').first().waitFor();
    // The first load fades out over the page.
    await page.locator('#first').waitFor({ state: 'detached' });
    await page.evaluate(() => document.fonts.ready);
    if ('lesson' in shot && shot.state) await (shot.state === 'wrong' ? answerWrong : answerRight)(page, shot.lesson.steps[shot.index]!);
    // The painted glass comes after the page.
    await page.waitForTimeout('lesson' in shot ? 60 : 900);
    const isCut = await page.evaluate(() => [...document.querySelectorAll('main *')].some(box => box.scrollWidth > box.clientWidth + 1 && getComputedStyle(box).overflowX === 'auto'));
    if (isCut) console.log(`${shot.name}, ${width} px: something is wider than its box`);
    const picture = (await page.screenshot({ fullPage: isPhone })).toString('base64');
    cells.push(`<figure><figcaption>${shot.name}</figcaption><img src="data:image/png;base64,${picture}"></figure>`);
  }
  const row = Number(option('row', isPhone ? '5' : '2'));
  for (let start = 0; start < cells.length; start += row) {
    await page.setViewportSize({ width: Math.min(row, cells.length) * (width + 10), height });
    await page.setContent(
      `<style>body{margin:0;display:flex;gap:10px;align-items:start;background:#888;font:16px sans-serif}figure{margin:0}img{display:block;width:${width}px}</style>${cells.slice(start, start + row).join('')}`,
    );
    const name = what.replace(/^\//, '').replace(/[/:,]/g, '-') || 'today';
    await page.screenshot({ path: join(out!, `${name}-${width}-${theme}-${start / row + 1}.png`), fullPage: true });
    await page.setViewportSize({ width, height });
  }
  await context.close();
}

const server = await preview({ preview: { port: PORT, strictPort: true }, logLevel: 'error' });
const browser = await chromium.launch();
try {
  const jobs = wanted.flatMap(what => sizes.flatMap(size => themes.map(theme => () => photograph(browser, what, size, theme))));
  const worker = async () => {
    for (let job = jobs.shift(); job; job = jobs.shift()) await job();
  };
  await Promise.all([worker(), worker(), worker()]);
} finally {
  await browser.close();
  await server.close();
}
