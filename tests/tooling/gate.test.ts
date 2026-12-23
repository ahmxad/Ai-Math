import { readFileSync } from 'node:fs';
import { expect, test } from 'vitest';
import { judge, sheet, warnings } from '../../scripts/gate.ts';
import type { Lesson } from '../../src/contracts/curriculum.ts';

const lesson: Lesson = JSON.parse(readFileSync('tests/fixtures/content/valid/lessons/adding.json', 'utf8'));
const step = (type: string) => lesson.steps.find(step => step.type === type)!;
/** All orders of the numbers 1 to n, and all their beginnings. */
const orders = (n: number, taken: number[] = []): number[][] => [
  taken,
  ...Array.from({ length: n }, (_, i) => i + 1).filter(i => !taken.includes(i)).flatMap(i => orders(n, [...taken, i])),
];

test('the sheet of the solver holds no answer and no feedback', () => {
  const blind = sheet(lesson, [], false);
  const full = sheet(lesson, [], true);
  for (const step of lesson.steps) {
    expect(blind).toContain(step.prompt);
    if ('whyCorrect' in step) {
      expect(blind).not.toContain(step.whyCorrect);
      expect(full).toContain(step.whyCorrect);
    }
  }
  expect(blind).not.toMatch(/RIGHT|easy mix-up|Try this|You can now/);
});

test('exactly the right answers pass', () => {
  const passing = (type: string, answers: unknown[]) => answers.filter(answer => judge(step(type), answer) === null).length;
  const mcq = step('mcq') as Extract<Lesson['steps'][number], { type: 'mcq' }>;
  const build = step('tap-build') as Extract<Lesson['steps'][number], { type: 'tap-build' }>;
  expect(passing('mcq', mcq.choices.map((_, i) => 'ABCDEFG'[i]))).toBe(1);
  expect(passing('tap-build', orders(build.tokens.length))).toBe(build.answers.length);
  expect(passing('match-pairs', [['A', 'B'], ['B', 'A']])).toBe(1);
});

test('a missing or unreadable answer counts as wrong', () => {
  for (const step of lesson.steps) {
    if (step.type === 'story' || (step.type === 'slider-lab' && !step.goal)) continue;
    for (const answer of [undefined, null, {}, 'Z', 99]) expect(judge(step, answer), step.id).toEqual(expect.any(String));
  }
});

test('long sentences and guessable choices are pointed out', () => {
  const long = { ...lesson, steps: [{ ...lesson.steps[0], prompt: 'word '.repeat(21).trim() }] } as unknown as Lesson;
  expect(warnings(long)).toEqual([expect.stringContaining('21 words'), 'fewer than four questions']);
});
