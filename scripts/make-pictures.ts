/**
 * Photographs the last build for other places: the picture that a chat shows for a link, and the ones that a browser shows before it installs the app.
 * Run `npm run build` first, then `npx tsx scripts/make-pictures.ts`. Writes public/share.jpg and public/screenshots.
 */
import { mkdirSync } from 'node:fs';
import { chromium, type Page } from '@playwright/test';
import { preview } from 'vite';
import { finishLesson, newProgress } from '../src/services/progress.ts';
import { openStep, saveProgress } from '../tests/e2e/open-step.ts';
import { lessons } from '../tests/e2e/play.ts';

const PORT = 4194;
const base = `http://localhost:${PORT}`;
const now = new Date();
const after = (count: number) => lessons.slice(0, count).reduce((saved, lesson) => finishLesson(saved, lesson, now), newProgress(now));
const step = (slug: string, id: string) => (page: Page) => {
  const lesson = lessons.find(found => found.id === `lesson.${slug}`)!;
  return openStep(page, lesson, lesson.steps.findIndex(found => found.id === `step.${id}`), base);
};
const at = (path: string) => async (page: Page) => void (await page.goto(base + path));

const server = await preview({ preview: { port: PORT, strictPort: true }, logLevel: 'error' });
const browser = await chromium.launch();

async function photograph(path: string, [width, height, scale]: [number, number, number], done: number, open: (page: Page) => Promise<unknown>, prepare?: (page: Page) => Promise<unknown>) {
  const context = await browser.newContext({ viewport: { width, height }, deviceScaleFactor: scale, serviceWorkers: 'block', reducedMotion: 'reduce' });
  await context.addInitScript(() => localStorage.setItem('ai-math-quest-theme', 'dark'));
  const page = await context.newPage();
  await page.goto(`${base}/`);
  await saveProgress(page, after(done));
  await open(page);
  await page.locator('h1').first().waitFor();
  await page.locator('#first').waitFor({ state: 'detached' });
  await page.evaluate(() => document.fonts.ready);
  await prepare?.(page);
  // The painted glass comes after the page.
  await page.waitForTimeout(1500);
  await page.screenshot({ path: `public/${path}.jpg`, quality: 88 });
  await context.close();
}

/** The whole formula on the right, and on the left what this is. */
const asShare = (page: Page) =>
  page.evaluate(() => {
    const style = document.createElement('style');
    style.textContent = `
      #root { visibility: hidden }
      #world { transform: translateX(17rem) }
      #share { position: fixed; inset: 0; z-index: 9; display: flex; flex-direction: column; justify-content: center; padding-left: 4.5rem;
        background: radial-gradient(circle at 36% 88%, #070c0f 5rem, transparent 10rem), linear-gradient(90deg, #070c0f 22%, transparent 48%); color: #f4eee3 }
      #share b { font-size: 4.25rem; font-weight: 420; line-height: 1.05; letter-spacing: -0.02em; width: 27rem }
      #share p { margin-top: 1.5rem; font-size: 1.9rem; line-height: 1.3; width: 24rem; color: #c9d2d2 }`;
    document.head.append(style);
    document.body.insertAdjacentHTML('beforeend', '<div id="share"><b>AI Math Quest</b><p>From zero to AI research papers. Free, offline and without an account.</p></div>');
  });

mkdirSync('public/screenshots', { recursive: true });
try {
  await Promise.all([
    photograph('share', [1200, 630, 1], lessons.length, at('/'), asShare),
    photograph('screenshots/phone-today', [412, 824, 2], 60, at('/')),
    photograph('screenshots/phone-lesson', [412, 824, 2], 60, step('keep-the-balance', 'hidden')),
    photograph('screenshots/phone-lab', [412, 824, 2], 60, at('/lab/attention')),
    photograph('screenshots/laptop-today', [1366, 768, 1], 60, at('/')),
    photograph('screenshots/laptop-lesson', [1366, 768, 1], 60, step('rows-meet-columns', 'two-shops')),
    photograph('screenshots/laptop-lab', [1366, 768, 1], 60, at('/lab/attention')),
  ]);
} finally {
  await browser.close();
  await server.close();
}
