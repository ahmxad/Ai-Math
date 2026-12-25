import { readFileSync } from 'node:fs';
import { expect, test } from 'vitest';
import { judge, sheet, partsFor, unreviewed, warnings, type Review } from '../../scripts/gate.ts';
import type { Lesson, SymbolEntry } from '../../src/contracts/curriculum.ts';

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
  expect(blind).not.toMatch(/RIGHT|Hint:|After an answer|You can now/);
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

test('a lesson needs all three reviewers, again after any change, and no open High finding', () => {
  const one = { ...lesson, steps: [step('mcq')], introducesSymbolId: null } as unknown as Lesson;
  const { id } = one.steps[0]!;
  const slug = one.id.replace('lesson.', '');
  const review = (reviewer: 'solver' | 'examiner' | 'beginner', result: string, of = one): Review => ({
    date: '2026-01-31',
    commit: 'abc1234',
    reviewer,
    found: '',
    lessons: { [slug]: Object.fromEntries(partsFor(reviewer, of, []).map(part => [part.id, { version: part.version, result }])) },
  });
  const missing = (reviews: Review[], of = one) => unreviewed([of], reviews, []);
  const all = [review('solver', 'good'), review('examiner', 'low'), review('beginner', 'medium')];
  expect(missing(all)).toEqual([]);
  expect(missing([all[0]!, all[2]!])).toEqual([expect.stringContaining('no examiner has read it')]);

  const changed = { ...one, steps: [{ ...one.steps[0]!, whyCorrect: 'Changed.' }] } as unknown as Lesson;
  const isChanged = ['solver', 'examiner', 'beginner'].map(name => expect.stringContaining(`${id}): changed since the last ${name} read it in abc1234`));
  expect(missing(all, changed)).toEqual(isChanged);
  expect(missing([...all, ...(['solver', 'examiner', 'beginner'] as const).map(name => review(name, 'good', changed))], changed)).toEqual([]);

  for (const result of ['high', 'critical', 'hihg']) {
    expect(missing([...all, review('examiner', result)])).toEqual([expect.stringContaining(`left a finding: ${result}`)]);
  }
  expect(missing([...all, review('examiner', 'high'), review('examiner', 'good')])).toEqual([]);
});

test('the beginner must read every change of wording, also in a story, on the last page and in the help for a new symbol', () => {
  const story = { ...step('story'), body: ['Changed.'] };
  const symbol = { id: 'symbol.plus', plainMeaning: 'Together.' } as unknown as SymbolEntry;
  const one = { ...lesson, steps: [step('story')], introducesSymbolId: symbol.id } as unknown as Lesson;
  const lessons = { [one.id.replace('lesson.', '')]: Object.fromEntries(partsFor('beginner', one, [symbol]).map(({ id, version }) => [id, { version, result: 'good' }])) };
  const missing = (of: Lesson, help = symbol) => unreviewed([of], [{ date: '', commit: 'abc1234', reviewer: 'beginner', found: '', lessons }], [help]);
  expect(missing(one)).toEqual([]);
  expect(missing({ ...one, steps: [story] } as unknown as Lesson)).toEqual([expect.stringContaining(`${story.id}): changed since`)]);
  const page = [expect.stringContaining('last page or new symbol: changed since')];
  expect(missing({ ...one, metadata: { ...one.metadata, title: 'Changed' } })).toEqual(page);
  expect(missing(one, { ...symbol, plainMeaning: 'Changed.' })).toEqual(page);
});

test('the order of the files does not change what a beginner has read', () => {
  const symbol = (id: string) => ({ id }) as unknown as SymbolEntry; // Only the ids matter here.
  const named = { ...lesson, namesSymbolIds: ['symbol.b', 'symbol.a'] } as Lesson;
  const files = [symbol('symbol.a'), symbol('symbol.b')];
  expect(partsFor('beginner', named, files)).toEqual(partsFor('beginner', named, files.toReversed()));
});
