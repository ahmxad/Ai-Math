import { expect, test } from 'vitest';
import type { Expr, FillNumberStep, Lesson } from '../../src/contracts/curriculum.ts';
import { walkInWords, walkOf } from '../../src/services/light-walk.ts';
import { evaluate } from '../../src/services/math.ts';

const rat = (num: number, den = 1): Expr => ({ op: 'rat', num, den });
const mul = (a: number, b: number): Expr => ({ op: 'mul', args: [rat(a), rat(b)] });

test('[2, −1, 4] · [3, 5, −2] goes right, then left past zero, and ends at −7', () => {
  const walk = walkOf({ op: 'add', args: [mul(2, 3), mul(-1, 5), mul(4, -2)] }, [19, 9, 1])!;
  expect(walk.parts.map(({ rod, count, from, to }) => [rod, count, from, to])).toEqual([
    // Two groups of 3, as in the first lessons. Then five times −1, and four times −2.
    [3, 2, 0, 6],
    [-1, 5, 6, 1],
    [-2, 4, 1, -7],
  ]);
  expect(walk.parts.map(({ written }) => written)).toEqual(['2 · 3', '−1 · 5', '4 · (−2)']);
  expect([walk.min, walk.max]).toEqual([-9, 21]);
});

test('the words say what is drawn, and before the end only the next part', () => {
  const walk = walkOf({ op: 'add', args: [mul(2, 5), mul(-3, 2), rat(7)] })!;
  expect(walkInWords(walk, 1)).toBe('2 · 5: the shadow goes to 10. Now −3 · 2.');
  expect(walkInWords(walk, 2)).toBe('−3 · 2: the shadow goes to 4. Now 7.');
  expect(walkInWords(walk, 3)).toBe('The shadows go to 10, back to 4, on to 11. There they end.');
});

test('two numbers below zero lead to the right', () => {
  const [part] = walkOf({ op: 'add', args: [mul(-3, -2), mul(1, 1)] })!.parts;
  expect(part).toMatchObject({ rod: 2, count: 3, from: 0, to: 6, written: '−3 · (−2)' });
});

test('a bias is one rod, and other calculations have no walk', () => {
  expect(walkOf({ op: 'add', args: [mul(2, 5), mul(-3, 2), rat(7)] })!.parts.at(-1)).toMatchObject({ rod: 7, count: 1, to: 11 });
  expect(walkOf(mul(3, 4))).toBeNull();
  expect(walkOf({ op: 'add', args: [rat(3), rat(4)] })).toBeNull();
  expect(walkOf({ op: 'add', args: [mul(3, 4), { op: 'mul', args: [rat(1, 2), rat(4)] }] })).toBeNull();
  expect(walkOf({ op: 'add', args: [mul(10, 40), mul(40, 10)] })).toBeNull();
});

test('in every lesson of the course, the shadow ends at the proved answer', () => {
  const lessons = import.meta.glob<Lesson>('../../src/content/lessons/**/*.json', { eager: true, import: 'default' });
  const walks = Object.values(lessons)
    .flatMap(({ steps }) => steps)
    .filter((step): step is FillNumberStep => step.type === 'fill-number')
    .flatMap(step => {
      const walk = step.check.kind === 'numeric' && walkOf(step.check.expression, step.mistakes.map(({ value }) => evaluate(value)));
      return walk ? [[walk.parts.at(-1)!.to, evaluate(step.answer)]] : [];
    });
  expect(walks.length).toBeGreaterThan(15);
  for (const [end, answer] of walks) expect(end).toBe(answer);
});
