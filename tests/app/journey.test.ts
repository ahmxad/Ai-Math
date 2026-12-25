import { expect, test } from 'vitest';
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

test('a finished or started lesson says so, also before the chosen start', () => {
  const answered = recordAnswer(empty, file(0), { stepId: 'step.mcq', correct: true, tries: 1 }, now);
  expect(states(startAt(answered, lessons[2]!.nodeId, now))).toEqual(['started', 'skipped', 'open']);
  expect(states(startAt(finishLesson(answered, file(0), now), lessons[2]!.nodeId, now))[0]).toBe('done');
});

test('a start that a later version does not know is the same as none', () => {
  expect(nextLesson(startAt(empty, 'node.gone', now), fixtureCurriculum)).toBe(lessons[0]);
  expect(states(startAt(empty, 'node.gone', now))).toEqual(['open', 'open', 'open']);
});
