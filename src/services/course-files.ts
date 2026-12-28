/** What the page, the service worker and the build have to agree on about the files of the course. */

/**
 * The files that the app opens without: the lessons, the fonts of the formulas, and the pictures behind the pages, of which each theme uses two.
 * They are stored when they are used, or all together by "Download for offline use". Every other file is stored on the first visit.
 */
export const isCourseFile = (url: string) => /\bassets\/(?:[^/]+\.json|KaTeX_[^/]+\.woff2|(?:creature-)?(?:day|night)-[^/]{8}\.webp)$/.test(url);
export const isLesson = (url: string) => /\bassets\/[^/]+\.json$/.test(url);
export const isFormulaFont = (url: string) => /\bassets\/KaTeX_[^/]+$/.test(url);

/** The address without the eight signs that change with the content. Two versions of one lesson have this in common. */
export const withoutVersion = (url: string) => url.replace(/-[^/]{8}(\.\w+)$/, '$1');

/** Its entries never change: another content has another address. */
export const COURSE_CACHE = 'ai-math-quest-course';
/**
 * An entry of this cache, which is no file. It exists while the learner wants the whole course: with the text `WHOLE` when everything was stored,
 * and before that with the size of what was there when the download began. It is a cache entry, because a service worker cannot read `localStorage`.
 */
export const WISH = 'offline-download';
export const WHOLE = 'whole';

/** Milliseconds for one lesson, which has about 4 KB. A connection that never answers must not look like one that is slow. */
export const PATIENCE = 15_000;

/** An answer does not depend on who asks for it. */
export const ANYONE = { ignoreVary: true } as const;
