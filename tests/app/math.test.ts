import { expect, test } from 'vitest';
import type { Expr } from '../../src/contracts/curriculum.ts';
import { evaluate, formatNumber, parseNumber, slopeAt, variablesIn } from '../../src/services/math.ts';

const n = (num: number, den = 1): Expr => ({ op: 'rat', num, den });
const x: Expr = { op: 'var', name: 'x' };
const square: Expr = { op: 'pow', base: x, exponent: n(2) };

test('expressions evaluate to the value worked out by hand', () => {
  const cases: [Expr, number][] = [
    [{ op: 'add', args: [n(1, 2), n(1, 4), n(1)] }, 1.75],
    [{ op: 'sub', left: n(2), right: n(5) }, -3],
    [{ op: 'mul', args: [n(2), n(3), n(4)] }, 24],
    [{ op: 'div', left: n(1), right: n(8) }, 0.125],
    [{ op: 'neg', arg: square }, -9],
    [{ op: 'max', args: [n(2), x] }, 3],
    [{ op: 'min', args: [n(2), x] }, 2],
    [{ op: 'sqrt', arg: n(49) }, 7],
    [{ op: 'abs', arg: n(-4) }, 4],
    [{ op: 'log', arg: n(8), base: n(2) }, 3],
    [{ op: 'log', arg: { op: 'const', name: 'e' } }, 1],
    [{ op: 'cos', arg: { op: 'const', name: 'pi' } }, -1],
  ];
  for (const [expr, expected] of cases) expect(evaluate(expr, { x: 3 }), expr.op).toBeCloseTo(expected);
});

test('variables are found at any depth, once', () => {
  expect(variablesIn({ op: 'add', args: [square, { op: 'mul', args: [{ op: 'var', name: 'w' }, x] }] })).toEqual([
    'x',
    'w',
  ]);
  expect(variablesIn(n(3))).toEqual([]);
});

test('the slope of x squared is 2x', () => {
  expect(slopeAt(square, 'x', 1)).toBeCloseTo(2, 6);
  expect(slopeAt(square, 'x', -3)).toBeCloseTo(-6, 6);
  // -1.125 is not -1.1249999, which would be shown as -1.12.
  expect(formatNumber(slopeAt(square, 'x', -0.5625))).toBe('−1.13');
});

test('numbers are shown short, with a real minus and never as minus zero', () => {
  expect(formatNumber(1.99999999)).toBe('2');
  expect(formatNumber(-0.333333)).toBe('−0.33');
  expect(formatNumber(-0.0001)).toBe('0');
});

test('typed numbers are read the way people write them', () => {
  expect(['3', ' 3 ', '-2', '−2', '0.5', '.5', '0,5', '1/2', '-3/4'].map(parseNumber)).toEqual([
    3, 3, -2, -2, 0.5, 0.5, 0.5, 0.5, -0.75,
  ]);
  for (const text of ['', '-', '.', '3.', '1/', '1/0', '2x', '1.2.3', 'Infinity']) {
    expect(parseNumber(text), text).toBeNull();
  }
});
