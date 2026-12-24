/** Where the learner stands on the map. Every lesson can always be opened: these states only give advice. */
import type { LearnerProgress } from '../contracts/progress.ts';
import type { CurriculumUnit, LessonInfo } from './content.ts';

/** `skipped` means: before the start that the placement test suggested. */
export type LessonState = 'done' | 'started' | 'skipped' | 'open';

export const isDone = (progress: LearnerProgress, lesson: Pick<LessonInfo, 'nodeId'>) =>
  progress.nodes[lesson.nodeId]?.status === 'completed';

/** Zero without a chosen start, and also when a later version no longer has that lesson. */
const startIndex = (progress: LearnerProgress, lessons: readonly LessonInfo[]) =>
  Math.max(0, lessons.findIndex(({ nodeId }) => nodeId === progress.startNodeId));

/** The first unfinished lesson from the chosen start on. After the last one, those that were skipped. */
export const nextLesson = (progress: LearnerProgress, lessons: readonly LessonInfo[]) => {
  const isOpen = (lesson: LessonInfo) => !isDone(progress, lesson);
  return lessons.slice(startIndex(progress, lessons)).find(isOpen) ?? lessons.find(isOpen);
};

export function lessonState(progress: LearnerProgress, lessons: readonly LessonInfo[], lesson: LessonInfo): LessonState {
  if (isDone(progress, lesson)) return 'done';
  if (progress.nodes[lesson.nodeId]) return 'started';
  return lessons.indexOf(lesson) < startIndex(progress, lessons) ? 'skipped' : 'open';
}

export const doneIn = (progress: LearnerProgress, { lessons }: Pick<CurriculumUnit, 'lessons'>) =>
  lessons.filter(lesson => isDone(progress, lesson)).length;
