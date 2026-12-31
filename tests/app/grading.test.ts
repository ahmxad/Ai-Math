import { expect, test } from 'vitest';
import type { Lesson, LessonStep, LessonStepType, MistakeFeedback } from '../../src/contracts/curriculum.ts';
import {
  gradeMcq,
  gradeNumber,
  gradePair,
  gradeSlider,
  gradeSpotError,
  gradeTapBuild,
} from '../../src/services/grading.ts';
import adding from '../fixtures/content/valid/lessons/adding.json' with { type: 'json' };

const lesson = adding as unknown as Lesson; // JSON widens literals; the content validator checks this file.
const step = <T extends LessonStepType>(type: T) =>
  lesson.steps.find(candidate => candidate.type === type) as Extract<LessonStep, { type: T }>;

const feedback = (explanation: string): MistakeFeedback => ({ explanation, misconception: '', hint: '' });
const specific = feedback('specific');
const fallback = feedback('fallback');

test('mcq: the right choice passes, a wrong one gives its own feedback', () => {
  expect(gradeMcq(step('mcq'), 'a')).toEqual({ correct: true });
  expect(gradeMcq(step('mcq'), 'b')).toMatchObject({ feedback: { hint: 'Count the jumps.' } });
});

test('tap-build: every listed order passes, known mistakes differ from unknown ones', () => {
  const build = { ...step('tap-build'), fallbackFeedback: fallback };
  const known = { ...build, mistakes: [{ order: ['plus', 'one', 'two', 'is'], feedback: specific }] };
  expect(gradeTapBuild(known, ['one', 'plus', 'two', 'is']).correct).toBe(true);
  expect(gradeTapBuild(known, ['two', 'plus', 'one', 'is']).correct).toBe(true);
  expect(gradeTapBuild(known, ['plus', 'one', 'two', 'is'])).toEqual({ correct: false, feedback: specific });
  expect(gradeTapBuild(known, ['one', 'plus'])).toEqual({ correct: false, feedback: fallback });
});

test('match-pairs: a listed mix-up has its own feedback, in that direction only', () => {
  const match = {
    ...step('match-pairs'),
    fallbackFeedback: fallback,
    mistakes: [{ leftPairId: 'a', rightPairId: 'b', feedback: specific }],
  };
  expect(gradePair(match, 'a', 'a').correct).toBe(true);
  expect(gradePair(match, 'a', 'b')).toEqual({ correct: false, feedback: specific });
  expect(gradePair(match, 'b', 'a')).toEqual({ correct: false, feedback: fallback });
});

test('fill-number: exact by default, within the tolerance when there is one', () => {
  const fill = {
    ...step('fill-number'),
    fallbackFeedback: fallback,
    mistakes: [{ value: { op: 'rat', num: 6, den: 1 }, feedback: specific }],
  } as const;
  expect(gradeNumber(fill, 5).correct).toBe(true);
  expect(gradeNumber(fill, 5.01)).toEqual({ correct: false, feedback: fallback });
  expect(gradeNumber(fill, 6)).toEqual({ correct: false, feedback: specific });

  const third = { ...fill, answer: { op: 'rat', num: 1, den: 3 }, tolerance: { op: 'rat', num: 1, den: 100 } } as const;
  expect(gradeNumber(third, 0.33).correct).toBe(true);
  expect(gradeNumber(third, 0.3).correct).toBe(false);
});

test('fill-number: a mistake without an end as a decimal is recognised from two decimals on, but the answer stays exact', () => {
  const fill = {
    ...step('fill-number'),
    notation: 'decimal',
    answer: { op: 'rat', num: 3, den: 4 },
    fallbackFeedback: fallback,
    mistakes: [{ value: { op: 'rat', num: 2, den: 3 }, feedback: specific }],
  } as const;
  for (const typed of [0.67, 0.66, 0.667]) expect(gradeNumber(fill, typed)).toEqual({ correct: false, feedback: specific });
  for (const typed of [0.7, 0.68, 0.65, 0.76]) expect(gradeNumber(fill, typed)).toEqual({ correct: false, feedback: fallback });
});

test('slider-lab: all targets must be reached together, and known wrong positions have their own feedback', () => {
  const goal = step('slider-lab').goal!;
  const [target] = goal.targets;
  const two = {
    ...goal,
    targets: [target, { ...target, parameterId: 'y' }],
    mistakes: [{ values: { x: { op: 'rat', num: 1, den: 1 } }, feedback: specific }],
    fallbackFeedback: fallback,
  } as const;
  expect(gradeSlider(two, { x: 3, y: 3 }).correct).toBe(true);
  expect(gradeSlider(two, { x: 3, y: 4 })).toEqual({ correct: false, feedback: fallback });
  expect(gradeSlider(two, { x: 1, y: 3 })).toEqual({ correct: false, feedback: specific });
});

test('spot-error: only the wrong line passes', () => {
  expect(gradeSpotError(step('spot-error'), 'two').correct).toBe(true);
  expect(gradeSpotError(step('spot-error'), 'one').correct).toBe(false);
});
