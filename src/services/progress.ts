import type { Lesson, LessonId, NodeId, StepId } from '../contracts/curriculum.ts';
import {
  PROGRESS_SCHEMA_VERSION,
  type LearnerProgress,
  type LessonAttempt,
  type NodeProgress,
} from '../contracts/progress.ts';
import { addXp, countDay, localDate, pointsFor } from './rewards.ts';

export interface StepResult {
  readonly stepId: StepId;
  /** Right on the first try, without seeing the answer. */
  readonly correct: boolean;
  readonly tries: number;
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
    coins: 0,
    streak: { currentDays: 0, longestDays: 0, lastActiveDate: null, daysLearned: 0, freezesOwned: 0, frozenDates: [] },
    boosters: [],
    badges: {},
    claimedChests: {},
    nodes: {},
    attempts: [],
    reviews: [],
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
  return updateAttempt(progress, lesson, now, attempt =>
    attempt.answers.some(({ stepId }) => stepId === result.stepId)
      ? attempt
      : { ...attempt, answers: [...attempt.answers, result] },
  );
}

/** The lesson to continue with, chosen by the learner. Changes no lesson. */
export const startAt = (progress: LearnerProgress, startNodeId: NodeId | null, now: Date): LearnerProgress => ({
  ...progress,
  updatedAt: now.toISOString(),
  startNodeId,
});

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
