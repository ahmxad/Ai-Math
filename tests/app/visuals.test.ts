import { expect, test } from 'vitest';
import type { Expr, VisualSpec } from '../../src/contracts/curriculum.ts';
import { toLatex } from '../../src/services/math.ts';
import { controllableIds, descentPath, describe as describeVisual, snap, visualParameters } from '../../src/services/visuals.ts';

const n = (num: number, den = 1): Expr => ({ op: 'rat', num, den });
const x: Expr = { op: 'var', name: 'x' };
const w: Expr = { op: 'var', name: 'w' };
const square: Expr = { op: 'pow', base: x, exponent: n(2) };
const base = { altText: '', interactive: true };
const axes = { x: { min: -4, max: 4 }, y: { min: 0, max: 16 } };

test('expressions are written the way a textbook writes them', () => {
  const cases: [Expr, string][] = [
    [{ op: 'add', args: [{ op: 'mul', args: [n(2), x] }, n(1)] }, '2x + 1'],
    [{ op: 'mul', args: [n(2), { op: 'add', args: [x, n(1)] }] }, '2(x + 1)'],
    [{ op: 'add', args: [{ op: 'mul', args: [n(-2), x] }, n(6)] }, '-2x + 6'],
    [{ op: 'add', args: [x, { op: 'mul', args: [n(-2), x] }] }, 'x + (-2x)'],
    [{ op: 'mul', args: [n(2), n(3)] }, '2 \\cdot 3'],
    [{ op: 'sub', left: x, right: { op: 'sub', left: n(3), right: n(1) } }, 'x - (3 - 1)'],
    [{ op: 'add', args: [x, n(-3)] }, 'x + (-3)'],
    [{ op: 'pow', base: { op: 'neg', arg: x }, exponent: n(2) }, '(-x)^{2}'],
    [{ op: 'neg', arg: square }, '-x^{2}'],
    [n(-1, 2), '-\\frac{1}{2}'],
  ];
  for (const [expr, latex] of cases) expect(toLatex(expr)).toBe(latex);
});

test('a dragged value lands on the steps of its slider', () => {
  const parameter = { id: 'x', label: '', min: -1, max: 1, step: 0.1, initial: 0 };
  expect(snap(0.27, parameter)).toBe(0.3);
  expect(snap(9, parameter)).toBe(1);
  expect(snap(-9, parameter)).toBe(-1);
});

test('gradient descent on x squared moves by the learning rate times the slope', () => {
  const visual = {
    ...base, kind: 'gradient-descent', expression: square, variable: 'x',
    start: 4, learningRate: 0.25, steps: 3, x: axes.x,
  } as const;
  // Each step is x − 0.25 · 2x, which halves x.
  const path = descentPath(visual, {});
  [4, 2, 1, 0.5].forEach((expected, step) => expect(path[step]).toBeCloseTo(expected, 5));
  expect(describeVisual(visual, { steps: 1 })).toBe('After 1 move: $x = 2$, height $4$');
});

test('each picture says in words what it shows', () => {
  const say = (visual: VisualSpec, values = {}) => describeVisual(visual, values);
  const line = { ...base, kind: 'number-line', range: { min: 0, max: 5 }, tick: 1, marks: [{ value: 3 }] } as const;
  expect(say(line)).toBe('Now at $3$');
  expect(say(line, { value: 4 })).toBe('Now at $4$');

  const groups = (operation: 'add' | 'subtract', ...sizes: number[]) =>
    ({ ...base, kind: 'arithmetic-groups', operation, groups: sizes }) as const;
  expect(say(groups('add', 2, 3), { 'group-2': 4 })).toBe('$2 + 4 = 6$');
  expect(say(groups('subtract', 5, 2))).toBe('$5 - 2 = 3$');

  const balance = {
    ...base, kind: 'equation-balance', left: { op: 'add', args: [x, n(2)] }, right: n(5), variable: 'x',
  } as const;
  expect(say(balance, { x: 1 })).toBe('Left $3$, right $5$. The right side is heavier.');
  expect(say(balance, { x: 3 })).toBe('Left $5$, right $5$. Balanced.');

  const vectors = { ...base, kind: 'vector-plane', ...axes, vectors: [{ x: 3, y: 2, label: 'a' }] } as const;
  expect(say(vectors, { x: -1 })).toBe('$1$ left, $2$ up');

  const tangent = { ...base, kind: 'derivative-tangent', expression: square, variable: 'x', at: 1, ...axes } as const;
  expect(say(tangent)).toBe('At $x = 1$ the slope is $2$');
  expect(say(tangent, { x: -2 })).toBe('At $x = −2$ the slope is $−4$');
});

test('the ball on a graph stays on the paper', () => {
  const paper = { x: { min: -5, max: 5 }, y: { min: -1, max: 9 } };
  const graph = { ...base, kind: 'function-graph', variable: 'x', ...paper, functions: [{ label: 'f', expression: square }] } as const;
  expect(visualParameters(graph)).toMatchObject([{ min: -3, max: 3, initial: 0 }]);
  const tangent = { ...base, kind: 'derivative-tangent', expression: square, variable: 'x', at: 1, ...paper } as const;
  expect(visualParameters(tangent)).toMatchObject([{ min: -3, max: 3, initial: 1 }]);
});

test('letters other than the graph variable can be controlled by a slider lab', () => {
  const graph = {
    ...base, kind: 'function-graph', variable: 'x', ...axes,
    functions: [{ label: 'line', expression: { op: 'mul', args: [w, x] } }],
  } as const;
  expect(visualParameters(graph).map(({ id }) => id)).toEqual(['x']);
  expect(controllableIds(graph)).toEqual(['x', 'w']);
  expect(describeVisual(graph, { w: 2 })).toBe('At $x = 0$ the height is $0$, and at $x = 1$ it is $2$');
  // The first graph does not move with this slider, so its height is no news.
  expect(describeVisual({ ...graph, functions: [{ label: 'curve', expression: square }, ...graph.functions] }, { w: 2 })).toBe('');
});
