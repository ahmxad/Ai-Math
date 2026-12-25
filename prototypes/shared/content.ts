/** The same real content for every world: a learner who has finished 50 lessons and wants to read the Attention paper. */
import courseMap from '../../src/content/course-map.json';
import attention from '../../src/content/units/attention.json';
import chance from '../../src/content/units/chance.json';
import change from '../../src/content/units/change.json';
import functions from '../../src/content/units/functions.json';
import learning from '../../src/content/units/learning.json';
import numbers from '../../src/content/units/numbers.json';
import papers from '../../src/content/units/papers.json';
import vectors from '../../src/content/units/vectors.json';
import type { CourseMap, FillNumberStep, Lesson, LessonId } from '../../src/contracts/curriculum.ts';
import { pathTo } from '../../src/services/course-map.ts';

const files = import.meta.glob<Lesson['metadata']>('../../src/content/lessons/**/*.json', { eager: true, import: 'metadata' });
const stepsOf = import.meta.glob<Lesson['steps']>('../../src/content/lessons/**/*.json', { eager: true, import: 'steps' });
const map = courseMap as unknown as CourseMap;

export interface LessonCard {
  readonly id: LessonId;
  readonly slug: string;
  readonly title: string;
  readonly summary: string;
  readonly minutes: number;
  /** How many steps it has. */
  readonly steps: number;
  /** Its place in the course, from 0 to 177. */
  readonly index: number;
}
export const lessons: readonly LessonCard[] = map.parts
  .flatMap(({ lessonIds }) => lessonIds)
  .map((id, index) => {
    const slug = id.slice('lesson.'.length);
    const path = Object.keys(files).find(path => path.endsWith(`/${slug}.json`))!;
    const { title, summary, estimatedMinutes } = files[path]!;
    return { id, slug, title, summary, minutes: estimatedMinutes, steps: stepsOf[path]!.length, index };
  });

export const levels = [numbers, functions, vectors, chance, change, learning, attention, papers].map((unit, index) => ({
  index,
  title: index === 7 ? 'Research papers' : unit.metadata.title,
  summary: unit.metadata.summary,
  why: unit.metadata.aiMotivation,
  parts: map.parts
    .filter(({ unitId }) => unitId === unit.id)
    .map(part => ({ ...part, lessons: part.lessonIds.map(id => lessons.find(lesson => lesson.id === id)!) })),
  lessons: lessons.filter(({ id }) => map.parts.some(part => part.unitId === unit.id && part.lessonIds.includes(id))),
}));

/** Lessons finished by the pretended learner. */
export const DONE = 50;
export const next = lessons[DONE]!;
export const level = levels[2]!;
const goal = map.goals.find(({ id }) => id === 'goal.read-attention')!;
export const goalPath = pathTo(map.needs, goal, lessons);
export const goalLeft = goalPath.filter(({ index }) => index >= DONE).length;
export const goalPaper = goal.paper;

/** `[3, 2] · [1, 5]`, step 3 of “A score for two lists”, with its reviewed feedback. */
import dot from '../../src/content/lessons/vectors/matching-score.json';
export const step = dot.steps[2] as unknown as FillNumberStep;
export const U = [3, 2] as const;
export const V = [1, 5] as const;
export const ANSWER = 13;
export const plain = (text: string) => text.replace(/\$([^$]*)\$/g, (_, tex: string) => tex.replaceAll('\\cdot', '·').replaceAll('-', '−'));
export function judge(value: number) {
  if (value === ANSWER) return { right: true as const, text: plain(step.whyCorrect), mixUp: '', hint: '' };
  const known = step.mistakes.find(mistake => mistake.value.op === 'rat' && mistake.value.num === value);
  const { explanation, misconception, hint } = known?.feedback ?? step.fallbackFeedback;
  return { right: false as const, text: plain(explanation), mixUp: plain(misconception), hint: plain(hint) };
}
