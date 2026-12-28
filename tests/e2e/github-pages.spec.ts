/** The build for GitHub Pages, at its real path and served the way GitHub does it: any other address gets 404.html with the status 404. */
import { existsSync, readFileSync, statSync } from 'node:fs';
import { createServer } from 'node:http';
import type { AddressInfo } from 'node:net';
import { extname } from 'node:path';
import type { Page } from '@playwright/test';
import { finishLesson, newProgress } from '../../src/services/progress.ts';
import { saveProgress } from './open-step.ts';
import { lessons } from './play.ts';
import { expect, test as base } from './test.ts';

const FOLDER = 'dist-pages';
const BASE = '/Ai-Math/';
const TYPES: Readonly<Record<string, string>> = {
  '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.json': 'application/json', '.svg': 'image/svg+xml',
  '.png': 'image/png', '.webp': 'image/webp', '.woff2': 'font/woff2', '.webmanifest': 'application/manifest+json',
};
/** Every kind of page. */
const PAGES = [
  '', 'formula', 'course', 'course/list', 'course/goals', 'course/map', 'course/numbers', 'practice', 'practice/mistakes', 'lab', 'lab/vectors', 'search', 'book', 'book/numbers', 'papers',
  'bookmarks', 'symbols', 'settings', 'settings/backup', 'settings/downloads', 'progress', 'install', 'placement', 'review', 'repeat', `lesson/${lessons[0]!.id.replace('lesson.', '')}`,
];

interface Site {
  readonly url: string;
  /** From now on, a new version is online: another first page, and a service worker that knows it. */
  readonly publish: () => void;
}
const test = base.extend<{ site: Site }>({
  site: async ({}, use) => {
    let isNew = false;
    const server = createServer((request, response) => {
      const { pathname } = new URL(request.url!, 'http://localhost');
      if (pathname === BASE.slice(0, -1)) return void response.writeHead(301, { location: BASE }).end();
      const wanted = pathname === BASE ? 'index.html' : pathname.slice(BASE.length);
      const isFile = pathname.startsWith(BASE) && existsSync(`${FOLDER}/${wanted}`) && statSync(`${FOLDER}/${wanted}`).isFile();
      const file = isFile ? wanted : '404.html';
      let body: string | Buffer = readFileSync(`${FOLDER}/${file}`);
      if (isNew && file.endsWith('.html')) body = String(body).replace('<html ', '<html data-version="2" ');
      if (isNew && file === 'sw.js') body = String(body).replace(/(url:"index\.html",revision:")\w/, '$1new');
      response.writeHead(isFile ? 200 : 404, { 'content-type': TYPES[extname(file)] ?? 'application/octet-stream', 'cache-control': 'max-age=600' }).end(body);
    });
    await new Promise<void>(done => server.listen(0, 'localhost', done));
    await use({ url: `http://localhost:${(server.address() as AddressInfo).port}${BASE}`, publish: () => (isNew = true) });
    server.closeAllConnections();
    server.close();
  },
});

/** The app is there, it knows the address, and it did not leave its path. */
async function isThere(page: Page, url: string) {
  await expect(page.locator('h1').first(), url).toBeVisible({ timeout: 20_000 });
  await expect(page.locator('h1').first(), url).not.toHaveText('Page not found');
  expect(page.url()).toBe(url);
}
const isStored = (page: Page) => page.waitForFunction(() => navigator.serviceWorker.controller !== null, undefined, { timeout: 30_000 });

test.describe('without a service worker, as on the very first visit', () => {
  test.use({ serviceWorkers: 'block' });
  test('every page opens from a direct link', async ({ page, site }) => {
    test.setTimeout(180_000);
    for (const path of PAGES) {
      await page.goto(site.url + path);
      await isThere(page, site.url + path);
    }
    await page.goto(`${site.url}no/such/page`);
    await expect(page.getByRole('heading', { level: 1 })).toHaveText('Page not found');
    await page.goto(site.url.slice(0, -1));
    await isThere(page, site.url);
  });
});

/** The page is there and at rest. WebKit reports an error when a page is left while it still counts the stored files. */
async function isReady(page: Page, url: string) {
  await isThere(page, url);
  if (url.endsWith('/downloads')) await expect(page.getByText('The whole course works offline.')).toBeVisible({ timeout: 30_000 });
}

test('every page can be reloaded, and opened and reloaded without a network', async ({ page, context, site }) => {
  test.setTimeout(600_000); // 104 pages. WebKit needs some seconds for each without a graphics chip.
  await page.goto(site.url);
  await isStored(page);
  for (const path of PAGES) {
    await page.goto(site.url + path);
    await isReady(page, site.url + path);
    await page.reload();
    await isReady(page, site.url + path);
  }
  await context.setOffline(true);
  for (const path of PAGES) {
    await page.goto(site.url + path);
    await isReady(page, site.url + path);
    await page.reload();
    await isReady(page, site.url + path);
  }
});

test('every link on the main pages stays below the path', async ({ page, site }) => {
  for (const path of ['', 'course', 'course/list', 'practice', 'lab', 'book', 'settings', 'progress', 'papers']) {
    await page.goto(site.url + path);
    await isThere(page, site.url + path);
    const wrong = await page.locator('a[href^="/"]').evaluateAll((all, base) => all.map(link => link.getAttribute('href')!).filter(href => !href.startsWith(base)), BASE);
    expect(wrong, path).toEqual([]);
  }
});

test('Chrome can install it, and it starts at the right address', async ({ page, context, browserName, site }) => {
  test.skip(browserName !== 'chromium', 'Only Chrome can be asked this.');
  await page.goto(site.url);
  await isStored(page);
  const chrome = await context.newCDPSession(page);
  expect((await chrome.send('Page.getInstallabilityErrors')).installabilityErrors.filter(({ errorId }) => errorId !== 'in-incognito')).toEqual([]);
  const { data, errors, url } = await chrome.send('Page.getAppManifest');
  expect(errors).toEqual([]);
  const { start_url, scope } = JSON.parse(data!);
  expect(new URL(start_url, url).href).toBe(site.url);
  expect(new URL(scope, url).href).toBe(site.url);
});

test('an update waits for a tap, brings the new version and keeps the progress', async ({ page, context, site }) => {
  test.setTimeout(90_000);
  const [lesson] = lessons;
  await page.goto(site.url);
  await isStored(page);
  await saveProgress(page, finishLesson(newProgress(new Date()), lesson!, new Date()));
  await page.goto(`${site.url}course/list`);
  await expect(page.getByText(`1 of ${lessons.length} lessons finished`)).toBeVisible();

  site.publish();
  await page.evaluate(async () => void (await (await navigator.serviceWorker.ready).update()));
  const button = page.getByRole('button', { name: 'Update now' });
  await expect(button).toBeVisible({ timeout: 30_000 });
  await expect(page.locator('html[data-version="2"]')).toHaveCount(0);
  await button.click();
  await expect(page.locator('html[data-version="2"]')).toHaveCount(1, { timeout: 30_000 });
  await expect(page.getByText(`1 of ${lessons.length} lessons finished`)).toBeVisible();
  // The new version is stored too.
  await context.setOffline(true);
  await page.reload();
  await expect(page.locator('html[data-version="2"]')).toHaveCount(1);
  await expect(page.getByText(`1 of ${lessons.length} lessons finished`)).toBeVisible();
});
