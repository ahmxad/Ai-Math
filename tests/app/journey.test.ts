import { expect, test } from 'vitest';
import { curriculum } from '../../src/services/content.ts';
import { doneIn, lessonState, nextLesson } from '../../src/services/journey.ts';
import { finishLesson, newProgress, recordAnswer, startAt } from '../../src/services/progress.ts';
import { fixtureCurriculum, fixtureLessons } from './render-app.tsx';

const now = new Date('2026-01-31T09:30:00.000Z');
const { lessons } = fixtureCurriculum;
const empty = newProgress(now);
const file = (index: number) => fixtureLessons.find(({ id }) => id === lessons[index]!.id)!;
const states = (progress: typeof empty) => lessons.map(lesson => lessonState(progress, lessons, lesson));

test('without a chosen start, the first unfinished lesson is next', () => {
  expect(nextLesson(empty, fixtureCurriculum)).toBe(lessons[0]);
  expect(nextLesson(finishLesson(empty, file(0), now), fixtureCurriculum)).toBe(lessons[1]);
  expect(states(empty)).toEqual(['open', 'open', 'open']);
});

test('a chosen start skips what is before it, and those lessons come at the very end', () => {
  let progress = startAt(empty, lessons[1]!.nodeId, now);
  expect(states(progress)).toEqual(['skipped', 'open', 'open']);
  expect(nextLesson(progress, fixtureCurriculum)).toBe(lessons[1]);
  progress = finishLesson(finishLesson(progress, file(1), now), file(2), now);
  expect(nextLesson(progress, fixtureCurriculum)).toBe(lessons[0]);
  progress = finishLesson(progress, file(0), now);
  expect(nextLesson(progress, fixtureCurriculum)).toBeUndefined();
  expect(doneIn(progress, { lessons })).toBe(3);
});

test('at the end of a lesson the course goes on from there, and only at its end back to what is missing', () => {
  const [one, two, three] = lessons;
  expect(nextLesson(finishLesson(empty, file(1), now), fixtureCurriculum, two!.id)).toBe(three);
  expect(nextLesson(finishLesson(empty, file(2), now), fixtureCurriculum, three!.id)).toBe(one);
  // A repeated lesson, with the next one finished too.
  expect(nextLesson(finishLesson(finishLesson(empty, file(0), now), file(1), now), fixtureCurriculum, one!.id)).toBe(three);
});

test('a finished or started lesson says so, also before the chosen start', () => {
  const answered = recordAnswer(empty, file(0), { stepId: 'step.mcq', correct: true, tries: 1 }, now);
  expect(states(startAt(answered, lessons[2]!.nodeId, now))).toEqual(['started', 'skipped', 'open']);
  expect(states(startAt(finishLesson(answered, file(0), now), lessons[2]!.nodeId, now))[0]).toBe('done');
});

test('a start that a later version does not know is the same as none', () => {
  expect(nextLesson(startAt(empty, 'node.gone', now), fixtureCurriculum)).toBe(lessons[0]);
  expect(states(startAt(empty, 'node.gone', now))).toEqual(['open', 'open', 'open']);
});

test('in the real course, the first unfinished lesson is always next, whatever is finished', () => {
  const all = curriculum.lessons;
  const finished = (indexes: readonly number[]): typeof empty => ({
    ...empty,
    nodes: Object.fromEntries(indexes.map(index => [all[index]!.nodeId, { status: 'completed', mastery: 'learning', attemptCount: 1, bestScore: 1, completedAt: null, lastPractisedAt: null }])),
  });
  // With nothing finished, it is the first lesson of all, also on the way to every goal.
  expect(doneIn(empty, curriculum)).toBe(0);
  for (const goalId of [null, ...curriculum.map.goals.map(({ id }) => id)]) expect(nextLesson({ ...empty, goalId }, curriculum)).toBe(all[0]);
  // One after the other.
  for (let count = 0; count < all.length; count++) expect(nextLesson(finished(all.map((_, index) => index).slice(0, count)), curriculum)).toBe(all[count]);
  // Lessons that were finished further on change nothing.
  expect(nextLesson(finished([1, 2, 7]), curriculum)).toBe(all[0]);
  expect(nextLesson(finished([0, 2, 7]), curriculum)).toBe(all[1]);
  // Somebody who opens a lesson far ahead stays there.
  expect(nextLesson(finished([150]), curriculum, all[150]!.id)).toBe(all[151]);
});
