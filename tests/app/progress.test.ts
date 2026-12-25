import { flush } from 'solid-js';
import { expect, test } from 'vitest';
import type { Lesson } from '../../src/contracts/curriculum.ts';
import type { LearnerProgress } from '../../src/contracts/progress.ts';
import { finishLesson, newProgress, recordAnswer, resumeIndex, unfinishedAttempt } from '../../src/services/progress.ts';
import { createProgressState, type ProgressChange } from '../../src/state/progress.ts';
import adding from '../fixtures/content/valid/lessons/adding.json' with { type: 'json' };

const lesson = adding as unknown as Lesson; // JSON widens literals; the content validator checks this file.
const at = (minute: number) => new Date(Date.UTC(2026, 0, 31, 9, minute));
const start = newProgress(at(0));
const right = { stepId: 'step.mcq', correct: true, tries: 1 } as const;
const missed = { stepId: 'step.idea', correct: false, tries: 3 } as const;

test('a lesson resumes after the last answered step', () => {
  expect(resumeIndex(start, lesson)).toBe(0);
  const one = recordAnswer(start, lesson, right, at(1));
  expect(lesson.steps[resumeIndex(one, lesson)]?.id).toBe('step.idea');
  expect(one.nodes['node.adding']).toMatchObject({ status: 'in-progress', attemptCount: 1 });
});

test('a lesson closed on its last answer reopens on the last step, not past the end', () => {
  const last = recordAnswer(start, lesson, { stepId: 'step.spot', correct: true, tries: 1 }, at(1));
  expect(resumeIndex(last, lesson)).toBe(lesson.steps.length - 1);
});

test('answering a step again keeps the first result', () => {
  const once = recordAnswer(start, lesson, missed, at(1));
  const twice = recordAnswer(once, lesson, { ...missed, correct: true, tries: 1 }, at(2));
  expect(unfinishedAttempt(twice, lesson.id)?.answers).toEqual([missed]);
});

test('finishing scores the attempt and a worse repeat does not lower the best score', () => {
  const first = finishLesson(recordAnswer(recordAnswer(start, lesson, right, at(1)), lesson, missed, at(2)), lesson, at(3));
  expect(first.attempts).toHaveLength(1);
  expect(first.attempts[0]).toMatchObject({ score: 0.5, finishedAt: at(3).toISOString() });

  const second = finishLesson(recordAnswer(first, lesson, missed, at(10)), lesson, at(11));
  expect(second.attempts.map(({ score }) => score)).toEqual([0.5, 0]);
  expect(second.nodes['node.adding']).toMatchObject({
    status: 'completed',
    attemptCount: 2,
    bestScore: 0.5,
    completedAt: at(3).toISOString(),
    lastPractisedAt: at(11).toISOString(),
  });
});

test('changes that could not be saved are kept, reported, and saved with the next one', async () => {
  let stored: LearnerProgress = start;
  let diskFull = true;
  const change = async (change: ProgressChange) => {
    if (diskFull) throw new Error('QuotaExceededError');
    stored = change(stored);
  };
  const state = createProgressState(start, { load: async () => stored, change, reset: async () => {} });

  expect(await state.change(progress => recordAnswer(progress, lesson, right, at(1)))).toBe(false);
  flush();
  expect(state.unsaved()).toBe(true);
  expect(resumeIndex(state.progress(), lesson)).toBe(2);
  expect(stored).toBe(start);

  // Reading again must not lose what is only in this page.
  expect(resumeIndex(await state.refresh(), lesson)).toBe(2);

  diskFull = false;
  expect(await state.change(progress => recordAnswer(progress, lesson, missed, at(2)))).toBe(true);
  flush();
  expect(state.unsaved()).toBe(false);
  expect(stored).toEqual(state.progress());
  expect(unfinishedAttempt(stored, lesson.id)?.answers).toEqual([right, missed]);
});

test('after a reset in another tab, an answer that was never saved does not come back', async () => {
  let stored: LearnerProgress = finishLesson(start, lesson, at(1));
  let diskFull = true;
  const state = createProgressState(stored, {
    load: async () => stored,
    change: async change => {
      if (diskFull) throw new Error('QuotaExceededError');
      stored = change(stored);
    },
    reset: async () => {},
  });
  await state.change(progress => recordAnswer(progress, lesson, right, at(2)));
  stored = start;
  await state.forget();
  flush();
  expect(state.unsaved()).toBe(false);
  expect(state.progress()).toBe(start);
  // The next answer is a new one, and only that is saved.
  diskFull = false;
  await state.change(progress => recordAnswer(progress, lesson, missed, at(3)));
  expect(stored.attempts).toHaveLength(1);
  expect(stored.attempts[0]!.answers).toEqual([missed]);
});
