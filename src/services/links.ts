import type { CoursePart, Lesson, LessonStep } from '../contracts/curriculum.ts';
import { VERSION } from './version.ts';

const base = import.meta.env.BASE_URL.replace(/\/$/, '');

/** `lesson.what-is-adding` has the address `/lesson/what-is-adding`. */
export const lessonSlug = (lesson: Pick<Lesson, 'id'>) => lesson.id.slice('lesson.'.length);

export const unitSlug = (id: CoursePart['unitId']) => id.slice('unit.'.length);
export const partSlug = ({ id }: Pick<CoursePart, 'id'>) => id.slice('part.'.length);

/** One value behind the question mark. The router's own `query` makes a computation on first read, which Solid reports as a mistake. */
export const asked = (location: { readonly search: string }, name: string) => new URLSearchParams(location.search).get(name);

/** Full addresses inside the app, whatever path it is served from. */
export const links = {
  home: `${base}/`,
  /** The formula alone, as large as the screen allows. */
  formula: `${base}/formula`,
  course: `${base}/course`,
  allLessons: `${base}/course/list`,
  goals: `${base}/course/goals`,
  map: `${base}/course/map`,
  practice: `${base}/practice`,
  mistakes: `${base}/practice/mistakes`,
  bookmarks: `${base}/bookmarks`,
  /** A round of questions about one unit. */
  topic: (part: Pick<CoursePart, 'id'>) => `${base}/practice/topic/${partSlug(part)}`,
  /** A round of questions that were wrong before. */
  repeat: `${base}/repeat`,
  lab: `${base}/lab`,
  instrument: (id: string) => `${base}/lab/${id}`,
  search: `${base}/search`,
  book: `${base}/book`,
  papers: `${base}/papers`,
  symbols: `${base}/symbols`,
  /** The summaries of one level. */
  summaries: (level: CoursePart['unitId']) => `${base}/book/${unitSlug(level)}`,
  settings: `${base}/settings`,
  backup: `${base}/settings/backup`,
  downloads: `${base}/settings/downloads`,
  progress: `${base}/progress`,
  placement: `${base}/placement`,
  review: `${base}/review`,
  install: `${base}/install`,
  level: (level: CoursePart['unitId']) => `${base}/course/${unitSlug(level)}`,
  part: (part: Pick<CoursePart, 'id' | 'unitId'>) => `${base}/course/${unitSlug(part.unitId)}/${partSlug(part)}`,
  /** What a lesson is about, before it starts. */
  about: (part: Pick<CoursePart, 'id' | 'unitId'>, lesson: Pick<Lesson, 'id'>) =>
    `${base}/course/${unitSlug(part.unitId)}/${partSlug(part)}/${lessonSlug(lesson)}`,
  idea: (lesson: Pick<Lesson, 'id'>) => `${base}/course/map/${lessonSlug(lesson)}`,
  lesson: (lesson: Pick<Lesson, 'id'>) => `${base}/lesson/${lessonSlug(lesson)}`,
};

/** A new issue on GitHub, already filled in. Nothing is sent before the person sends it there. */
export function reportLink(lesson?: Lesson, step?: LessonStep) {
  const place = lesson && step && `step ${lesson.steps.indexOf(step) + 1} of ${lesson.metadata.title}`;
  const about = place ? [`Lesson: ${lesson.metadata.title} (${lessonSlug(lesson)})`, `Step: ${place.split(' ')[1]} (${step.id})`] : [];
  const body = ['What is wrong?', '', '', '---', ...about, `Version: ${VERSION}`].join('\n');
  return `https://github.com/ahmxad/Ai-Math/issues/new?${new URLSearchParams({ title: place ? `Mistake in ${place}` : 'Mistake in the app', body })}`;
}
