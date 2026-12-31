import type { Page } from '@playwright/test';
import { finishLesson, newProgress } from '../../src/services/progress.ts';
import { openStep, saveProgress } from './open-step.ts';
import { lessons, openLesson, playStep, sample } from './play.ts';
import { expect, test } from './test.ts';

test.use({ viewport: { width: 320, height: 568 } });

/** Nothing is wider than the phone, and what is hidden below is announced. */
const expectFit = (page: Page, where: string) =>
  // Both are read at one moment, and again until the page stops scrolling: only a lasting problem counts.
  // A busy runner once needed 3.4 seconds for the first reading alone, so the limit is longer than that.
  expect
    .poll(
      () =>
        page.evaluate(() => {
          const root = document.documentElement;
          const main = document.querySelector('main')!;
          const footer = document.querySelector('footer');
          const end = main.getBoundingClientRect().bottom - parseFloat(getComputedStyle(main).paddingBottom);
          const isEndHidden = footer !== null && end > footer.getBoundingClientRect().top + 1;
          return {
            pixelsTooWide: root.scrollWidth - root.clientWidth,
            isEndHiddenSilently: isEndHidden && !document.querySelector('[aria-label="Scroll down"]'),
          };
        }),
      { message: where, timeout: 10_000 },
    )
    .toEqual({ pixelsTooWide: 0, isEndHiddenSilently: false });

for (const path of ['', 'book', 'symbols', 'settings', 'progress', 'install', 'placement', 'review', 'course', 'course/list', 'course/vectors', 'course/vectors/matching', 'course/numbers/the-line/steps-to-the-right', 'course/goals', 'course/map/decimal-times', 'course/map/review-learning', 'practice', 'practice/mistakes', 'practice/topic/the-line', 'bookmarks', 'lab', 'lab/matrices', 'lab/gradient-descent', 'lab/distributions', 'lab/softmax', 'lab/attention', 'lab/transformer', 'papers', 'settings/backup', 'settings/downloads', 'nowhere', 'search']) {
  test(`the page /${path} fits a 320 pixel phone`, async ({ page }) => {
    await page.goto(`/${path}`);
    await page.locator('h1').waitFor();
    await page.evaluate(() => document.querySelectorAll('details').forEach(part => (part.open = true)));
    await expectFit(page, path);
  });
}

for (const lesson of lessons) {
  test(`every step of ${lesson.id} fits a 320 pixel phone`, async ({ page }) => {
    await page.goto('/');
    await page.locator('h1').waitFor();
    // From the last step to the first: going back needs no answers, so this is fast.
    await openStep(page, lesson, lesson.steps.length - 1);
    for (const [index, step] of [...lesson.steps.entries()].reverse()) {
      await expect(page.locator('header')).toContainText(new RegExp(`Step ${index + 1}\\D+${lesson.steps.length}`));
      await expectFit(page, step.id);
      if (index > 0) await page.getByRole('button', { name: 'Previous step' }).tap();
    }
  });
}

for (const lesson of sample) {
  test(`${lesson.id} fits a 320 pixel phone after each answer too`, async ({ page }) => {
    test.setTimeout(60_000);
    await openLesson(page, lesson);
    for (const step of lesson.steps) await playStep(page, step, false, () => expectFit(page, `${step.id}, answered`));
  });
}

test('no formula is wider than its tile, in any tab of the symbols', async ({ page }) => {
  await page.goto('/symbols');
  for (const tab of await page.getByRole('group', { name: 'Categories' }).getByRole('button').all()) {
    await tab.tap();
    await expect(tab).toHaveAttribute('aria-pressed', 'true');
    const tooWide = () =>
      page.getByRole('main').evaluate(main =>
        [...main.querySelectorAll('li button')].flatMap(tile => {
          const formula = tile.querySelector('[data-testid="formula"] .katex-html') ?? tile.querySelector('.katex-html');
          return formula && formula.getBoundingClientRect().width > tile.getBoundingClientRect().width ? [tile.textContent] : [];
        }),
      );
    await expect.poll(tooWide).toEqual([]);
  }
});

test('the sheet of a symbol with a long sign fits, and "Close" can be tapped', async ({ page }) => {
  for (const id of ['attention', 'arg-max', 'concat']) {
    await page.goto(`/symbols?open=${id}`);
    const sheet = page.getByRole('dialog');
    await sheet.waitFor();
    await page.evaluate(() => document.fonts.ready);
    expect(await sheet.evaluate(own => own.scrollWidth - own.clientWidth), id).toBe(0);
    await sheet.getByRole('button', { name: 'Close' }).tap();
    await expect(sheet).toHaveCount(0);
  }
});

test('the page of a finished level says that its button leads to the next one, and the course marks where the learner is', async ({ page }) => {
  await page.goto('/');
  await saveProgress(page, lessons.slice(0, 25).reduce((progress, lesson) => finishLesson(progress, lesson, new Date()), newProgress(new Date())));
  await page.goto('/course/numbers');
  await expect(page.getByRole('link', { name: /^Continue with level 1 ?: / })).toBeVisible();
  await page.goto('/course');
  await expect(page.getByRole('link', { name: /Current level/ })).toContainText('Functions');
});
