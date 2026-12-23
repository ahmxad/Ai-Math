import { readFileSync } from 'node:fs';
import { expect, test } from 'vitest';
import { judge, sheet, unreviewed, versionOf, warnings, type Review } from '../../scripts/gate.ts';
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

test('a question needs a solver and an examiner, again after any change, and no open High finding', () => {
  const one = { ...lesson, steps: [step('mcq')] } as unknown as Lesson;
  const { id } = one.steps[0]!;
  const review = (reviewer: string, result: string, of = one): Review => ({
    date: '2026-01-31',
    commit: 'abc1234',
    reviewer,
    found: '',
    lessons: { [one.id.replace('lesson.', '')]: { [id]: { version: versionOf(of.steps[0]!), result } } },
  });
  const both = [review('solver', 'good'), review('examiner', 'low')];
  expect(unreviewed([one], both)).toEqual([]);
  expect(unreviewed([one], [both[0]!, review('beginner', 'good')])).toEqual([expect.stringContaining('no examiner has read it')]);

  const changed = { ...one, steps: [{ ...one.steps[0]!, whyCorrect: 'Changed.' }] } as unknown as Lesson;
  const isChanged = ['solver', 'examiner'].map(name => expect.stringContaining(`changed since the last ${name} read it in abc1234`));
  expect(unreviewed([changed], both)).toEqual(isChanged);
  expect(unreviewed([changed], [...both, review('solver', 'good', changed), review('examiner', 'good', changed)])).toEqual([]);

  for (const result of ['high', 'critical', 'hihg']) {
    expect(unreviewed([one], [...both, review('examiner', result)])).toEqual([expect.stringContaining(`left a finding: ${result}`)]);
  }
  expect(unreviewed([one], [...both, review('examiner', 'high'), review('examiner', 'good')])).toEqual([]);
});
