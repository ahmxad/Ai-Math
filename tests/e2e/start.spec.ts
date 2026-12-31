/**
 * The start of the app when files are blocked, slow or gone. The server does it, because a service worker's requests cannot be caught in every browser.
 * These tests cause failed requests on purpose, so they do not use the fixture that forbids them.
 */
import { existsSync, readFileSync, statSync } from 'node:fs';
import { createServer, type ServerResponse } from 'node:http';
import type { AddressInfo } from 'node:net';
import { extname } from 'node:path';
import { expect, test as base, type Page } from '@playwright/test';
import { finishLesson, newProgress } from '../../src/services/progress.ts';
import { saveProgress } from './open-step.ts';
import { lessons } from './play.ts';

const TYPES: Readonly<Record<string, string>> = {
  '.html': 'text/html',
  '.js': 'text/javascript',
  '.css': 'text/css',
  '.json': 'application/json',
  '.svg': 'image/svg+xml',
  '.png': 'image/png',
  '.webp': 'image/webp',
  '.woff2': 'font/woff2',
  '.webmanifest': 'application/manifest+json',
};
const APP = /assets\/index-.*\.js$/;
type Trouble = 'never answers' | 'is gone' | 'is slow';

interface Site {
  readonly url: string;
  /** What is wrong with the files, and how often. */
  trouble: { files: RegExp; kind: Trouble; times: number } | null;
  /** How many files had the trouble. */
  met: number;
  /** A new version is online. */
  isNew: boolean;
  /** The browser may keep files in its own cache for ten minutes, as with GitHub Pages. */
  isCached: boolean;
}

/** Sends the file in ten parts over 25 seconds. */
async function sendSlowly(response: ServerResponse, body: Buffer) {
  const size = Math.ceil(body.length / 10);
  for (let at = 0; at < body.length; at += size) {
    response.write(body.subarray(at, at + size));
    await new Promise(done => setTimeout(done, 2500));
  }
  response.end();
}

const test = base.extend<{ site: Site }>({
  site: async ({ context }, use) => {
    // The test browser has no graphics chip.
    await context.addInitScript(() => localStorage.setItem('ai-math-quest-graphics', 'still'));
    const server = createServer((request, response) => {
      const { pathname } = new URL(request.url!, 'http://localhost');
      const isFile = pathname !== '/' && existsSync(`dist${pathname}`) && statSync(`dist${pathname}`).isFile();
      const file = isFile ? pathname : '/index.html';
      let body = readFileSync(`dist${file}`);
      if (site.isNew && file === '/index.html') body = Buffer.from(String(body).replace('<html ', '<html data-version="2" '));
      if (site.isNew && file === '/sw.js') body = Buffer.from(String(body).replace(/("revision":")\w(\w+","url":"index\.html")/, '$1new$2'));
      const { trouble } = site;
      const isMet = trouble !== null && trouble.times > 0 && trouble.files.test(pathname);
      if (isMet) {
        trouble.times--;
        site.met++;
        if (trouble.kind === 'never answers') return;
        if (trouble.kind === 'is gone') return void response.writeHead(404).end();
      }
      response.writeHead(200, {
        'content-type': TYPES[extname(file)] ?? 'application/octet-stream',
        'cache-control': !site.isCached || extname(file) === '.html' || file === '/sw.js' ? 'no-store' : 'max-age=600',
      });
      if (isMet) void sendSlowly(response, body);
      else response.end(body);
    });
    await new Promise<void>(done => server.listen(0, 'localhost', done));
    const site: Site = {
      url: `http://localhost:${(server.address() as AddressInfo).port}/`,
      trouble: null,
      met: 0,
      isNew: false,
      isCached: true,
    };
    await use(site);
    server.closeAllConnections();
    server.close();
  },
});
test.describe.configure({ timeout: 120_000 });

/** Counts how often the page was loaded, from now on. */
function countLoads(page: Page) {
  let count = 0;
  page.on('domcontentloaded', () => count++);
  return () => count;
}
const again = (page: Page) => page.getByRole('button', { name: 'Try again' });
const isOpen = (page: Page, timeout = 40_000) => expect(page.locator('h1').first()).toBeVisible({ timeout });
const START = { waitUntil: 'commit' } as const;

/** The app is stored on the device, with one finished lesson. */
async function installed(page: Page, site: Site) {
  await page.goto(site.url);
  await page.waitForFunction(() => navigator.serviceWorker.controller !== null, undefined, { timeout: 30_000 });
  await saveProgress(page, finishLesson(newProgress(new Date()), lessons[0]!, new Date()));
}
const hasProgress = (page: Page) => expect(page.getByText(`1 of ${lessons.length} lessons finished`)).toBeVisible({ timeout: 40_000 });
/** The stored copy of the app itself is lost, so the service worker has to ask the network. */
const loseApp = (page: Page) =>
  page.evaluate(async () => {
    let lost = 0;
    for (const name of await caches.keys()) {
      const cache = await caches.open(name);
      for (const request of await cache.keys()) if (/assets\/index-.*\.js/.test(request.url) && (await cache.delete(request))) lost++;
    }
    return lost;
  });

test('first visit: a download that stops is tried again by itself', async ({ page, site }) => {
  const loads = countLoads(page);
  site.trouble = { files: APP, kind: 'never answers', times: 1 };
  await page.goto(site.url, START);
  await isOpen(page);
  expect(site.met).toBe(1);
  expect(loads()).toBe(2);
});

test('first visit: when that fails too, there is a message and a button, and no endless reload', async ({ page, site }) => {
  const loads = countLoads(page);
  site.trouble = { files: APP, kind: 'never answers', times: Infinity };
  await page.goto(site.url, START);
  await expect(again(page)).toBeVisible({ timeout: 60_000 });
  await expect(page.getByRole('status')).toHaveText('The download has stopped.');
  await page.waitForTimeout(15_000);
  expect(loads()).toBe(2);
  await expect(again(page)).toBeVisible();

  site.trouble = null;
  await again(page).click();
  await isOpen(page);
  await expect(again(page)).toHaveCount(0);
});

test('first visit: a slow download is not interrupted', async ({ page, site }) => {
  const loads = countLoads(page);
  site.trouble = { files: APP, kind: 'is slow', times: 1 };
  await page.goto(site.url, START);
  await expect(page.getByText('The download is taking longer than usual.')).toBeVisible({ timeout: 15_000 });
  await isOpen(page, 60_000);
  expect(site.met).toBe(1);
  expect(loads()).toBe(1);
});

test('first visit: without a connection it says so, and goes on when the connection is back', async ({ page, context, site }) => {
  site.trouble = { files: APP, kind: 'never answers', times: Infinity };
  await page.goto(site.url, START);
  await expect.poll(() => site.met).toBe(1);
  // The download starts before the page is read to its end, and that end must not count as another load.
  await page.waitForLoadState('domcontentloaded');
  const loads = countLoads(page);
  await context.setOffline(true);
  await expect(page.getByText('You are offline.')).toBeVisible({
    timeout: 30_000,
  });
  await expect(again(page)).toBeVisible();
  expect(loads()).toBe(0);
  site.trouble = null;
  await context.setOffline(false);
  await isOpen(page);
});

test('later visit: with the colours of the day, whose pictures never arrived, the app starts without a connection', async ({ page, context, site }) => {
  site.isCached = false;
  await installed(page, site);
  await page.evaluate(() => localStorage.setItem('ai-math-quest-theme', 'light'));
  await context.setOffline(true);
  await page.goto(`${site.url}course/list`, START);
  await hasProgress(page);
});

test('later visit: a start that hangs is tried again, then offers the button, and keeps the progress', async ({ page, site }) => {
  site.isCached = false;
  await installed(page, site);
  expect(await loseApp(page)).toBe(1);
  site.trouble = { files: APP, kind: 'never answers', times: Infinity };
  const loads = countLoads(page);
  await page.goto(`${site.url}course/list`, START);
  await expect(again(page)).toBeVisible({ timeout: 60_000 });
  expect(loads()).toBe(2);
  site.trouble = null;
  await again(page).click();
  await hasProgress(page);
});

test('later visit: an app that arrives but does not start is tried again, and keeps the progress', async ({ page, context, site }) => {
  await installed(page, site);
  const loads = countLoads(page);
  // The app waits for its storage, but not longer than 3 seconds. Here neither the storage nor this limit ever comes.
  await context.addInitScript(() => {
    if (!sessionStorage.getItem('test-broken')) return;
    const later = window.setTimeout;
    window.setTimeout = ((run: TimerHandler, time?: number, ...rest: unknown[]) => (time === 3000 ? 0 : later(run, time, ...rest))) as typeof window.setTimeout;
    IDBFactory.prototype.open = () => ({ addEventListener() {} }) as unknown as IDBOpenDBRequest;
  });
  await page.evaluate(() => sessionStorage.setItem('test-broken', '1'));
  await page.goto(`${site.url}course/list`, START);
  await expect(again(page)).toBeVisible({ timeout: 60_000 });
  await expect(page.getByRole('status')).toHaveText('The app did not start.');
  expect(loads()).toBe(2);
  await page.evaluate(() => sessionStorage.removeItem('test-broken'));
  await again(page).click();
  await hasProgress(page);
});

test('later visit without a connection: the stored app starts, with the progress', async ({ page, context, site }) => {
  await installed(page, site);
  await context.setOffline(true);
  const loads = countLoads(page);
  // The glass of the first screen is hidden on a later visit. Drawing it anyway kept WebKit from starting the app for up to 47 seconds.
  await context.addInitScript(() => {
    const { clearRect } = CanvasRenderingContext2D.prototype;
    CanvasRenderingContext2D.prototype.clearRect = function (...area) {
      if (this.canvas.closest('#first')) document.documentElement.dataset.drawn = 'yes';
      clearRect.apply(this, area);
    };
  });
  await page.goto(`${site.url}course/list`);
  await hasProgress(page);
  await expect(page.locator('html[data-drawn]')).toHaveCount(0);
  expect(loads()).toBe(1);
});

test('update: an old page whose files are gone loads the new one by itself', async ({ page, site }) => {
  const loads = countLoads(page);
  site.trouble = { files: APP, kind: 'is gone', times: 1 };
  await page.goto(site.url, START);
  await isOpen(page);
  expect(loads()).toBe(2);
});

test('update: when its download hangs, the old version still opens, with the progress', async ({ page, site }) => {
  await installed(page, site);
  site.isNew = true;
  site.trouble = {
    files: /^\/index\.html/,
    kind: 'never answers',
    times: Infinity,
  };
  await page.evaluate(() => void navigator.serviceWorker.ready.then(registration => registration.update()));
  await expect.poll(() => site.met, { timeout: 20_000 }).toBeGreaterThan(0);
  const loads = countLoads(page);
  await page.goto(`${site.url}course/list`);
  await hasProgress(page);
  await expect(page.locator('html[data-version="2"]')).toHaveCount(0);
  expect(loads()).toBe(1);
});

test('update: when a file of the old version is gone, the new one that waits takes its place and keeps the progress', async ({ page, site }) => {
  site.isCached = false;
  await installed(page, site);
  site.isNew = true;
  await page.evaluate(async () => void (await (await navigator.serviceWorker.ready).update()));
  await expect(page.getByText('Update available')).toBeVisible({
    timeout: 30_000,
  });
  expect(await loseApp(page)).toBe(1);
  site.trouble = { files: APP, kind: 'is gone', times: 1 };
  await page.goto(`${site.url}course/list`, START);
  await hasProgress(page);
  await expect(page.locator('html[data-version="2"]')).toHaveCount(1);
});
