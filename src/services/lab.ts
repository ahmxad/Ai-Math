import type { Expr, LessonId, VisualSpec } from '../contracts/curriculum.ts';
import type { Values } from './math.ts';
import { formatNumber } from './math.ts';
import type { Parameter } from './visuals.ts';

/** A picture to play with. It asks nothing and counts nothing. */
export interface Instrument {
  readonly id: string;
  readonly name: string;
  /** What to try, and what it shows. */
  readonly about: string;
  /** The lesson that explains it. */
  readonly lessonId: LessonId;
  readonly parameters: readonly Parameter[];
  readonly draw: (values: Values) => VisualSpec;
  /** The sentence below the picture, where the usual one says something else. */
  readonly says?: (values: Values) => string;
}

const n = (num: number, den = 1): Expr => ({ op: 'rat', num, den });
const v = (name: string): Expr => ({ op: 'var', name });
const times = (left: Expr, right: Expr): Expr => ({ op: 'mul', args: [left, right] });
const power = (base: Expr, exponent: number): Expr => ({ op: 'pow', base, exponent: n(exponent) });
const over = (left: Expr, right: Expr): Expr => ({ op: 'div', left, right });
const plus = (first: Expr, second: Expr, ...more: Expr[]): Expr => ({ op: 'add', args: [first, second, ...more] });
const slider = (id: string, label: string, min: number, max: number, step: number, initial: number): Parameter => ({ id, label, min, max, step, initial });

/** exp(−z² / 2) / (σ √(2π)), with z = (x − μ) / σ. */
const bell: Expr = over(
  { op: 'exp', arg: over(times(n(-1), power(over({ op: 'sub', left: v('x'), right: v('mean') }, v('sd')), 2)), n(2)) },
  times(v('sd'), { op: 'sqrt', arg: times(n(2), { op: 'const', name: 'pi' }) }),
);
/** A curve with two valleys: x⁴ / 8 − x² + x / 4. */
const valleys: Expr = plus(over(power(v('x'), 4), n(8)), times(n(-1), power(v('x'), 2)), over(v('x'), n(4)));

const ANIMALS = ['cat', 'dog', 'horse', 'fish'];
/** The largest score is taken out first, so that no power overflows. */
export function shares(scores: readonly number[], temperature: number): readonly number[] {
  const most = Math.max(...scores);
  const powers = scores.map(score => Math.exp((score - most) / temperature));
  const sum = powers.reduce((all, one) => all + one, 0);
  return powers.map(one => one / sum);
}

export const INSTRUMENTS: readonly [Instrument, ...Instrument[]] = [
  {
    id: 'vectors',
    name: 'Vectors',
    about: 'Move the arrow $v$. The score is its dot product with $u$: positive when the arrows point in similar directions, and negative when they point in opposite directions.',
    lessonId: 'lesson.same-way-or-not',
    parameters: [slider('x', 'Left and right', -5, 5, 1, 3), slider('y', 'Up and down', -5, 5, 1, 1)],
    draw: () => ({
      kind: 'vector-plane',
      altText: 'Two arrows from zero, u and v. You can move the tip of v.',
      interactive: true,
      score: true,
      x: { min: -5, max: 5 },
      y: { min: -5, max: 5 },
      vectors: [{ x: 3, y: 1, label: '$v$' }, { x: 2, y: 2, label: '$u$' }],
    }),
  },
  {
    id: 'matrices',
    name: 'Matrices',
    about: 'Choose a row of the first table and a column of the second. Their dot product is one entry of the result.',
    lessonId: 'lesson.rows-meet-columns',
    parameters: [slider('row', 'Row', 1, 3, 1, 1), slider('column', 'Column', 1, 2, 1, 1)],
    draw: () => ({
      kind: 'matrix-grid',
      altText: 'Two tables of numbers and their product. The chosen row and column are marked.',
      interactive: true,
      product: true,
      matrices: [{ label: '$A$', rows: [[1, 2], [0, 3], [-1, 4]] }, { label: '$B$', rows: [[2, 0], [1, -3]] }],
    }),
  },
  {
    id: 'slopes',
    name: 'Slopes',
    about: 'Move the point along the curve. The straight line touches the curve and shows its slope there. At the top and at the bottom, the slope is $0$.',
    lessonId: 'lesson.slope-at-a-place',
    parameters: [slider('x', '$x$', -3, 3, 0.25, -1)],
    draw: () => ({
      kind: 'derivative-tangent',
      altText: 'A curve that goes up, down and up again, with a straight line that touches it at the point.',
      interactive: true,
      // x³ / 3 − x, with the slope x² − 1.
      expression: { op: 'sub', left: over(power(v('x'), 3), n(3)), right: v('x') },
      variable: 'x',
      at: -1,
      x: { min: -3, max: 3 },
      y: { min: -4, max: 4 },
    }),
  },
  {
    id: 'gradient-descent',
    name: 'Gradient descent',
    about: 'Choose a start and a learning rate, and then add moves. This curve has two valleys. The start and the learning rate decide which one the ball reaches.',
    lessonId: 'lesson.size-of-the-move',
    parameters: [slider('steps', 'Moves', 0, 12, 1, 0), slider('start', 'Start', -3, 3, 0.5, 3), slider('learning-rate', 'Learning rate', 0.05, 0.5, 0.05, 0.1)],
    draw: () => ({
      kind: 'gradient-descent',
      altText: 'A curve with two valleys. The left one is lower. A ball moves downhill step by step.',
      interactive: true,
      expression: valleys,
      variable: 'x',
      start: 3,
      learningRate: 0.1,
      steps: 12,
      x: { min: -3.5, max: 3.5 },
    }),
  },
  {
    id: 'distributions',
    name: 'Distributions',
    about: 'This is the normal distribution. The mean moves the curve. A larger standard deviation makes it wider and lower. The area below it is always $1$.',
    lessonId: 'lesson.bell',
    parameters: [slider('mean', 'Mean', -3, 3, 0.5, 0), slider('sd', 'Standard deviation', 0.5, 3, 0.25, 1)],
    draw: ({ mean = 0, sd = 1 }) => ({
      kind: 'function-graph',
      altText: 'A bell curve. Its highest point is above the mean.',
      interactive: true,
      functions: [{ expression: bell, label: 'normal distribution' }],
      variable: 'x',
      x: { min: -6, max: 6 },
      y: { min: 0, max: 0.8 },
      area: { min: Math.max(-6, mean - sd), max: Math.min(6, mean + sd) },
    }),
    says: ({ mean = 0, sd = 1 }) => `About $68\\%$ of the numbers lie between $${formatNumber(mean - sd)}$ and $${formatNumber(mean + sd)}$`,
  },
  {
    id: 'softmax',
    name: 'Softmax',
    about: 'Softmax turns scores into shares that add up to $1$. A low temperature gives almost everything to the highest score. A high temperature makes the shares more equal.',
    lessonId: 'lesson.sharper-or-flatter',
    parameters: [slider('temperature', 'Temperature $T$', 0.25, 5, 0.25, 1), slider('score', 'Score of “cat”', -2, 5, 0.5, 3)],
    draw: ({ temperature = 1, score = 3 }) => {
      const [first, ...rest] = shares([score, 2, 1, 0], temperature).map((probability, index) => ({ label: ANIMALS[index]!, probability }));
      return { kind: 'probability-chart', altText: 'Four bars, one for the share of each word. The scores of dog, horse and fish are 2, 1 and 0.', interactive: true, outcomes: [first!, ...rest] };
    },
    says: ({ score = 3 }) => `The scores are $${formatNumber(score)}$, $2$, $1$ and $0$`,
  },
  {
    id: 'attention',
    name: 'Attention',
    about: 'Each word gives a share to every word of the sentence, and the shares in a row add up to $1$. Choose who gives, the row, and who receives, the column.',
    lessonId: 'lesson.shares-in-every-row',
    parameters: [slider('row', 'Row', 1, 3, 1, 2), slider('column', 'Column', 1, 3, 1, 1)],
    draw: () => ({
      kind: 'mini-transformer',
      altText: 'Two tables for the text “Mia calls Tom”: the scores, and the shares that softmax makes from them.',
      interactive: true,
      texts: [['Mia', 'calls', 'Tom']],
      tables: ['d1', 'a1'],
      unmasked: true,
      selected: { row: 2, column: 1 },
    }),
  },
  {
    id: 'transformer',
    name: 'Mini transformer',
    about: 'A complete transformer with $146$ numbers calculates the next word on your device. Give it another text and see what changes.',
    lessonId: 'lesson.mini-transformer',
    parameters: [slider('text', 'Text', 1, 6, 1, 3)],
    draw: () => ({
      kind: 'mini-transformer',
      altText: 'A text, and the probability of each possible next word.',
      interactive: true,
      texts: [['Mia'], ['Tom'], ['Mia', 'calls'], ['Tom', 'calls'], ['Mia', 'calls', 'Tom'], ['Tom', 'calls', 'Mia']],
      tables: ['next'],
    }),
  },
];
