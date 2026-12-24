import { expect, test } from 'vitest';
import { exportProgress, importProgress } from '../../src/services/backup.ts';
import { finishLesson, newProgress } from '../../src/services/progress.ts';
import { cardOf, dueReviews, nextReviewAt, recordReview, reviewStep, ROUND } from '../../src/services/reviews.ts';
import { fixtureCurriculum, fixtureLessons } from './render-app.tsx';

const now = new Date('2026-01-31T09:30:00.000Z');
const later = (days: number) => new Date(now.getTime() + days * 86_400_000);
const { lessons } = fixtureCurriculum;
const lesson = lessons.find(({ id }) => id === 'lesson.adding')!;
const file = fixtureLessons.find(({ id }) => id === lesson.id)!;
const finished = finishLesson(newProgress(now), file, now);
const daysUntilDue = (progress: typeof finished, from: Date) =>
  Math.round((Date.parse(cardOf(progress, lesson)!.due) - from.getTime()) / 86_400_000);

test('nothing comes back before a lesson is finished, and not on the same day', () => {
  expect(dueReviews(newProgress(now), lessons, later(100))).toEqual([]);
  expect(nextReviewAt(newProgress(now), lessons)).toBeNull();
  expect(dueReviews(finished, lessons, now)).toEqual([]);
  expect(daysUntilDue(finished, now)).toBe(3);
  expect(dueReviews(finished, lessons, later(3)).map(due => due.lesson)).toEqual([lesson]);
});

test('a right answer makes the break longer, a wrong one makes it short again', () => {
  const right = recordReview(finished, lesson, true, later(3));
  expect(daysUntilDue(right, later(3))).toBeGreaterThan(7);
  const wrong = recordReview(right, lesson, false, later(20));
  expect(daysUntilDue(wrong, later(20))).toBeLessThan(5);
  expect(wrong.reviews).toHaveLength(1);
  expect(right.xp - finished.xp).toBe(2);
  expect(wrong.xp).toBe(right.xp);
  expect(right.streak.daysLearned).toBe(2);
});

test('a wrong answer never takes back a finished lesson', () => {
  expect(recordReview(finished, lesson, false, later(3)).nodes).toEqual(finished.nodes);
});

test('each review asks another question of the lesson, and never a story', () => {
  const questions = file.steps.filter(({ type }) => type !== 'story').length;
  const seen = new Set<string>();
  for (let reps = 1; reps <= questions; reps++) {
    const step = reviewStep(file, { ...cardOf(finished, lesson)!, reps });
    expect(step.type).not.toBe('story');
    seen.add(step.id);
  }
  expect(seen.size).toBeGreaterThan(1);
});

test('a round is short, and starts with what has waited longest', () => {
  const many = Array.from({ length: ROUND + 4 }, (_, n) => ({ ...lesson, id: `lesson.n${n}` as const, nodeId: `node.n${n}` as const }));
  const node = finished.nodes[lesson.nodeId]!;
  const progress = {
    ...finished,
    nodes: Object.fromEntries(many.map(({ nodeId }, n) => [nodeId, { ...node, completedAt: later(-n).toISOString() }])),
  };
  const round = dueReviews(progress, many, later(30));
  expect(round).toHaveLength(ROUND);
  expect(round[0]!.lesson).toBe(many.at(-1));
});

test('the cards survive a backup', () => {
  const progress = recordReview(finished, lesson, true, later(3));
  expect(importProgress(exportProgress(progress, now), now)).toMatchObject({ ok: true, progress });
});

test('a card that cannot be right starts again, and never blocks saving', () => {
  const good = cardOf(finished, lesson)!;
  for (const damage of [{ stability: 0 }, { difficulty: 0 }, { last_review: later(900).toISOString(), due: later(1000).toISOString() }]) {
    const damaged = { ...finished, reviews: [{ subject: { kind: 'lesson' as const, lessonId: lesson.id }, card: { ...good, ...damage } }] };
    expect(dueReviews(damaged, lessons, later(3))).toHaveLength(1);
    expect(daysUntilDue(recordReview(damaged, lesson, true, later(3)), later(3))).toBe(3);
  }
});

test('an answered question is not asked again in the same round', () => {
  expect(dueReviews(recordReview(finished, lesson, false, later(3)), lessons, new Date(later(3).getTime() - 60_000))).toEqual([]);
});
