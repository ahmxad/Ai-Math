import { ANYONE, COURSE_CACHE, isCourseFile, isLesson, WISH } from './course-files.ts';

export interface AppFile {
  /** With the path of the app, as in `/Ai-Math/assets/a.json`. */
  readonly url: string;
  /** On this device. */
  readonly bytes: number;
}
export interface CourseFile extends AppFile {
  /** On the way here. Lessons are sent packed, so this is less. */
  readonly packed: number;
}
/** What the build wrote down about its files. */
export interface CourseList {
  readonly app: readonly AppFile[];
  readonly course: readonly CourseFile[];
}

const base = import.meta.env.BASE_URL;

export async function readList(): Promise<CourseList> {
  const answer = await fetch(`${base}course.json`);
  const { app, course } = (await answer.json()) as { app: [string, number][]; course: [string, number, number][] };
  return {
    app: app.map(([name, bytes]) => ({ url: base + name, bytes })),
    course: course.map(([name, bytes, packed]) => ({ url: base + name, bytes, packed })),
  };
}

const openCache = () => caches.open(COURSE_CACHE);
const wish = base + WISH;
/** What the learner wants, see `WISH`. Null when that is not the whole course. */
export const readWish = async () => (await (await (await openCache()).match(wish))?.text()) ?? null;
export const writeWish = async (text: string) => (await openCache()).put(wish, new Response(text));
export const deleteWish = async () => (await openCache()).delete(wish);

/** The addresses of the course files that are on this device, also of older versions. Rejects when this browser cannot store any, for example in a private window. */
export const readStored = async () => new Set((await (await openCache()).keys()).map(({ url }) => new URL(url).pathname).filter(isCourseFile));

/** Only the lessons take much room. The fonts and pictures stay, because the pages use them too. */
export async function deleteLessons() {
  const cache = await openCache();
  await Promise.all([...(await readStored())].filter(isLesson).map(url => cache.delete(url, ANYONE)));
}
export async function deleteFiles(urls: Iterable<string>) {
  const cache = await openCache();
  await Promise.all([...urls].map(url => cache.delete(url, ANYONE)));
}

/** Why a download failed: the connection broke, nothing more can be stored, the server has not sent the right file, or the app itself is not stored. */
export type Trouble = 'connection' | 'storage' | 'server' | 'app';
export class DownloadError extends Error {
  readonly trouble: Trouble;
  constructor(trouble: Trouble) {
    super(trouble);
    this.trouble = trouble;
  }
}

/** The service worker has stored every file that the app needs to open. */
export const isAppStored = async ({ app }: CourseList) =>
  (await Promise.all(app.map(({ url }) => caches.match(url, { ...ANYONE, ignoreSearch: true })))).every(Boolean);

/** Looks into every file of the course. Those that are missing or have the wrong size are deleted and handed back. */
export async function findDamaged({ course }: CourseList): Promise<string[]> {
  const cache = await openCache();
  const sizes = await Promise.all(course.map(async ({ url }) => (await (await cache.match(url, ANYONE))?.blob())?.size));
  const damaged = course.filter(({ bytes }, index) => sizes[index] !== bytes).map(({ url }) => url);
  await deleteFiles(damaged);
  return damaged;
}

/** Milliseconds without a single byte, after which the connection counts as broken. */
const SILENCE = 20_000;
/** Files at the same time. */
const AT_ONCE = 6;

/**
 * Downloads and stores these files. What has arrived stays, so the next try goes on from there. Rejects with a `DownloadError`, or with anything else
 * when `signal` stopped it.
 */
export async function downloadFiles(
  files: readonly CourseFile[],
  options: {
    readonly signal: AbortSignal;
    /** Bytes of a file that is on its way, as they are counted on this device. */
    readonly onPart: (file: CourseFile, bytes: number) => void;
    readonly onStored: (file: CourseFile, isNew: boolean) => void;
  },
): Promise<void> {
  const cache = await openCache().catch(() => {
    throw new DownloadError('storage');
  });
  const control = new AbortController();
  const { signal } = control;
  const stop = () => control.abort();
  options.signal.addEventListener('abort', stop, { once: true });
  let silence: ReturnType<typeof setTimeout> | undefined;
  const hear = () => {
    clearTimeout(silence);
    silence = setTimeout(stop, SILENCE);
  };

  const fetchFile = async ({ url, bytes }: CourseFile, onPart: (bytes: number) => void) => {
    const parts: Uint8Array<ArrayBuffer>[] = [];
    let size = 0;
    let answer: Response;
    try {
      answer = await fetch(url, { cache: 'no-store', signal });
      const reader = answer.ok ? answer.body?.getReader() : undefined;
      for (let part = await reader?.read(); part && !part.done; part = await reader?.read()) {
        parts.push(part.value);
        size += part.value.length;
        hear();
        onPart(Math.min(size, bytes));
      }
    } catch {
      throw new DownloadError('connection');
    }
    // Some browsers do not report it when the rest of a file never comes.
    if (size !== bytes) throw new DownloadError(answer.ok && size < bytes ? 'connection' : 'server');
    return new Response(new Blob(parts), { headers: { 'content-type': answer.headers.get('content-type') ?? '' } });
  };

  const waiting = [...files];
  const work = async () => {
    for (let file = waiting.shift(); file; file = waiting.shift()) {
      const own = file;
      try {
        // Another tab may be downloading too. Then this one waits for the file and finds it stored.
        await navigator.locks.request(`ai-math-quest ${own.url}`, { signal }, async () => {
          const isNew = !(await cache.match(own.url, ANYONE));
          if (isNew) {
            const answer = await fetchFile(own, bytes => options.onPart(own, bytes));
            await cache.put(own.url, answer).catch(() => {
              throw new DownloadError('storage');
            });
          }
          options.onStored(own, isNew);
        });
      } catch (error) {
        // The others finish their file and take no new one.
        waiting.length = 0;
        throw error instanceof DownloadError ? error : new DownloadError('connection');
      }
    }
  };

  hear();
  const ends = await Promise.allSettled(Array.from({ length: AT_ONCE }, work));
  clearTimeout(silence);
  options.signal.removeEventListener('abort', stop);
  options.signal.throwIfAborted();
  const failed = ends.find(end => end.status === 'rejected');
  if (failed) throw failed.reason;
}

const inMegabytes = (bytes: number) => (bytes / 1e6).toFixed(1);
/** Bytes for people: “7.4 MB”. A file is never “0.0 MB”. */
export const inWords = (bytes: number) => (bytes >= 1e9 ? `${(bytes / 1e9).toFixed(1)} GB` : `${inMegabytes(Math.max(bytes, 1e5))} MB`);
/** “0.6 of 1.4 MB”. */
export const ofAll = (bytes: number, all: number) => `${inMegabytes(bytes)} of ${inWords(all)}`;
