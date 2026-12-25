import type { GoalId, Lesson, LessonId, NodeId, StepId, SymbolId } from '../contracts/curriculum.ts';
import {
  PROGRESS_SCHEMA_VERSION,
  type LearnerProgress,
  type LessonAttempt,
  type Mistake,
  type NodeProgress,
} from '../contracts/progress.ts';
import type { LessonInfo } from './content.ts';
import { addXp, countDay, localDate, pointsFor } from './rewards.ts';

export interface StepResult {
  readonly stepId: StepId;
  /** Right on the first try, without seeing the answer. */
  readonly correct: boolean;
  readonly tries: number;
  /** The first wrong answer, and what the app said about it. */
  readonly mistake?: Pick<Mistake, 'said' | 'why'>;
}

export function newProgress(now: Date): LearnerProgress {
  const instant = now.toISOString();
  return {
    schemaVersion: PROGRESS_SCHEMA_VERSION,
    createdAt: instant,
    updatedAt: instant,
    xp: 0,
    level: 1,
    startNodeId: null,
    goalId: null,
    coins: 0,
    streak: { currentDays: 0, longestDays: 0, lastActiveDate: null, daysLearned: 0, freezesOwned: 0, frozenDates: [] },
    boosters: [],
    badges: {},
    claimedChests: {},
    nodes: {},
    attempts: [],
    reviews: [],
    mistakes: [],
    bookmarks: [],
    migrations: [],
  };
}

export const unfinishedAttempt = (progress: LearnerProgress, lessonId: LessonId) =>
  progress.attempts.find(attempt => attempt.lessonId === lessonId && attempt.finishedAt === null);

/** Where to continue: just after the last answered step, or at the start. */
export function resumeIndex(progress: LearnerProgress, lesson: Lesson): number {
  const answered = new Set(unfinishedAttempt(progress, lesson.id)?.answers.map(({ stepId }) => stepId));
  return Math.min(lesson.steps.findLastIndex(({ id }) => answered.has(id)) + 1, lesson.steps.length - 1);
}

/** Applies `change` to the unfinished attempt, starting one if there is none. */
function updateAttempt(
  progress: LearnerProgress,
  lesson: Lesson,
  now: Date,
  change: (attempt: LessonAttempt) => LessonAttempt,
  changeNode: (node: NodeProgress, attempt: LessonAttempt) => NodeProgress = node => node,
): LearnerProgress {
  const instant = now.toISOString();
  const current = unfinishedAttempt(progress, lesson.id);
  const attempt = change(
    current ?? {
      // Derived, so that applying the same change to a second copy gives the same record.
      id: `${lesson.id}@${instant}`,
      lessonId: lesson.id,
      startedAt: instant,
      finishedAt: null,
      score: null,
      answers: [],
    },
  );
  const node = progress.nodes[lesson.nodeId];
  const started: NodeProgress = {
    status: node?.status === 'completed' ? 'completed' : 'in-progress',
    mastery: node?.mastery ?? 'learning',
    attemptCount: (node?.attemptCount ?? 0) + (current ? 0 : 1),
    bestScore: node?.bestScore ?? null,
    completedAt: node?.completedAt ?? null,
    lastPractisedAt: instant,
  };
  return {
    ...progress,
    updatedAt: instant,
    streak: countDay(progress.streak, localDate(now)),
    attempts: [...progress.attempts.filter(other => other !== current), attempt],
    nodes: { ...progress.nodes, [lesson.nodeId]: changeNode(started, attempt) },
  };
}

/** Saves a finished step. Going back and answering again does not change the first result. */
export function recordAnswer(
  progress: LearnerProgress,
  lesson: Lesson,
  result: StepResult,
  now: Date,
): LearnerProgress {
  const isAgain = unfinishedAttempt(progress, lesson.id)?.answers.some(({ stepId }) => stepId === result.stepId);
  const { stepId, correct, tries } = result;
  const saved = updateAttempt(progress, lesson, now, attempt =>
    isAgain ? attempt : { ...attempt, answers: [...attempt.answers, { stepId, correct, tries }] },
  );
  return isAgain ? saved : noteMistake(saved, lesson.id, result, now);
}

/** The notebook, with the lesson of each entry. Skips lessons that a later version no longer has. */
export const mistakesOf = (progress: LearnerProgress, lessons: readonly LessonInfo[]) =>
  progress.mistakes.flatMap(mistake => {
    const lesson = lessons.find(({ id }) => id === mistake.lessonId);
    return lesson ? [{ mistake, lesson }] : [];
  });

/** A question from the notebook was answered again. */
export const recordRepeat = (progress: LearnerProgress, lessonId: LessonId, result: StepResult, now: Date): LearnerProgress =>
  noteMistake({ ...progress, updatedAt: now.toISOString(), streak: countDay(progress.streak, localDate(now)) }, lessonId, result, now);

/** Keeps the notebook of mistakes: a wrong first try goes in, and a right one takes the question out. */
export function noteMistake(progress: LearnerProgress, lessonId: LessonId, { stepId, correct, mistake }: StepResult, now: Date): LearnerProgress {
  const others = progress.mistakes.filter(old => old.lessonId !== lessonId || old.stepId !== stepId);
  if (correct && others.length === progress.mistakes.length) return progress;
  const own: Mistake = { lessonId, stepId, madeAt: now.toISOString(), said: mistake?.said ?? null, why: mistake?.why ?? null };
  return { ...progress, updatedAt: now.toISOString(), mistakes: correct ? others : [...others, own] };
}

/** The lesson to continue with, chosen by the learner. Changes no lesson. */
export const startAt = (progress: LearnerProgress, startNodeId: NodeId | null, now: Date): LearnerProgress => ({
  ...progress,
  updatedAt: now.toISOString(),
  startNodeId,
});

/** The paper that the learner wants to read, or the whole course. */
export const aimAt = (progress: LearnerProgress, goalId: GoalId | null, now: Date): LearnerProgress => ({
  ...progress,
  updatedAt: now.toISOString(),
  goalId,
});

/** Sets a bookmark, or takes it away. It says what is wanted, so that doing it twice changes nothing. */
export const bookmark = (progress: LearnerProgress, id: LessonId | SymbolId, isWanted: boolean, now: Date): LearnerProgress => {
  const others = progress.bookmarks.filter(own => own !== id);
  return { ...progress, updatedAt: now.toISOString(), bookmarks: isWanted ? [...others, id] : others };
};

export function finishLesson(progress: LearnerProgress, lesson: Lesson, now: Date): LearnerProgress {
  const right = unfinishedAttempt(progress, lesson.id)?.answers.filter(({ correct }) => correct).length ?? 0;
  const isFirst = progress.nodes[lesson.nodeId]?.status !== 'completed';
  const finished = updateAttempt(
    progress,
    lesson,
    now,
    attempt => ({
      ...attempt,
      finishedAt: now.toISOString(),
      score: attempt.answers.length
        ? attempt.answers.filter(({ correct }) => correct).length / attempt.answers.length
        : null,
    }),
    (node, { score }) => ({
      ...node,
      status: 'completed',
      bestScore: score === null ? node.bestScore : Math.max(score, node.bestScore ?? 0),
      completedAt: node.completedAt ?? now.toISOString(),
    }),
  );
  return addXp(finished, pointsFor(right, isFirst));
}
