import type { Lesson } from '../contracts/curriculum.ts';

const base = import.meta.env.BASE_URL.replace(/\/$/, '');

/** `lesson.what-is-adding` has the address `/lesson/what-is-adding`. */
export const lessonSlug = (lesson: Pick<Lesson, 'id'>) => lesson.id.slice('lesson.'.length);

/** Full addresses inside the app, whatever path it is served from. */
export const links = {
  home: `${base}/`,
  book: `${base}/book`,
  symbols: `${base}/symbols`,
  settings: `${base}/settings`,
  progress: `${base}/progress`,
  placement: `${base}/placement`,
  review: `${base}/review`,
  install: `${base}/install`,
  lesson: (lesson: Pick<Lesson, 'id'>) => `${base}/lesson/${lessonSlug(lesson)}`,
};
