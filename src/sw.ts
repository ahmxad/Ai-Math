/// <reference types="vite/client" />
import { cacheNames, clientsClaim } from 'workbox-core';
import { cleanupOutdatedCaches, createHandlerBoundToURL, precacheAndRoute, type PrecacheEntry } from 'workbox-precaching';
import { NavigationRoute, registerRoute } from 'workbox-routing';
import { ANYONE, COURSE_CACHE, isCourseFile, isFormulaFont, isLesson, PATIENCE, WHOLE, WISH, withoutVersion } from './services/course-files.ts';

declare const self: ServiceWorkerGlobalScope;

/** All files of this version. The build writes them here, never as plain strings. */
const FILES = self.__WB_MANIFEST as readonly PrecacheEntry[];
const address = (file: string) => new URL(file, self.location.href).href;
const course = new Set(FILES.filter(({ url }) => isCourseFile(url)).map(({ url }) => address(url)));
const fonts = [...course].filter(isFormulaFont);
const wish = address(WISH);

// The app itself: stored on the first visit, all of it or nothing.
precacheAndRoute(FILES.filter(({ url }) => !isCourseFile(url)));
cleanupOutdatedCaches();
const firstPage = createHandlerBoundToURL('index.html');
registerRoute(
  new NavigationRoute(async options => {
    const { body, headers } = await firstPage(options);
    // The server lets browsers keep the page for ten minutes. After an update WebKit then showed the old one again, whose program is gone: offline that was a blank page.
    const always = new Headers(headers);
    always.set('cache-control', 'no-cache');
    return new Response(body, { headers: always });
  }),
);
// The first version also serves the page that is open already.
clientsClaim();
// A new version waits until the learner asks for it: src/state/update.ts.
self.addEventListener('message', event => {
  if (event.data?.type === 'SKIP_WAITING') void self.skipWaiting();
});

/** Some servers send their first page instead of a file that they do not have. */
const isFile = (answer: Response) => answer.ok && !answer.headers.get('content-type')?.includes('text/html');

async function keep(cache: Cache, url: string) {
  if (await cache.match(url, ANYONE)) return;
  const answer = await fetch(url);
  if (!isFile(answer)) throw new Error(`${url} is not there: ${answer.status}`);
  await cache.put(url, answer);
}

// A file of the course is stored when it is used, so an opened lesson works offline, with the fonts that a later step may need.
// The download asks with `no-store`, because it stores the files itself.
registerRoute(
  ({ url, request }) => course.has(url.href) && request.cache !== 'no-store',
  async ({ url: { href }, request, event }) => {
    const kept = await caches.match(href, { ...ANYONE, cacheName: COURSE_CACHE }).catch(() => undefined);
    if (kept) return kept;
    // While an old request for the same lesson still waits for its answer, some browsers let a new one wait too.
    // Without an answer the page gets this one and says so. Anything else is an uncaught error in Firefox.
    const answer = await fetch(request, isLesson(href) ? { signal: AbortSignal.timeout(PATIENCE) } : undefined).catch(() => new Response(null, { status: 504 }));
    if (isFile(answer)) {
      const copy = answer.clone();
      const store = async () => {
        const cache = await caches.open(COURSE_CACHE);
        await cache.put(href, copy);
        if (isLesson(href)) await Promise.all(fonts.map(font => keep(cache, font)));
      };
      // On a full device the lesson still opens, but only online.
      event.waitUntil(store().catch(() => {}));
    }
    return answer;
  },
);

/**
 * Before this version is offered, it brings along what the learner has: the whole course, or the lessons that were opened. Only files that changed
 * are downloaded. When one is missing, this version is not installed, the old one goes on, and the next try starts with what has arrived.
 */
async function bringAlong() {
  const cache = await caches.open(COURSE_CACHE);
  const app = await caches.open(cacheNames.precache);
  // The first versions stored the whole course together with the app, for everybody. When such a version runs, all of it is there.
  const hasOldCourse = self.registration.active !== null && (await app.keys()).some(({ url }) => isCourseFile(url));
  if (hasOldCourse && !(await cache.match(wish))) await cache.put(wish, new Response(WHOLE));

  const isWhole = (await (await cache.match(wish))?.text()) === WHOLE;
  const stored = new Set((await cache.keys()).map(({ url }) => withoutVersion(url)));
  const wanted = [...course].filter(url => isWhole || stored.has(withoutVersion(url)));
  const work = async () => {
    for (let url = wanted.pop(); url; url = wanted.pop()) {
      const old = await app.match(url, ANYONE);
      if (old) await cache.put(url, old);
      else await keep(cache, url);
    }
  };
  await Promise.all(Array.from({ length: 6 }, work));
}
self.addEventListener('install', event => event.waitUntil(bringAlong()));

/** Files of older versions are deleted only now, when no page uses them any more. */
async function tidy() {
  const cache = await caches.open(COURSE_CACHE);
  await Promise.all((await cache.keys()).filter(({ url }) => isCourseFile(url) && !course.has(url)).map(({ url }) => cache.delete(url, ANYONE)));
}
self.addEventListener('activate', event => event.waitUntil(tidy()));
