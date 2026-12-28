/** Where the learner stands on the map. Every lesson can always be opened: these states only give advice. */
import type { LessonId } from '../contracts/curriculum.ts';
import type { LearnerProgress } from '../contracts/progress.ts';
import type { Curriculum, CurriculumUnit, LessonInfo } from './content.ts';

/** `skipped` means: before the start that the placement test suggested. */
export type LessonState = 'done' | 'started' | 'skipped' | 'open';

export const isDone = (progress: LearnerProgress, lesson: Pick<LessonInfo, 'nodeId'>) =>
  progress.nodes[lesson.nodeId]?.status === 'completed';

/** Zero without a chosen start, and also when a later version no longer has that lesson. */
const startIndex = (progress: LearnerProgress, lessons: readonly LessonInfo[]) =>
  Math.max(0, lessons.findIndex(({ nodeId }) => nodeId === progress.startNodeId));

type Course = Pick<Curriculum, 'lessons' | 'map'>;

/** Everything that a lesson rests on, near and far, and the lesson itself, in the order of the course. */
export function pathTo(id: LessonId, { lessons, map }: Course): readonly LessonInfo[] {
  const needed = new Set([id]);
  // A set also hands out what is added while it is read.
  for (const lesson of needed) map.needs[lesson]?.forEach(before => needed.add(before));
  return lessons.filter(lesson => needed.has(lesson.id));
}

/** The paper that the learner wants to read. Nothing when a later version no longer has it. */
export const goalOf = ({ goalId }: LearnerProgress, { map }: Pick<Course, 'map'>) => map.goals.find(({ id }) => id === goalId);

/**
 * The first unfinished lesson from the chosen start on. After the last one, those that were skipped. A goal comes first, with only what it needs.
 * With `after`, the learner stands at the end of this lesson: the course goes on from there, and so does the goal when the lesson belongs to it.
 */
export const nextLesson = (progress: LearnerProgress, course: Course, after?: LessonId) => {
  const { lessons } = course;
  const goal = goalOf(progress, course);
  const path = goal ? pathTo(goal.lessonId, course) : [];
  const start = after ? lessons.findIndex(({ id }) => id === after) + 1 : startIndex(progress, lessons);
  const isOpen = (lesson: LessonInfo) => !isDone(progress, lesson);
  const from = (own: readonly LessonInfo[]) => own.find(lesson => isOpen(lesson) && lessons.indexOf(lesson) >= start) ?? own.find(isOpen);
  return (!after || path.some(({ id }) => id === after) ? from(path) : undefined) ?? from(lessons);
};

export function lessonState(progress: LearnerProgress, lessons: readonly LessonInfo[], lesson: LessonInfo): LessonState {
  if (isDone(progress, lesson)) return 'done';
  if (progress.nodes[lesson.nodeId]) return 'started';
  return lessons.indexOf(lesson) < startIndex(progress, lessons) ? 'skipped' : 'open';
}

export const doneIn = (progress: LearnerProgress, { lessons }: Pick<CurriculumUnit, 'lessons'>) =>
  lessons.filter(lesson => isDone(progress, lesson)).length;
