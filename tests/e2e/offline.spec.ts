/** The download for offline use, on the build for GitHub Pages. */
import type { Page } from '@playwright/test';
import { isCourseFile } from '../../src/services/course-files.ts';
import { finishLesson, newProgress } from '../../src/services/progress.ts';
import { saveProgress } from './open-step.ts';
import { lessons, playStep } from './play.ts';
import { CHANGED, lessonsIn, test, type Site } from './site.ts';
import { expect, isAtRest } from './test.ts';

const [first, second] = lessons;
const slug = (lesson = first) => lesson!.id.replace('lesson.', '');
const button = (page: Page) => page.getByRole('button', { name: /^Download for offline use/ });
const bar = (page: Page) => page.getByRole('progressbar', { name: 'Download for offline use' });
const ready = (page: Page) => page.locator('main').getByText('Ready to use offline').last();
const percent = async (page: Page) => Number(await bar(page).getAttribute('aria-valuenow'));
const LONG = { timeout: 25_000 };

/** The app always tries. Without a connection, the service worker answers for a lesson that is not stored, and each browser reports that. */
const isUnanswered = (problem: string) => /\b504\b/.test(problem) && isCourseFile(problem);

/** The app is there, and its service worker answers. */
async function visit(page: Page, site: Site, path = '') {
  await page.goto(site.url + path);
  await page.waitForFunction(() => navigator.serviceWorker.controller !== null, undefined, { timeout: 30_000 });
  await expect(page.locator('h1').first()).toBeVisible(LONG);
  await isAtRest(page);
}
async function download(page: Page, site: Site) {
  await page.goto(`${site.url}settings/downloads`);
  await button(page).click(LONG);
  await expect(ready(page)).toBeVisible(LONG);
}
const withProgress = (page: Page) => saveProgress(page, finishLesson(newProgress(new Date()), first!, new Date()));
const hasProgress = async (page: Page, site: Site) => {
  await page.goto(`${site.url}course/list`);
  await expect(page.getByText(`1 of ${lessons.length} lessons finished`)).toBeVisible(LONG);
  await isAtRest(page);
};
/** The names of the course files on this device. */
const stored = (page: Page) =>
  page.evaluate(async () => {
    const keys = (await caches.has('ai-math-quest-course')) ? await (await caches.open('ai-math-quest-course')).keys() : [];
    return keys.map(({ url }) => url.replace(/.*(?=assets\/)/, '')).filter(name => name.startsWith('assets/'));
  });
/** In Firefox, Playwright's `setOffline` does not reach the requests of a service worker. So the server is gone too. */
const goOffline = async (page: Page, site: Site) => {
  site.trouble = () => 'breaks';
  await page.context().setOffline(true);
};
/** Playwright does not tell a page of Firefox that was loaded offline that the connection is back. Firefox itself does. */
const goOnline = async (page: Page, site: Site) => {
  site.trouble = () => null;
  await page.context().setOffline(false);
  if (page.context().browser()?.browserType().name() === 'firefox') await page.evaluate(() => window.dispatchEvent(new Event('online')));
};
/** The new version is on the screen and at rest: Firefox and WebKit report an error when a page is left while it still loads. */
const isUpdated = async (page: Page) => {
  await expect(page.locator('html[data-version="2"]')).toHaveCount(1, LONG);
  await expect(page.locator('h1').first()).toBeVisible(LONG);
  await isAtRest(page);
};
const update = (page: Page) => page.evaluate(() => void navigator.serviceWorker.ready.then(registration => registration.update()).catch(() => {}));
const openLesson = async (page: Page, site: Site, lesson = first) => {
  await page.goto(`${site.url}lesson/${slug(lesson)}`);
  await expect(page.locator('#position')).toBeVisible(LONG);
  await isAtRest(page);
};

test.describe('with a good connection', () => {
  test('the first visit loads the app and nothing of the rest of the course', async ({ page, site }) => {
    await page.goto(site.url, { waitUntil: 'commit' });
    await expect(page.locator('body')).not.toContainText('offline');
    await visit(page, site);
    // Long enough for a download that nobody has asked for.
    await page.waitForTimeout(2500);
    expect(site.asked.filter(file => site.course().includes(file)).filter(file => !/night-/.test(file))).toEqual([]);
    expect(lessonsIn(await stored(page))).toEqual([]);
    await expect(button(page)).toHaveCount(0);
  });

  test('a lesson that was opened works offline to its end, and another one says what to do', async ({ page, site, allowed }) => {
    test.setTimeout(150_000);
    allowed.push(isUnanswered);
    // Straight to the lesson, so it is loaded before the service worker answers.
    await visit(page, site, `lesson/${slug()}`);
    const fonts = site.course().filter(file => file.includes('KaTeX'));
    await expect.poll(async () => (await stored(page)).filter(file => file.includes('KaTeX')).length, LONG).toBe(fonts.length);
    expect(lessonsIn(await stored(page))).toHaveLength(1);
    await goOffline(page, site);
    await openLesson(page, site);
    for (const step of first!.steps) await playStep(page, step, false);
    await expect(page.locator('h1')).toHaveText(/finished/);
    // Nobody is asked to download anything while offline.
    await expect(button(page)).toHaveCount(0);

    await page.goto(`${site.url}lesson/${slug(second)}`);
    await expect(page.getByRole('heading', { level: 1 })).toHaveText('No connection');
    await expect(page.getByText('Connect to the internet, and it opens by itself.')).toBeVisible();
    await expect(page.getByRole('link', { name: 'View all lessons' })).toBeVisible();
    await goOnline(page, site);
    await expect(page.locator('#position')).toBeVisible(LONG);
  });

  test('the download works with the keyboard, shows true progress, goes on behind other pages, and then everything works offline', async ({ page, context, site }) => {
    test.setTimeout(150_000);
    await visit(page, site, 'settings/downloads');
    await expect(button(page)).toHaveText(/\d\.\d MB$/);
    site.delay = 250;
    site.asked = [];
    await button(page).focus();
    await page.keyboard.press('Enter');
    await expect(page.getByRole('button', { name: 'Cancel download' })).toBeFocused();
    const seen: number[] = [];
    const sent: number[] = [];
    while (seen.length < 8) {
      seen.push(await percent(page));
      sent.push(site.asked.length);
      await page.waitForTimeout(200);
    }
    expect(seen).toEqual(seen.toSorted((a, b) => a - b));
    expect(new Set(seen).size).toBeGreaterThan(3);
    // The bar is never ahead of what the server was asked for: fonts are the largest files, about 28 of 890 KB.
    seen.forEach((value, index) => expect(value).toBeLessThanOrEqual(sent[index]! * 4 + 4));
    await expect(bar(page)).toHaveAttribute('aria-valuetext', /^\d+ percent, 0\.\d of 0\.\d MB$/);

    await page.getByRole('link', { name: 'Course', exact: true }).click();
    await expect(bar(page)).toBeVisible();
    await expect(ready(page)).toBeVisible(LONG);
    expect((await stored(page)).toSorted()).toEqual(site.course().toSorted());
    // Every file came once.
    const files = site.asked.filter(file => site.course().includes(file));
    expect(files.length).toBe(new Set(files).size);

    await context.setOffline(true);
    for (const lesson of [first, second, lessons.at(-1)]) await openLesson(page, site, lesson);
    await page.goto(`${site.url}course`);
    await expect(page.getByRole('heading', { level: 1 })).toHaveText('Course');
    await isAtRest(page);
    await expect(page.getByText('Ready to use offline')).toHaveCount(0);
    await expect(button(page)).toHaveCount(0);
    await page.goto(`${site.url}settings/downloads`);
    await expect(ready(page)).toBeVisible();
  });

  test('a cancelled download stops, keeps what has arrived, and does not come back by itself', async ({ page, site }) => {
    await visit(page, site, 'settings/downloads');
    site.delay = 300;
    await button(page).click();
    await expect.poll(() => percent(page), LONG).toBeGreaterThan(15);
    await page.getByRole('button', { name: 'Cancel download' }).click();
    await expect(button(page)).toBeVisible();
    await page.waitForTimeout(1000);
    const count = (await stored(page)).length;
    expect(count).toBeGreaterThan(5);
    site.asked = [];
    await page.reload();
    await expect(button(page)).toBeVisible(LONG);
    await page.waitForTimeout(1500);
    expect(lessonsIn(site.asked)).toEqual([]);
    expect((await stored(page)).length).toBe(count);
  });

  test('removing the download deletes the lessons and keeps the progress', async ({ page, site, allowed }) => {
    allowed.push(isUnanswered);
    await visit(page, site);
    await withProgress(page);
    await download(page, site);
    await page.getByRole('button', { name: 'Remove download' }).click();
    await page.getByRole('dialog').getByRole('button', { name: 'Remove download' }).click();
    await expect(button(page)).toBeVisible(LONG);
    expect(lessonsIn(await stored(page))).toEqual([]);
    await hasProgress(page, site);
    await goOffline(page, site);
    await hasProgress(page, site);
    await page.goto(`${site.url}lesson/${slug()}`);
    await expect(page.getByRole('heading', { level: 1 })).toHaveText('No connection');
  });

  test('the offer comes after the first finished lesson, and only once', async ({ page, site }) => {
    test.setTimeout(150_000);
    await visit(page, site);
    for (const lesson of [first, second]) {
      await openLesson(page, site, lesson);
      for (const step of lesson!.steps) await playStep(page, step, false);
      await expect(page.locator('h1')).toHaveText(/finished/);
      if (lesson === first) {
        await expect(page.getByRole('region', { name: 'Learn offline' })).toBeVisible();
        await page.getByRole('button', { name: 'Not now' }).click();
      }
      await expect(button(page)).toHaveCount(0);
      await visit(page, site);
      await expect(button(page)).toHaveCount(0);
    }
  });

  test('an update keeps the whole course and downloads only the changed file', async ({ page, context, site }) => {
    test.setTimeout(150_000);
    await visit(page, site);
    await withProgress(page);
    await download(page, site);
    site.version = 'next';
    site.asked = [];
    await update(page);
    await expect(page.getByText('Update available')).toBeVisible(LONG);
    expect(site.asked.filter(file => site.course().includes(file))).toEqual([`${CHANGED}Version2.json`]);
    await page.getByRole('button', { name: 'Update now' }).click();
    await isUpdated(page);
    await expect(ready(page)).toBeVisible(LONG);
    expect((await stored(page)).toSorted()).toEqual(site.course().toSorted());
    await context.setOffline(true);
    await openLesson(page, site);
    await hasProgress(page, site);
  });

  test('an update brings along the opened lessons, and no others', async ({ page, context, site }) => {
    await visit(page, site);
    await openLesson(page, site);
    await openLesson(page, site, second);
    await expect.poll(async () => lessonsIn(await stored(page)).length, LONG).toBe(2);
    await page.goto(site.url);
    site.version = 'next';
    site.asked = [];
    await update(page);
    await page.getByRole('button', { name: 'Update now' }).click(LONG);
    await isUpdated(page);
    expect(lessonsIn(site.asked)).toEqual([`${CHANGED}Version2.json`]);
    await context.setOffline(true);
    await openLesson(page, site);
    await openLesson(page, site, second);
  });

  test('whoever has the version that was online before keeps the whole course, without a new download', async ({ page, context, site }) => {
    test.setTimeout(150_000);
    site.version = 'online';
    await page.goto(site.url);
    await page.waitForFunction(() => navigator.serviceWorker.controller !== null, undefined, { timeout: 60_000 });
    await withProgress(page);
    const before = site.course();
    site.version = 'now';
    site.asked = [];
    await update(page);
    await page.evaluate(() => (document.title = 'old'));
    await page.getByRole('button', { name: 'Update now' }).click(LONG);
    await expect(page).not.toHaveTitle('old', LONG);
    await expect(page.locator('h1').first()).toBeVisible(LONG);
    await isAtRest(page);
    await expect.poll(() => stored(page).then(files => files.toSorted().join(), () => ''), LONG).toBe(site.course().toSorted().join());
    expect(site.asked.filter(file => site.course().includes(file) && before.includes(file))).toEqual([]);
    await context.setOffline(true);
    await page.goto(`${site.url}settings/downloads`);
    await expect(ready(page)).toBeVisible(LONG);
    await openLesson(page, site, lessons.at(-1));
    await hasProgress(page, site);
  });
});

test.describe('when something is broken on purpose', () => {
  test('a broken connection is waited for, also after the app was closed, and nothing is loaded twice', async ({ page, context, site, allowed }) => {
    test.setTimeout(150_000);
    // The connection breaks while files of the course are on their way. Each browser reports these files, and no others may be missing.
    allowed.push(problem => /^console error: Failed to load resource: (net::ERR_INTERNET_DISCONNECTED|WebKit encountered an internal error) /.test(problem) && isCourseFile(problem));
    allowed.push(site.isHarmed);
    await visit(page, site, 'settings/downloads');
    site.delay = 200;
    await button(page).click();
    await expect.poll(() => percent(page), LONG).toBeGreaterThan(15);
    await context.setOffline(true);
    site.trouble = file => (site.course().includes(file) ? 'breaks' : null);
    await expect(page.getByText('Waiting for a connection').last()).toBeVisible(LONG);
    await expect(page.getByText('The download continues by itself when you are online.')).toBeVisible();
    const there = await stored(page);
    expect(there.length).toBeGreaterThan(5);
    // The learner closes the app and opens it again, still without a connection.
    await page.goto(`${site.url}settings/downloads`);
    await expect(page.getByText('Waiting for a connection').last()).toBeVisible(LONG);
    expect(await percent(page)).toBeGreaterThan(10);

    site.asked = [];
    await goOnline(page, site);
    await expect(ready(page)).toBeVisible(LONG);
    expect(site.asked.filter(file => there.includes(file))).toEqual([]);
  });

  test('a server that breaks off some files does not stop the download', async ({ page, site, allowed }) => {
    allowed.push(site.isHarmed);
    await visit(page, site, 'settings/downloads');
    const broken = new Set<string>();
    // Every seventh file breaks off the first time, as on the real address.
    site.trouble = file => (site.course().indexOf(file) % 7 === 3 && !broken.has(file) ? (broken.add(file), 'breaks') : null);
    await button(page).click();
    await expect(ready(page)).toBeVisible(LONG);
    expect(broken.size).toBeGreaterThan(20);
  });

  test('a download that fails says why, and "Try again" finishes it', async ({ page, site, allowed }) => {
    allowed.push(site.isHarmed);
    await visit(page, site, 'settings/downloads');
    site.trouble = file => (file.startsWith(CHANGED) ? 'gone' : null);
    await button(page).click();
    await expect(page.getByText('The server did not send all files.').last()).toBeVisible(LONG);
    await expect(page.getByText('Ready to use offline')).toHaveCount(0);
    site.trouble = () => null;
    await page.getByRole('button', { name: 'Try again' }).click();
    await expect(ready(page)).toBeVisible(LONG);
  });

  test('a full device is explained, and the progress is safe', async ({ page, context, browserName, site }) => {
    await visit(page, site);
    await withProgress(page);
    await openLesson(page, site);
    await expect.poll(async () => (await stored(page)).length, LONG).toBeGreaterThan(8);
    const there = await stored(page);
    await page.goto(`${site.url}settings/downloads`);
    await expect(button(page)).toBeVisible(LONG);
    // Only Chromium can be given a small device. In the others the browser refuses after 20 files.
    const chrome = browserName === 'chromium' ? await context.newCDPSession(page) : null;
    if (chrome) {
      const usage = await page.evaluate(async () => (await navigator.storage.estimate()).usage!);
      await chrome.send('Storage.overrideQuotaForOrigin', { origin: new URL(site.url).origin, quotaSize: usage + 600_000 });
    } else {
      await page.evaluate(() => {
        const { put } = Cache.prototype;
        let left = 20;
        Cache.prototype.put = function (...entry) {
          return left-- > 0 ? put.apply(this, entry) : Promise.reject(new DOMException('', 'QuotaExceededError'));
        };
      });
    }
    await button(page).click();
    await expect(page.getByText('There is not enough free storage on this device.').last()).toBeVisible(LONG);
    expect((await stored(page)).toSorted()).toEqual(there.toSorted());
    await chrome?.send('Storage.overrideQuotaForOrigin', { origin: new URL(site.url).origin });
    await hasProgress(page, site);
    // It does not start again by itself, and works when there is room.
    await download(page, site);
  });

  test('during an update the old version stays whole until the new one is', async ({ page, context, site, allowed }) => {
    test.setTimeout(150_000);
    allowed.push(site.isHarmed);
    await visit(page, site);
    await withProgress(page);
    await download(page, site);
    site.version = 'next';
    site.trouble = file => (file.startsWith(CHANGED) ? 'breaks' : null);
    site.asked = [];
    await update(page);
    await expect.poll(() => site.asked.some(file => file.startsWith(CHANGED)), LONG).toBe(true);
    await page.waitForTimeout(1500);
    await expect(page.getByText('Update available')).toHaveCount(0);
    await context.setOffline(true);
    await openLesson(page, site);
    await expect(page.locator('html[data-version="2"]')).toHaveCount(0);
    await hasProgress(page, site);

    site.trouble = () => null;
    await context.setOffline(false);
    await page.goto(site.url);
    await update(page);
    await page.getByRole('button', { name: 'Update now' }).click(LONG);
    await isUpdated(page);
    await context.setOffline(true);
    await openLesson(page, site);
    await hasProgress(page, site);
  });

  test('a lesson that a new version has replaced leads to the update', async ({ page, site, allowed }) => {
    allowed.push(site.isHarmed);
    await visit(page, site);
    site.version = 'next';
    await page.goto(`${site.url}lesson/${slug()}`);
    await expect(page.getByRole('heading', { level: 1 })).toHaveText('Lesson not available', LONG);
    await page.getByRole('button', { name: 'Update now' }).click(LONG);
    await expect(page.locator('#position')).toBeVisible(LONG);
    await expect(page.locator('html[data-version="2"]')).toHaveCount(1);
  });

  test('a lesson that never arrives ends with a message and not with endless loading', async ({ page, site, allowed }) => {
    allowed.push(site.isHarmed);
    await visit(page, site);
    site.trouble = file => (file.startsWith(CHANGED) ? 'hangs' : null);
    await page.goto(`${site.url}lesson/${slug()}`);
    await expect(page.getByRole('heading', { level: 1 })).toHaveText('No connection', LONG);
    site.trouble = () => null;
    await page.getByRole('button', { name: 'Try again' }).click();
    await expect(page.locator('#position')).toBeVisible(LONG);
  });
});
