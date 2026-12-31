import { createMemo, createRoot, createSignal } from 'solid-js';
import { WHOLE } from '../services/course-files.ts';
import {
  deleteFiles,
  deleteLessons,
  deleteWish,
  DownloadError,
  downloadFiles,
  findDamaged,
  isAppStored,
  readList,
  readStored,
  readWish,
  writeWish,
  type CourseList,
  type Trouble,
} from '../services/downloads.ts';

/**
 * - `looking`: nobody knows yet what is stored.
 * - `impossible`: this browser stores nothing, for example in a private window.
 * - `idle`: a part of the course is missing, and the learner has not asked for it.
 * - `waiting`: the download goes on when there is a connection.
 * - `checking`: everything has arrived, and every file is looked at once more.
 */
export type Phase = 'looking' | 'impossible' | 'idle' | 'loading' | 'waiting' | 'checking' | 'failed' | 'ready';

interface State {
  readonly phase: Phase;
  /** Why it failed, when it failed. */
  readonly trouble: Trouble;
  readonly list: CourseList;
  /** The addresses of the files that are here. */
  readonly stored: ReadonlySet<string>;
  /** Bytes of files that are on their way now. */
  readonly arrived: number;
  /** Bytes that were here when the download began. */
  readonly before: number;
}

const NOTHING: CourseList = { app: [], course: [] };
/** How often the download starts again by itself without any new file in between. */
const TRIES = 3;

// What the work below reads. A signal shows a new value only after the next turn.
let list = NOTHING;
let stored: ReadonlySet<string> = new Set();
let phase: Phase = 'looking';
let trouble: Trouble = 'connection';
let running: AbortController | null = null;
const arriving = new Map<string, number>();
let before = 0;

const [shown, setShown] = createSignal<State>({ phase, trouble, list, stored, arrived: 0, before });
/** Bytes on the way here. */
const sizeOf = (files: ReadonlySet<string>, { course } = list) => course.reduce((sum, { url, packed }) => sum + (files.has(url) ? packed : 0), 0);
const show = (next: Phase = phase) => {
  phase = next;
  setShown({ phase, trouble, list, stored, before, arrived: [...arriving.values()].reduce((sum, bytes) => sum + bytes, 0) });
};
const missing = () => list.course.filter(({ url }) => !stored.has(url));

const read = createRoot(() =>
  createMemo(() => {
    const now = shown();
    const all = now.list.course.reduce((sum, { packed }) => sum + packed, 0);
    const got = sizeOf(now.stored, now.list);
    const room = now.list.course.reduce((sum, { url, bytes }) => sum + (now.stored.has(url) ? 0 : bytes), 0);
    const needs = now.list.course.reduce((sum, { bytes }) => sum + bytes, 0);
    return { ...now, needs, room, left: all - got, total: Math.max(0, all - now.before), done: Math.max(0, got + now.arrived - now.before) };
  }),
);

async function run() {
  const control = (running = new AbortController());
  const { signal } = control;
  /** What this run has stored. */
  const own = new Set<string>();
  try {
    stored = await readStored();
    const wish = await readWish();
    before = wish === null || wish === WHOLE ? sizeOf(stored) : Math.min(Number(wish), sizeOf(stored));
    await writeWish(String(before)).catch(() => {
      throw new DownloadError('storage');
    });
    signal.throwIfAborted();
    show('loading');
    let failures = 0;
    while (true) {
      if (missing().length === 0) {
        show('checking');
        if (!(await isAppStored(list))) throw new DownloadError('app');
        const damaged = new Set(await findDamaged(list));
        signal.throwIfAborted();
        if (damaged.size === 0) break;
        if (++failures === TRIES) throw new DownloadError('storage');
        stored = new Set([...stored].filter(url => !damaged.has(url)));
        show('loading');
      }
      const had = stored.size;
      try {
        await downloadFiles(missing(), {
          signal,
          onPart: ({ url, bytes, packed }, part) => {
            arriving.set(url, (part / bytes) * packed);
            show();
          },
          onStored: ({ url }, isNew) => {
            arriving.delete(url);
            stored = new Set([...stored, url]);
            if (isNew) own.add(url);
            show();
          },
        });
      } catch (error) {
        arriving.clear();
        // It has been tried. What the browser says about the connection only decides whether to try again at once or to wait.
        const isBroken = error instanceof DownloadError && error.trouble === 'connection' && navigator.onLine;
        failures = stored.size > had ? 1 : failures + 1;
        if (signal.aborted || !isBroken || failures === TRIES) throw error;
        show();
        await new Promise(done => setTimeout(done, 1000 * failures));
        signal.throwIfAborted();
      }
      // Another tab has cancelled the download or removed it.
      if ((await readWish()) === null) return show('idle');
    }
    await writeWish(WHOLE);
    signal.throwIfAborted();
    show('ready');
  } catch (error) {
    // Whoever stopped it has said what comes next.
    if (signal.aborted) return;
    trouble = error instanceof DownloadError ? error.trouble : 'storage';
    if (trouble === 'storage') {
      // Saved progress needs room too, so a course that does not fit gives its room back. It must not start again by itself either.
      await Promise.all([deleteFiles(own), deleteWish()]).catch(() => {});
      stored = new Set([...stored].filter(url => !own.has(url)));
    }
    show(trouble === 'connection' && !navigator.onLine ? 'waiting' : 'failed');
  } finally {
    running = null;
    arriving.clear();
  }
}

/** One thing at a time, so that a new download cannot meet the end of a cancelled one. */
let last: Promise<unknown> = Promise.resolve();
const next = (work: () => Promise<unknown>) => {
  last = last.then(work, work);
  return last;
};

/** Finds out what is stored, and goes on with a download that was interrupted. */
async function look() {
  try {
    stored = await readStored();
  } catch {
    return show('impossible');
  }
  try {
    list = await readList();
  } catch (error) {
    // Without a connection, nobody can say yet. During development there is no list.
    return show(error instanceof TypeError ? 'looking' : 'impossible');
  }
  const wish = await readWish();
  if (missing().length === 0 && (await isAppStored(list)) && (wish === WHOLE || (await findDamaged(list)).length === 0)) {
    if (wish !== WHOLE) await writeWish(WHOLE);
    return show('ready');
  }
  if (wish !== null) return run();
  show('idle');
}

const goOn = () => {
  const isStuck = phase === 'looking' || phase === 'waiting' || (phase === 'failed' && trouble === 'connection');
  if (document.visibilityState === 'visible' && isStuck && !running) void next(look);
};

/** The course on this device. */
export const offline = {
  /** What to show. `left`, `total` and `done` are bytes on the way here, `needs` those that the whole course takes on the device, `room` those that are missing there. */
  now: read,
  start() {
    before = sizeOf(stored);
    show('loading');
    void next(run);
  },
  /** What has arrived stays, and works offline. */
  cancel() {
    running?.abort();
    show('idle');
    return next(deleteWish);
  },
  /** Deletes the lessons. The progress is stored elsewhere and is not touched. */
  remove: () =>
    next(async () => {
      await deleteWish();
      await deleteLessons();
      await look();
    }),
  /** Another tab, or an opened lesson, may have changed what is stored. */
  refresh: () => (!running && (phase === 'idle' || phase === 'ready') ? next(look) : last),
  /** To be called once, when the app can answer without a network. */
  begin() {
    window.addEventListener('online', goOn);
    document.addEventListener('visibilitychange', goOn);
    return next(look);
  },
};
