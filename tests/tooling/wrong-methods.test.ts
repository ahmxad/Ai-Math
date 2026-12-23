import { readFileSync } from 'node:fs';
import { expect, test } from 'vitest';
import type { Expr, Lesson, LessonStep } from '../../src/contracts/curriculum.ts';
import { problems, shownBefore, slips } from '../../scripts/wrong-methods.ts';
import { evaluate } from '../../src/services/math.ts';

const n = (num: number): Expr => ({ op: 'rat', num, den: 1 });
const results = (expr: Expr) => slips(expr).map(([, changed]) => evaluate(changed));

test('finds the typical slips in a calculation', () => {
  // 3 · 2 + 4 = 10. Adds: 9. Forgets a part: 6, 4. Adds first: 18.
  expect(results({ op: 'add', args: [{ op: 'mul', args: [n(3), n(2)] }, n(4)] })).toEqual(expect.arrayContaining([9, 6, 4, 18]));
  // (-3)^2 = 9. Loses the minus after the power: -9. Multiplies: -6.
  expect(results({ op: 'pow', base: n(-3), exponent: n(2) })).toEqual(expect.arrayContaining([-9, -6]));
});

const path = 'src/content/lessons/numbers/brackets-first.json';
const lesson = JSON.parse(readFileSync(path, 'utf8')) as Lesson;
const step = lesson.steps.find(({ id }) => id === 'step.three-times')!;
const only = (changes: object) => ({ ...lesson, steps: [{ ...step, ...changes }] }) as Lesson;
const two = { methods: [{ method: 'multiplies first', answer: '7' }, { method: 'adds all three', answer: '8' }] };

test('a question whose wrong methods all fail passes', () => {
  expect(problems(only({}), { 'step.three-times': two })).toEqual([]);
});

test('reports a slip that gives the right answer, and wants a reason for an exception that is needed', () => {
  // 3 · (2 + 2) = 12, and so is 3 · 2 · 2.
  const check = { kind: 'numeric', expression: { op: 'mul', args: [n(3), { op: 'add', args: [n(2), n(2)] }] }, expected: n(12) };
  const bad = only({ prompt: 'What is $3 \\cdot (2 + 2)$?', answer: n(12), check });
  const slip = 'multiplies instead of adding';
  expect(problems(bad, { 'step.three-times': two })).toEqual([`step.three-times: a slip gives the right answer 12: ${slip}`]);
  expect(problems(bad, { 'step.three-times': { ...two, exceptions: [{ slip, reason: 'For the test' }] } })).toEqual([]);
});

test('reports a listed method that is right, a missing list, and an exception that is not needed', () => {
  const [first] = two.methods;
  const right = { methods: [first!, { method: 'counts dots', answer: '15' }], exceptions: [{ slip: 'dreams', reason: 'None' }] };
  expect(problems(only({}), { 'step.three-times': right })).toEqual([
    'step.three-times: a wrong method gives the right answer: counts dots',
    'step.three-times: the exception "dreams" is not needed',
  ]);
  expect(problems(only({}), {})).toEqual(['step.three-times: fewer than two wrong methods are listed']);
});

test('finds the results that the step before shows, and only those', () => {
  const story = { type: 'story', latex: '10 - 6 + 2 = 6, \\quad x = 3x', body: ['$2 \\cdot 4$ is $8$, and $2 - 6$ is $-4$.', 'The input is $-1 + 3$.'] };
  expect(shownBefore(story as unknown as LessonStep)).toEqual([6, 8, -4]);
  expect(shownBefore({ type: 'fill-number', answer: n(5) } as unknown as LessonStep)).toEqual([5]);
  expect(shownBefore(undefined)).toEqual([]);
  // A question right after a story that ends with its answer.
  const after = { ...only({}), steps: [{ id: 'step.story', type: 'story', latex: '4 + 3 = 7', body: [] }, step] } as unknown as Lesson;
  expect(problems({ ...after, steps: [after.steps[0]!, { ...step, answer: n(7) } as LessonStep] }, { 'step.three-times': { methods: [{ method: 'a', answer: '8' }, { method: 'b', answer: '9' }] } })).toContain(
    'step.three-times: a slip gives the right answer 7: repeats a result of the step before',
  );
});
