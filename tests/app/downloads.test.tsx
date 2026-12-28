import { Blob as NodeBlob } from 'node:buffer';
import { flush } from 'solid-js';
import { afterEach, beforeEach, expect, test, vi } from 'vitest';
import { isCourseFile, WHOLE, WISH, withoutVersion } from '../../src/services/course-files.ts';
import { inWords, ofAll } from '../../src/services/downloads.ts';
import { finishLesson, newProgress } from '../../src/services/progress.ts';
import { offline } from '../../src/state/offline.ts';
import { click, fixtureCurriculum, fixtureLessons, renderApp, text } from './render-app.tsx';

const lessonFile: typeof fixtureCurriculum.lessonFile = id => `/assets/${id}.json`;
const curriculum = { ...fixtureCurriculum, lessonFile };
const files = [...fixtureLessons.map(({ id }) => lessonFile(id)), '/assets/KaTeX_Main.woff2'];
const APP = '/index.html';
/** Each file has 400,000 bytes on the device and is sent as 200,000. */
const BODY = 'x'.repeat(400_000);
const list = { app: [[APP.slice(1), 10]], course: files.map(url => [url.slice(1), 400_000, 200_000]) };

/** What this browser keeps, by address. */
let kept: Map<string, string>;
/** What the server does with a file. */
let serve: (url: string) => Response | Promise<Response>;
let asked: string[];
let isFull: boolean;

const path = (request: string | Request) => new URL(typeof request === 'string' ? request : request.url, location.href).pathname;
const cache = {
  keys: async () => [...kept.keys()].map(url => ({ url: new URL(url, location.href).href })),
  match: async (request: string | Request) => (kept.has(path(request)) ? new Response(kept.get(path(request))) : undefined),
  put: async (url: string, answer: Response) => {
    if (isFull) throw new DOMException('', 'QuotaExceededError');
    kept.set(path(url), await answer.text());
  },
  delete: async (url: string) => kept.delete(path(url)),
};
const settle = async () => {
  for (let turn = 0; turn < 30; turn++) await new Promise(done => setTimeout(done));
  flush();
};
/** Opens a page of an app that has just started. */
async function open(address: string, progress = newProgress(new Date())) {
  renderApp(address, progress, {}, true, curriculum);
  await offline.begin();
  await settle();
}
const main = () => document.querySelector('main')!.textContent;
const bar = () => document.querySelector('[role=progressbar]');

beforeEach(() => {
  kept = new Map([[APP, 'app']]);
  asked = [];
  isFull = false;
  serve = () => new Response(BODY);
  localStorage.clear();
  vi.stubGlobal('caches', { open: async () => cache, match: cache.match });
  // The answers of this test are those of Node.js, which does not know the Blob of jsdom.
  vi.stubGlobal('Blob', NodeBlob);
  vi.stubGlobal('fetch', async (url: string, { signal }: RequestInit = {}) => {
    if (url === '/course.json') return Response.json(list);
    asked.push(url);
    return Promise.race([serve(url), new Promise<never>((_, fail) => signal?.addEventListener('abort', () => fail(signal.reason)))]);
  });
  Object.defineProperty(navigator, 'locks', { configurable: true, value: { request: (_: string, __: unknown, work: () => unknown) => work() } });
});
afterEach(async () => {
  // The last test has nothing to cancel.
  await offline.cancel().catch(() => {});
  vi.unstubAllGlobals();
  vi.restoreAllMocks();
});

test('the files of the app and those of the course are told apart', () => {
  expect(['assets/chance-ybt-LFiB.json', 'http://a/b/assets/KaTeX_Main-Regular-B22Nviop.woff2', 'assets/creature-day-DiOk7Rq-.webp'].map(isCourseFile)).toEqual([true, true, true]);
  expect(['course.json', 'assets/index-B3pDIvhV.js', 'assets/geologica-Bw0WcW38.woff2', 'assets/glass-Bp0UF-_P.bin'].map(isCourseFile)).toEqual([false, false, false, false]);
  expect(withoutVersion('assets/chance-ybt-LFiB.json')).toBe('assets/chance.json');
});

test('sizes are written for people', () => {
  expect([900, 552_000, 7_440_000, 10_700_000_000].map(inWords)).toEqual(['0.1 MB', '0.6 MB', '7.4 MB', '10.7 GB']);
  expect(ofAll(600_000, 1_400_000)).toBe('0.6 of 1.4 MB');
});

test('nothing is downloaded until the learner asks, and the button names the size', async () => {
  await open('/settings/downloads');
  expect(asked).toEqual([]);
  expect(main()).toContain('0 of 3 lessons work offline.');
  expect(text('main button')).toBe('Download for offline use 0.8 MB');
});

test('a download shows its real progress and ends only when every file is stored', async () => {
  let finish = () => {};
  serve = url => (url === files[3] ? new Promise(done => (finish = () => done(new Response(BODY)))) : new Response(BODY));
  await open('/settings/downloads');
  click('Download for offline use');
  await settle();
  expect(bar()!.getAttribute('aria-valuenow')).toBe('75');
  expect(bar()!.getAttribute('aria-valuetext')).toBe('75 percent, 0.6 of 0.8 MB');
  expect(main()).not.toContain('Ready to use offline');
  finish();
  await settle();
  expect(main()).toContain('Ready to use offline');
  expect(main()).toContain('All 3 lessons work offline.');
  expect(kept.get(`/${WISH}`)).toBe(WHOLE);
});

test('a file with the wrong size does not count as stored', async () => {
  kept = new Map([[APP, 'app'], [`/${WISH}`, '0'], ...files.map((url): [string, string] => [url, BODY])]);
  kept.set(files[0]!, 'cut off');
  await open('/settings/downloads');
  expect(asked).toEqual([files[0]]);
  expect(main()).toContain('Ready to use offline');
});

test('without the app itself, the course is not called ready', async () => {
  kept.clear();
  await open('/settings/downloads');
  click('Download for offline use');
  await settle();
  expect(main()).not.toContain('Ready to use offline');
  expect(main()).toContain('The app itself is not stored on this device yet.');
});

test('after a lost connection the download goes on with what is missing', async () => {
  const online = vi.spyOn(navigator, 'onLine', 'get');
  serve = url => {
    if (url !== files[2]) return new Response(BODY);
    online.mockReturnValue(false);
    throw new TypeError('no network');
  };
  await open('/settings/downloads');
  click('Download for offline use');
  await settle();
  expect(main()).toContain('Waiting for a connection');
  expect(bar()!.getAttribute('aria-valuenow')).toBe('75');

  asked = [];
  serve = () => new Response(BODY);
  online.mockReturnValue(true);
  window.dispatchEvent(new Event('online'));
  await settle();
  expect(asked).toEqual([files[2]]);
  expect(main()).toContain('Ready to use offline');
});

test('an interrupted download goes on when the app is opened again', async () => {
  kept.set(`/${WISH}`, '0').set(files[1]!, BODY);
  await open('/settings/downloads');
  expect(asked.toSorted()).toEqual(files.filter(url => url !== files[1]).toSorted());
  expect(main()).toContain('Ready to use offline');
});

test('a server that does not send the files is named, and "Try again" works', async () => {
  serve = () => new Response('', { status: 404 });
  await open('/settings/downloads');
  document.querySelector<HTMLElement>('main button')!.focus();
  click('Download for offline use');
  await settle();
  expect(main()).toContain('The server did not send all files.');
  // The reason comes before the button.
  expect(document.activeElement?.textContent).toContain('The download has stopped');
  serve = () => new Response(BODY);
  click('Try again');
  await settle();
  expect(main()).toContain('Ready to use offline');
});

test('a full device gives back the room, keeps the opened lessons, and does not start again by itself', async () => {
  kept.set(files[0]!, BODY);
  await open('/settings/downloads');
  serve = url => {
    // One more file fits.
    if (url !== files[1]) isFull = true;
    return new Response(BODY);
  };
  click('Download for offline use');
  await settle();
  expect(main()).toContain('There is not enough free storage on this device. The download needs 1.2 MB.');
  expect([...kept.keys()]).toEqual([APP, files[0]]);
});

test('a cancelled download keeps what has arrived and does not go on later', async () => {
  serve = url => (url === files[3] ? new Promise(() => {}) : new Response(BODY));
  await open('/settings/downloads');
  click('Download for offline use');
  await settle();
  click('Cancel download');
  flush();
  expect(text('main button')).toBe('Download for offline use 0.2 MB');
  expect(main()).toContain('3 of 3 lessons work offline.');
});

test('removing the download deletes the lessons and nothing else', async () => {
  kept = new Map([[APP, 'app'], [`/${WISH}`, WHOLE], ...files.map((url): [string, string] => [url, BODY])]);
  const [lesson] = fixtureLessons;
  await open('/settings/downloads', finishLesson(newProgress(new Date()), lesson!, new Date()));
  click('Remove download');
  expect(text('dialog')).toContain('Your progress stays.');
  document.querySelector<HTMLButtonElement>('dialog .button')!.click();
  await settle();
  expect([...kept.keys()]).toEqual([APP, files[3]]);
  // The pressed button is gone, so the page says what is left.
  expect(document.activeElement?.textContent).toContain('0 of 3 lessons work offline.');
  expect(text('main button')).toBe('Download for offline use 0.6 MB');
});

test('Course has the button until the course is complete, and Today has none', async () => {
  await open('/');
  expect(document.body.textContent).not.toContain('Download for offline use');
  await open('/course');
  expect(main()).toContain('Download for offline use0.8 MB');
  click('Download for offline use');
  await settle();
  // Whoever watches the bar learns how it ended.
  expect(main()).toContain('Ready to use offline');
  await open('/course');
  expect(main()).not.toContain('Ready to use offline');
  expect(main()).not.toContain('Download for offline use');
});

test('the installed app offers the download once', async () => {
  Object.defineProperty(navigator, 'standalone', { configurable: true, value: true });
  try {
    await open('/');
    expect(text('dialog h2')).toBe('Learn offline');
    expect(text('dialog')).toContain('The course needs 1.6 MB of storage on this device.');
    expect(text('dialog')).toContain('Download for offline use 0.8 MB');
    click('Not now');
    expect(document.querySelector('dialog')).toBeNull();
    await open('/');
    expect(document.querySelector('dialog')).toBeNull();
    expect(asked).toEqual([]);
  } finally {
    Reflect.deleteProperty(navigator, 'standalone');
  }
});

test('in the browser, opening the app offers nothing', async () => {
  await open('/');
  expect(document.querySelector('dialog')).toBeNull();
});

test('a browser that cannot store files is told apart from one that is still looking', async () => {
  vi.stubGlobal('caches', undefined);
  await open('/settings/downloads');
  expect(main()).toContain('This browser cannot store the course');
  expect(document.querySelector('main button')).toBeNull();
});
