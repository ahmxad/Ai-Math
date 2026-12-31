/** Every page of the build for GitHub Pages, below its path. */
import type { Page } from '@playwright/test';
import { finishLesson, newProgress } from '../../src/services/progress.ts';
import { saveProgress } from './open-step.ts';
import { lessons } from './play.ts';
import { BASE, test } from './site.ts';
import { expect } from './test.ts';

/** Every kind of page. */
const PAGES = [
  '', 'formula', 'course', 'course/list', 'course/goals', 'course/map', 'course/numbers', 'practice', 'practice/mistakes', 'lab', 'lab/vectors', 'search', 'book', 'book/numbers', 'papers',
  'bookmarks', 'symbols', 'settings', 'settings/backup', 'settings/downloads', 'progress', 'install', 'placement', 'review', 'repeat', `lesson/${lessons[0]!.id.replace('lesson.', '')}`,
];

/** The app is there, it knows the address, and it did not leave its path. */
async function isThere(page: Page, url: string) {
  await expect(page.locator('h1').first(), url).toBeVisible({ timeout: 20_000 });
  await expect(page.locator('h1').first(), url).not.toHaveText('Page not found');
  expect(page.url()).toBe(url);
}
const isStored = (page: Page) => page.waitForFunction(() => navigator.serviceWorker.controller !== null, undefined, { timeout: 30_000 });

test.describe('without a service worker, as on the very first visit', () => {
  test.use({ serviceWorkers: 'block' });
  test('every page opens from a direct link', async ({ page, site, allowed }) => {
    test.setTimeout(180_000);
    // Playwright says so itself, because this test blocks the service worker.
    allowed.push(problem => problem.startsWith('console warning: Service Worker registration blocked by Playwright'));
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

const isDownloaded = (page: Page) => expect(page.locator('main').getByText('Ready to use offline').last()).toBeVisible({ timeout: 60_000 });
/** The page is there and at rest. WebKit reports an error when a page is left while it still counts the stored files. */
async function isReady(page: Page, url: string) {
  await isThere(page, url);
  if (url.endsWith('/downloads')) await isDownloaded(page);
}

test('every page can be reloaded, and opened and reloaded without a network', async ({ page, context, site }) => {
  test.setTimeout(600_000); // 104 pages. WebKit needs some seconds for each without a graphics chip.
  await page.goto(`${site.url}settings/downloads`);
  await isStored(page);
  await page.getByRole('button', { name: /^Download for offline use/ }).click({ timeout: 30_000 });
  await isDownloaded(page);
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

test('every icon is there with the size that it states, and the tab has its icon without a network', async ({ page, site }) => {
  await page.goto(site.url);
  await isStored(page);
  const icons = await page.locator('link[rel=icon], link[rel=apple-touch-icon]').evaluateAll(all =>
    (all as HTMLLinkElement[]).map(({ rel, href, sizes }) => ({ rel, src: href, sizes: sizes.value })));
  expect(icons.map(({ src }) => src.replace(site.url, ''))).toEqual(['favicon-32.png', 'favicon.svg', 'apple-touch-icon.png']);
  const { href, manifest } = await page.locator('link[rel=manifest]').evaluate(async link => {
    const { href } = link as HTMLLinkElement;
    return { href, manifest: await (await fetch(href)).json() };
  });
  type Picture = { readonly src: string; readonly sizes: string };
  const pictures: Picture[] = [...manifest.icons, ...manifest.screenshots, ...manifest.shortcuts.flatMap(({ icons }: { icons: Picture[] }) => icons)];
  for (const { src, sizes } of [...icons, ...pictures.map(({ src, sizes }) => ({ src: new URL(src, href).href, sizes }))]) {
    // The browser itself reads the picture, and `decode` fails when there is none.
    const real = await page.evaluate(async src => {
      const image = Object.assign(new Image(), { src });
      await image.decode();
      return `${image.naturalWidth}x${image.naturalHeight}`;
    }, src);
    // A drawing has no size of its own.
    if (src.endsWith('.svg')) expect(['', 'any'], src).toContain(sizes);
    else expect(real, src).toBe(sizes);
  }

  // The server is gone, and `no-store` leaves out the browser's own cache, so only the service worker can answer. With `setOffline`, Firefox would not ask it.
  site.trouble = () => 'breaks';
  for (const { src } of icons.filter(({ rel }) => rel === 'icon')) {
    expect(await page.evaluate(async src => (await fetch(src, { cache: 'no-store' })).headers.get('content-type'), src), src).toMatch(/^image\//);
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
  await expect(page.getByText(`1 of ${lessons.length} lessons finished`)).toBeVisible({ timeout: 30_000 });

  site.version = 'next';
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
