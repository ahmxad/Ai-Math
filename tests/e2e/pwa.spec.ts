import { existsSync, readFileSync } from 'node:fs';
import { createServer } from 'node:http';
import type { AddressInfo } from 'node:net';
import { extname } from 'node:path';
import type { Page } from '@playwright/test';
import type { Lesson } from '../../src/contracts/curriculum.ts';
import { finishLesson, newProgress } from '../../src/services/progress.ts';
import { savedProgress, saveProgress } from './open-step.ts';
import { lessons, openLesson, playStep } from './play.ts';
import { expect, test } from './test.ts';

/** Opens a lesson, so that it is stored on the device with the fonts of its formulas. */
async function openOnce(page: Page, lesson: Lesson) {
  await page.waitForFunction(() => navigator.serviceWorker.controller !== null);
  await openLesson(page, lesson);
  await expect.poll(() => page.evaluate(async () => (await (await caches.open('ai-math-quest-course')).keys()).filter(({ url }) => url.includes('KaTeX')).length)).toBeGreaterThan(7);
}

test('the manifest and its icons are available', async ({ page, request }) => {
  await page.goto('/');
  const href = await page.locator('link[rel=manifest]').getAttribute('href');
  const manifest = await (await request.get(href ?? '')).json();
  expect(manifest).toMatchObject({ name: 'AI Math Quest', display: 'standalone', start_url: './', scope: './' });
  for (const { src } of [...manifest.icons, ...manifest.screenshots]) expect((await request.get(src)).ok(), src).toBe(true);
  for (const { url } of manifest.shortcuts) {
    await page.goto(url);
    await expect(page.locator('h1').first(), url).toBeVisible();
    await expect(page.locator('h1').first(), url).not.toHaveText('Page not found');
  }
});

test('an installed app opens and works without a network', async ({ page, context }) => {
  await page.goto('/');
  // On the first visit, the two pictures behind the pages are stored last.
  await expect.poll(() => page.evaluate(async () => (await (await caches.open('ai-math-quest-course')).keys()).filter(({ url }) => url.endsWith('.webp')).length)).toBe(2);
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
  await openOnce(page, lesson!);
  await context.setOffline(true);

  const offline = await context.newPage();
  await openLesson(offline, lesson!);
  for (const step of lesson!.steps) await playStep(offline, step, false);
  await expect(offline.locator('h1')).toHaveText(/^(Lesson|Unit|Level) finished/);
  await expect.poll(async () => (await savedProgress(offline))?.nodes[lesson!.nodeId]?.status).toBe('completed');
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
  await openOnce(page, lesson!);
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

/** Serves the build, and can pretend that a new version was published. */
async function publisher() {
  let version = 1;
  const types: Readonly<Record<string, string>> = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.json': 'application/json', '.svg': 'image/svg+xml', '.webmanifest': 'application/manifest+json' };
  const server = createServer((request, response) => {
    const { pathname } = new URL(request.url!, 'http://localhost');
    const file = existsSync(`dist${pathname}`) && extname(pathname) ? pathname : '/index.html';
    response.setHeader('content-type', types[extname(file)] ?? 'application/octet-stream');
    response.setHeader('cache-control', 'no-cache');
    response.end(file === '/sw.js' ? `${readFileSync('dist/sw.js', 'utf8')}\n// ${version}` : readFileSync(`dist${file}`));
  });
  await new Promise<void>(done => server.listen(0, 'localhost', done));
  return {
    url: `http://localhost:${(server.address() as AddressInfo).port}`,
    publish: () => version++,
    close: () => (server.closeAllConnections(), server.close()),
  };
}

test('a new version waits for the learner, and never reloads a lesson', async ({ page, context }) => {
  test.setTimeout(60_000);
  const site = await publisher();
  try {
    await page.goto(`${site.url}/`);
    await page.waitForFunction(() => navigator.serviceWorker.controller !== null);
    const lesson = lessons[0]!;
    const player = await context.newPage();
    await player.goto(`${site.url}/lesson/${lesson.id.replace('lesson.', '')}`);
    await playStep(player, lesson.steps[0]!, false);
    const button = page.getByRole('button', { name: 'Update now' });
    await expect(button).toHaveCount(0);
    // Gone as soon as a page is loaded again.
    for (const tab of [page, player]) await tab.evaluate(() => document.documentElement.setAttribute('data-first-load', ''));
    const isSame = (tab: typeof page) => tab.evaluate(() => document.documentElement.hasAttribute('data-first-load'));

    site.publish();
    await page.evaluate(async () => void (await (await navigator.serviceWorker.ready).update()));
    await expect(page.getByText('Update available')).toBeVisible();
    await expect(player.getByText('Update available')).toHaveCount(0);
    expect(await isSame(page)).toBe(true);

    await button.tap();
    await expect.poll(() => isSame(page).catch(() => true)).toBe(false);
    await expect(page.locator('h1')).toBeVisible();
    await expect(button).toHaveCount(0);

    // The lesson in the other tab goes on, and the page after it is the new version.
    await playStep(player, lesson.steps[1]!, false);
    expect(await isSame(player)).toBe(true);
    await player.getByRole('link', { name: 'Close lesson' }).tap();
    await expect.poll(() => isSame(player).catch(() => true)).toBe(false);
    await expect(player.getByRole('link', { name: new RegExp(`^Continue ?: ${lesson.metadata.title}`) })).toBeVisible();
  } finally {
    site.close();
  }
});
