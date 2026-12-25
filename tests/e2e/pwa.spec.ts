import { finishLesson, newProgress } from '../../src/services/progress.ts';
import { saveProgress } from './open-step.ts';
import { lessons, openLesson, playStep } from './play.ts';
import { expect, test } from './test.ts';

test('the manifest and its icons are available', async ({ page, request }) => {
  await page.goto('/');
  const href = await page.locator('link[rel=manifest]').getAttribute('href');
  const manifest = await (await request.get(href ?? '')).json();
  expect(manifest).toMatchObject({ name: 'AI Math Quest', display: 'standalone', start_url: './', scope: './' });
  for (const { src } of manifest.icons) expect((await request.get(src)).ok(), src).toBe(true);
});

test('an installed app opens and works without a network', async ({ page, context }) => {
  await page.goto('/');
  await page.evaluate(() => navigator.serviceWorker.ready);
  await context.setOffline(true);

  // A fresh page and an address that is not a file: only the service worker can answer.
  const offline = await context.newPage();
  await offline.goto('/some/page');
  await expect(offline.getByRole('heading', { level: 1 })).toHaveText('Page not found');
  await offline.getByRole('link', { name: 'Go to Today' }).tap();
  await expect(offline.getByRole('heading', { level: 1 })).toHaveText('You will learn to read this formula.');
  const fonts = await offline.evaluate(async () => {
    await document.fonts.ready;
    return [...document.fonts].filter(font => font.status === 'loaded').length;
  });
  expect(fonts).toBeGreaterThan(0);
});

test('a whole lesson can be done without a network, and is still finished after a restart', async ({ page, context }) => {
  test.setTimeout(60_000);
  const [lesson] = lessons;
  await page.goto('/');
  await page.evaluate(() => navigator.serviceWorker.ready);
  await context.setOffline(true);

  const offline = await context.newPage();
  await openLesson(offline, lesson!);
  for (const step of lesson!.steps) await playStep(offline, step, false);
  await expect(offline.locator('h1')).toHaveText(/^(Lesson|Unit|Level) finished/);
  await offline.close();

  const restarted = await context.newPage();
  await restarted.goto('/course/list');
  await expect(restarted.getByText(`1 of ${lessons.length} lessons finished`)).toBeVisible();
});

test('a question of a finished lesson comes back after some days, also without a network', async ({ page, context }) => {
  test.setTimeout(60_000);
  await page.goto('/');
  // The app itself has to create its storage first.
  await page.locator('h1').waitFor();
  const [lesson] = lessons;
  const before = new Date(Date.now() - 10 * 86_400_000);
  await saveProgress(page, finishLesson(newProgress(before), lesson!, before));
  await page.evaluate(() => navigator.serviceWorker.ready);
  await context.setOffline(true);

  const offline = await context.newPage();
  await offline.goto('/');
  await offline.getByRole('link', { name: 'Practice 1 question due' }).tap();
  await offline.getByRole('link', { name: 'Start review' }).tap();
  const prompt = await offline.getByRole('heading', { level: 1 }).textContent();
  const step = lesson!.steps.find(step => step.type !== 'story' && !(step.type === 'slider-lab' && step.goal === null))!;
  expect(prompt).toContain(step.prompt.split('$')[0]!.trim());
  await playStep(offline, step, false);
  await expect(offline.getByRole('heading', { level: 1 })).toHaveText('Review finished');
  await offline.getByRole('link', { name: 'Go to Today' }).tap();
  await expect(offline.getByRole('link', { name: 'Practice', exact: true })).toBeVisible();
  await offline.goto('/progress');
  await expect(offline.getByText('First lesson')).toBeVisible();
});
