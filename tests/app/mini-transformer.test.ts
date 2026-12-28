import { expect, test } from 'vitest';
import type { Lesson, MiniTable, MiniToken } from '../../src/contracts/curriculum.ts';
import { TOKENS, traceMini, WEIGHTS } from '../../src/services/mini-transformer.ts';
import reference from '../fixtures/mini-transformer.json' with { type: 'json' };

const chances = (...text: MiniToken[]) => Object.fromEntries(TOKENS.map((token, i) => [token, traceMini(text).next.rows[i]![0]!]));
const best = (...text: MiniToken[]) => Object.entries(chances(...text)).sort(([, a], [, b]) => b - a).map(([token]) => token);

/** The reference comes from a second program, written with numpy and not with this code. */
test.each(reference)('every table of $text is the same as in the reference', ({ text, unmasked, tables }) => {
  const trace = traceMini(text as MiniToken[], { unmasked });
  for (const [name, rows] of Object.entries<number[][]>(tables as Record<string, number[][]>)) {
    const mine = trace[name as MiniTable].rows;
    expect(mine.length, name).toBe(rows.length);
    rows.forEach((row, i) => row.forEach((entry, j) => expect(mine[i]![j], `${name} ${i} ${j}`).toBeCloseTo(entry, 6)));
  }
});

test('it has learned its small language', () => {
  for (const [one, other] of [['Mia', 'Tom'], ['Tom', 'Mia']] as const) {
    expect(best(one).slice(0, 2).sort()).toEqual(['calls', 'helps']);
    for (const verb of ['calls', 'helps'] as const) {
      expect(best(one, verb)[0]).toBe(other);
      expect(best(one, verb, other)[0]).toBe('.');
    }
  }
});

test('shares and chances make one whole, and a rescaled row has the mean 0 and the variance 1', () => {
  const trace = traceMini(['Tom', 'helps', 'Mia']);
  const total = (row: readonly number[]) => row.reduce((sum, entry) => sum + entry, 0);
  for (const name of ['a1', 'a2', 'p'] as const) for (const row of trace[name].rows) expect(total(row)).toBeCloseTo(1, 9);
  for (const name of ['normed', 'y'] as const) {
    for (const row of trace[name].rows) {
      expect(total(row)).toBeCloseTo(0, 9);
      expect(total(row.map(entry => entry ** 2)) / row.length).toBeCloseTo(1, 4);
    }
  }
});

test('with the mask, a later token changes nothing before it', () => {
  const [short, long] = [traceMini(['Mia', 'calls']), traceMini(['Mia', 'calls', 'Tom'])];
  expect(long.p.rows.slice(0, 2)).toEqual(short.p.rows);
  expect(long.a1.rows[0]).toEqual([1, 0, 0]);
  expect(traceMini(['Mia', 'calls', 'Tom'], { unmasked: true }).p.rows[0]).not.toEqual(short.p.rows[0]);
});

test('it has the number of weights that the lessons name', () => {
  expect(Object.values(WEIGHTS).flat(2)).toHaveLength(146);
});

test('an entry is explained with the numbers that it was made of', () => {
  const trace = traceMini(['Mia', 'calls', 'Tom']);
  expect(trace.s1.how!(1, 0)).toBe('2 \\cdot 2 + 0 \\cdot 0 + 0 \\cdot 0 + (-2) \\cdot (-1) = 6');
  expect(trace.d1.how!(1, 0)).toBe('\\frac{6}{\\sqrt{4}} = 3');
  expect(trace.a1.how!(1, 0)).toBe('\\frac{e^{3}}{e^{3} + e^{0} + e^{-\\infty}} \\approx 0.95');
  expect(trace.normed.how!(0, 0)).toBe('\\frac{4 - 0.5}{2.06} \\approx 1.7');
  expect(trace.x.how!(0, 3)).toBe('0 + (-1) = -1');
});

test('the loss is the surprise about the token that really comes next', () => {
  const { p, loss } = traceMini(['Mia', 'calls', 'Tom']);
  [p.rows[0]![2]!, p.rows[1]![1]!, p.rows[2]![4]!].forEach((chance, i) => expect(loss.rows[i]![0]).toBeCloseTo(-Math.log(chance), 9));
});

const lessons = Object.values(import.meta.glob<Lesson>('../../src/content/lessons/attention/*.json', { eager: true, import: 'default' }));
const pictures = lessons.flatMap(({ id, steps }) =>
  steps.flatMap(({ id: step, visual }) => (visual?.kind === 'mini-transformer' ? [[`${id} ${step}`, visual] as const] : [])),
);
const said = (value: number) => {
  const digits = `${Math.abs(Number(value.toFixed(2)))}`;
  return Number.isFinite(value) ? `${value < 0 && digits !== '0' ? 'minus ' : ''}${digits}` : 'minus infinity';
};

test.each(pictures)('the description of %s has the numbers of the picture', (_, visual) => {
  const texts = visual.texts.map(text => text.filter(token => token !== undefined));
  for (const text of texts) {
    const trace = traceMini(text, visual);
    for (const name of visual.tables) {
      for (const row of trace[name].rows) expect(visual.altText).toContain(`: ${row.map(said).join(', ')}.`);
    }
  }
});
