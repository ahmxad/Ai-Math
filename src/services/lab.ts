import type { LessonId, MiniToken } from '../contracts/curriculum.ts';
import { formatNumber, type Values } from './math.ts';
import { isRounded, TOKENS, traceMini } from './mini-transformer.ts';
import type { Parameter } from './visuals.ts';

/** Something in an instrument that can be moved: by dragging in its own small steps, or with the buttons in steps of `by`. */
export interface Part extends Parameter {
  readonly by: number;
}

/** A part of the picture that a tap explains. */
export interface Named {
  readonly id: string;
  readonly name: string;
  readonly text: string;
  /** How it looks, so that it can be found: its shape and its colour. */
  readonly look: readonly ['line' | 'dashes' | 'area' | 'frame' | 'dot' | 'ring', string];
}

/** A picture to play with. It asks nothing and counts nothing. */
export interface Instrument {
  readonly id: InstrumentId;
  readonly name: string;
  /** The name of its colour. */
  readonly tint: string;
  /** The lesson that explains it. */
  readonly lessonId: LessonId;
  /** One line on the page of the Lab. */
  readonly line: string;
  /** What it is, in one or two sentences that a beginner understands. */
  readonly what: string;
  /** One small task with something to discover. */
  readonly task: string;
  /** Where AI uses it. */
  readonly use: string;
  /** The first thing to do. It disappears when the learner does something. */
  readonly hint: string;
  /** The parts of the picture. In the drawing each one carries its id as `data-part`. */
  readonly names: readonly Named[];
  readonly parts: readonly Part[];
  /** Other numbers of its state, with their first values. */
  readonly state?: Values;
  /** The picture without words. */
  readonly altText: (values: Values) => string;
  /** What it shows now: a result, and one sentence about it. */
  readonly says: (values: Values) => readonly [string, string];
  /** What it does by itself when it opens. The first values come last. */
  readonly demo?: readonly Values[];
  /** Something that runs, such as the ball. */
  readonly play?: {
    readonly key: string;
    /** Milliseconds for each whole step. */
    readonly pace: number;
    readonly end: (values: Values) => number;
    /** Where it begins. Without this, at 0. */
    readonly from?: (values: Values) => number;
    /** What changes when it starts again. */
    readonly begin?: (values: Values) => Values;
    /** Where it stands after the learner moved something. */
    readonly after: (moved: Values, values: Values) => number | 'play';
  };
}
export type InstrumentId = 'vectors' | 'matrices' | 'slopes' | 'gradient-descent' | 'distributions' | 'softmax' | 'attention' | 'transformer';

const part = (id: string, label: string, min: number, max: number, initial: number, by = 0.5, step = 0.1): Part => ({ id, label, min, max, step, initial, by });
const of = (values: Values, ...ids: readonly string[]) => ids.map(id => values[id] ?? 0);

// ---- the mathematics

/** The dot product of u and v, and the shadow that u casts on the line of v. Its length is negative when it points against v. */
export function shadow(values: Values) {
  const [ux = 0, uy = 0, vx = 0, vy = 0] = of(values, 'ux', 'uy', 'vx', 'vy');
  const score = ux * vx + uy * vy;
  const square = vx * vx + vy * vy;
  return { score, length: square ? score / Math.sqrt(square) : 0, x: square ? (score / square) * vx : 0, y: square ? (score / square) * vy : 0 };
}

export type Table = readonly [readonly [number, number], readonly [number, number]];
/** The matrix, `move` of the way from the table that changes nothing. */
export function table(values: Values): Table {
  const [a = 0, b = 0, c = 0, d = 0, move = 0] = of(values, 'a', 'b', 'c', 'd', 'move');
  return [[1 + move * (a - 1), move * b], [move * c, 1 + move * (d - 1)]];
}
export const applied = ([[a, b], [c, d]]: Table, x: number, y: number) => [a * x + b * y, c * x + d * y] as const;
/** How many times as large every area becomes. Negative when the plane is turned over. */
export const areaOf = ([[a, b], [c, d]]: Table) => a * d - b * c;

/** x³ / 3 − x and its derivative x² − 1. */
export const cubic = (x: number) => x ** 3 / 3 - x;
export const cubicSlope = (x: number) => x * x - 1;

/** A curve with two valleys, x⁴ / 8 − x² + x / 4, and its derivative. */
export const valley = (x: number) => x ** 4 / 8 - x * x + x / 4;
export const valleySlope = (x: number) => x ** 3 / 2 - 2 * x + 1 / 4;
/** The part of the curve that can be seen, on both sides of zero. */
export const VALLEY_EDGE = 3.4;
const MOST_MOVES = 30;
export interface Descent {
  readonly path: readonly number[];
  /** It rests, it has left the picture, or it still moves after the last move that is shown. */
  readonly end: 'rests' | 'gone' | 'moves';
}
export function descent({ start = 0, rate = 0 }: Values): Descent {
  const path = [start];
  for (;;) {
    const x = path.at(-1)!;
    // Between -1 and 1 the ground is flat only on top of the hill, and there the ball rolls on.
    if (Math.abs(valleySlope(x)) < 0.01 && Math.abs(x) > 1) return { path, end: 'rests' };
    if (path.length > MOST_MOVES) return { path, end: 'moves' };
    path.push(x - rate * valleySlope(x));
    if (Math.abs(path.at(-1)!) > VALLEY_EDGE) return { path, end: 'gone' };
  }
}

/** The height of the normal distribution. */
export const bell = (x: number, mean: number, sd: number) => Math.exp(-(((x - mean) / sd) ** 2) / 2) / (sd * Math.sqrt(2 * Math.PI));

/** Play drops this many numbers, and the next time as many again. */
export const DROPS = 100;
export const MOST_DROPS = 500;
/** Random numbers from the normal distribution with mean 0 and spread 1. The same seed gives the same numbers. */
export function draws(seed: number, count = DROPS): readonly number[] {
  let state = seed * 2654435761;
  /** Between 0 and 1, never 0. The method is mulberry32. */
  const random = () => {
    state = (state + 0x6d2b79f5) | 0;
    let mixed = Math.imul(state ^ (state >>> 15), 1 | state);
    mixed = (mixed + Math.imul(mixed ^ (mixed >>> 7), 61 | mixed)) ^ mixed;
    return (((mixed ^ (mixed >>> 14)) >>> 0) + 0.5) / 4294967296;
  };
  // Box and Muller: two even random numbers give one from the bell.
  return Array.from({ length: count }, () => Math.sqrt(-2 * Math.log(random())) * Math.cos(2 * Math.PI * random()));
}
/** Numbers at most one spread away from the mean. */
export const inside = (numbers: readonly number[]) => numbers.filter(number => Math.abs(number) <= 1).length;

/** A share or a chance, always with two decimals, so that a column of them can be compared. Softmax never gives exactly 0 or 1. */
export const twoPlaces = (share: number) => (share < 0.005 ? '<0.01' : share >= 0.995 && share < 1 ? '>0.99' : share.toFixed(2));
/** The same in a sentence. */
const aboutShare = (share: number) => (share < 0.005 ? 'less than 0.01' : share >= 0.995 && share < 1 ? 'more than 0.99' : `about ${share.toFixed(2)}`);

/** Softmax. The largest score is taken out first, so that no power overflows. */
export function shares(scores: readonly number[], temperature = 1): readonly number[] {
  const most = Math.max(...scores);
  const powers = scores.map(score => Math.exp((score - most) / temperature));
  const sum = powers.reduce((all, one) => all + one, 0);
  return powers.map(one => one / sum);
}
export const ANIMALS = ['cat', 'dog', 'horse', 'fish'];
export const animalShares = (values: Values) => shares(of(values, 's1', 's2', 's3', 's4'), values.temperature);

/** One sentence with two endings. The last word decides what “they” means. */
const ENDINGS = ['lazy', 'soft'];
export const sentenceOf = ({ ending = 0 }: Values) => ['Cats', 'love', 'sofas', 'because', 'they', 'are', ENDINGS[ending]!];
/** The scores are made up for this example, already divided by the root. A row belongs to the word that collects. */
const SCORES = [
  [
    [2, 3, 1, 0, 0, 0, 2],
    [4, 1, 3, 0, 0, 0, 0],
    [1, 3, 2, 0, 0, 0, 0],
    [0, 3, 0, 1, 0, 0, 3],
    [4, 1, 1, 0, 2, 0, 2],
    [0, 0, 0, 0, 3, 1, 3],
    [4, 0, 0, 0, 3, 1, 1],
  ],
  [
    [2, 3, 1, 0, 0, 0, 0],
    [4, 1, 3, 0, 0, 0, 0],
    [1, 3, 2, 0, 0, 0, 2],
    [0, 3, 0, 1, 0, 0, 3],
    [1, 1, 4, 0, 2, 0, 2],
    [0, 0, 0, 0, 3, 1, 3],
    [0, 0, 4, 0, 3, 1, 1],
  ],
];
export const wordShares = ({ word = 0, ending = 0 }: Values) => shares(SCORES[ending]![word]!);

/** The most tokens that the mini transformer can read. One more can be written. */
const MOST_TOKENS = 3;
/** The text is kept as numbers: 0 is an empty place, and 1 is the first token. */
export const textOf = (values: Values): readonly MiniToken[] => of(values, 't1', 't2', 't3', 't4').filter(Boolean).map(number => TOKENS[number - 1]!);
export const isFinished = (text: readonly MiniToken[]) => text.at(-1) === '.' || text.length > MOST_TOKENS;
export const withText = (text: readonly MiniToken[]): Values =>
  Object.fromEntries([0, 1, 2, 3].map(place => [`t${place + 1}`, text[place] ? TOKENS.indexOf(text[place]) + 1 : 0]));
/** What the model calculates for the text. Nothing for an empty or a finished one. */
export const traceOf = (text: readonly MiniToken[]) => (text.length === 0 || isFinished(text) ? null : traceMini(text));
export const chancesOf = (text: readonly MiniToken[]) => traceOf(text)?.next.rows.map(([chance]) => chance!) ?? null;
const largest = (numbers: readonly number[]) => numbers.indexOf(Math.max(...numbers));
export const sentence = (text: readonly MiniToken[]) => text.join(' ').replace(' .', '.');

const STAGES = [
  ['Numbers', 'Each word becomes a list of four numbers.'],
  ['Attention', 'Each word collects numbers from itself and the words before it.'],
  ['Network', 'A small network calculates new numbers for each word.'],
] as const;

// ---- the instruments

/** Two that belong together stand beside each other. */
export const GROUPS: readonly { readonly name: string; readonly ids: readonly InstrumentId[] }[] = [
  { name: 'Arrows and tables', ids: ['vectors', 'matrices'] },
  { name: 'Slopes and valleys', ids: ['slopes', 'gradient-descent'] },
  { name: 'Probability', ids: ['distributions', 'softmax'] },
  { name: 'Language models', ids: ['attention', 'transformer'] },
];

export const INSTRUMENTS: readonly [Instrument, ...Instrument[]] = [
  {
    id: 'vectors',
    name: 'Vectors',
    tint: 'level-7',
    lessonId: 'lesson.same-way-or-not',
    line: 'Two arrows, and how well they match',
    what: 'Each arrow is a vector: a list of two numbers, how far right and how far up. The dot product says how well two vectors match.',
    task: 'Turn $u$ until the dot product is $0$. Look at the corner between the arrows. Then turn it further: what happens to the number?',
    use: 'AI models store each word as a long vector, and use dot products to measure how well two words fit together.',
    hint: 'Drag the tips of the two arrows.',
    names: [
      { id: 'u', name: 'Arrow u', text: 'The first vector. Its two numbers say how far its tip is to the right of zero, and how far up.', look: ['line', 'series-1'] },
      { id: 'v', name: 'Arrow v', text: 'The second vector. The other arrow throws its shadow on the line of this one.', look: ['line', 'series-2'] },
      { id: 'shadow', name: 'Shadow', text: 'The part of $u$ along $v$. It is long if the arrows point the same way. Then the dot product is large.', look: ['line', 'ink'] },
      { id: 'light', name: 'Dashed line', text: 'From the tip of $u$ to the line of $v$, which it meets at a right angle. The shadow ends there.', look: ['dashes', 'way'] },
    ],
    parts: [part('ux', '$u_1$', -5, 5, 1.5), part('uy', '$u_2$', -5, 5, 3.5), part('vx', '$v_1$', -5, 5, 4), part('vy', '$v_2$', -5, 5, 1)],
    altText: ({ ux = 0, uy = 0, vx = 0, vy = 0 }) =>
      `Two arrows from zero: u ends at ${formatNumber(ux)}, ${formatNumber(uy)}, and v ends at ${formatNumber(vx)}, ${formatNumber(vy)}.${Math.abs(shadow({ ux, uy, vx, vy }).score) < 1e-9 ? ' There is no shadow.' : ' The shadow of u lies on the line of v.'}`,
    says: values => {
      const { score, length } = shadow(values);
      const result = `Dot product $u \\cdot v = ${formatNumber(score)}$`;
      const factor = (value: number) => (value < 0 ? `(${formatNumber(value)})` : formatNumber(value));
      const sum = `$${formatNumber(values.ux!)} \\cdot ${factor(values.vx!)} + ${factor(values.uy!)} \\cdot ${factor(values.vy!)}$: right times right plus up times up.`;
      if (!values.vx && !values.vy) return [result, `${sum} $v$ has length $0$, so there is no shadow.`];
      if (!values.ux && !values.uy) return [result, `${sum} $u$ has length $0$, so there is no shadow.`];
      if (Math.abs(score) < 1e-9) return [result, `${sum} The arrows are at a right angle: no shadow.`];
      if (Math.abs(length) < 0.005) return [result, `${sum} Nearly a right angle: the shadow is less than $0.01$ long.`];
      const alike = length / Math.hypot(values.ux!, values.uy!);
      const how = Math.abs(alike) > 1 - 1e-9 ? 'exactly' : Math.abs(alike) > 0.95 ? 'almost' : 'partly';
      return [result, `${sum} They ${Math.abs(alike) < 0.05 ? 'are almost at a right angle' : alike > 0 ? `point ${how} the same way` : `are ${how} opposite`}.`];
    },
    demo: [{ ux: -2.5, uy: 3 }, { ux: 1.5, uy: 3.5 }],
  },
  {
    id: 'matrices',
    name: 'Matrices',
    tint: 'level-8',
    lessonId: 'lesson.rows-meet-vector',
    line: 'A table of numbers that moves a whole grid',
    what: 'A matrix is a table of numbers. This one moves every point of the grid. Its two columns say where the two arrows end.',
    task: 'Drag both arrows onto one straight line. What is left of the letter F?',
    use: 'The layers of a neural network change lists of numbers with matrices like this one, only much larger.',
    hint: 'Drag the two arrows to move the whole grid.',
    names: [
      { id: 'one', name: 'Arrow 1', text: 'Before the move, it ended one box to the right of zero. The first column of the matrix says where it ends now.', look: ['line', 'series-1'] },
      { id: 'two', name: 'Arrow 2', text: 'Before the move, it ended one box above zero. The second column of the matrix says where it ends now.', look: ['line', 'series-2'] },
      { id: 'letter', name: 'Letter F', text: 'It moves with the grid, so you can see how the matrix turns, stretches or flips every shape.', look: ['area', 'tint'] },
      { id: 'old', name: 'F before', text: 'This is where the letter F was before the matrix moved it.', look: ['dashes', 'edge'] },
      { id: 'grid', name: 'Moved grid', text: 'The lines of the old grid after the move. Straight lines stay straight, and zero stays in its place.', look: ['line', 'tint'] },
    ],
    parts: [part('a', '$a$', -3, 3, 1.5), part('b', '$b$', -3, 3, -0.5), part('c', '$c$', -3, 3, 0.5), part('d', '$d$', -3, 3, 1.5)],
    state: { move: 1 },
    altText: values => {
      const [[a, b], [c, d]] = table(values);
      return `A grid that the matrix has moved. Arrow 1 now ends at ${formatNumber(a)}, ${formatNumber(c)}, and arrow 2 at ${formatNumber(b)}, ${formatNumber(d)}. The old grid is faint behind it.`;
    },
    says: values => {
      const [a, b, c, d] = of(values, 'a', 'b', 'c', 'd').map(value => formatNumber(value).replace('−', '-'));
      const result = `$\\begin{bmatrix} ${a} & ${b} \\\\ ${c} & ${d} \\end{bmatrix}$`;
      const area = areaOf(table({ ...values, move: 1 }));
      if ((values.move ?? 1) < 1) return [result, 'The grid moves from its old place to the new one.'];
      if (Math.abs(area) < 1e-9) return [result, `The whole grid falls onto one ${[a, b, c, d].every(value => value === '0') ? 'point' : 'line'}.`];
      return [result, `Every area ${Math.abs(Math.abs(area) - 1) < 1e-9 ? 'keeps its size' : `becomes $${formatNumber(Math.abs(area))}$ times as large`}${area < 0 ? ', and the grid is turned over' : ''}.`];
    },
    play: { key: 'move', pace: 1500, end: () => 1, after: () => 1 },
  },
  {
    id: 'slopes',
    name: 'Slopes',
    tint: 'lab-orange',
    lessonId: 'lesson.slope-at-a-place',
    line: 'How steep a curve is at one point',
    what: 'The slope says how steep a curve is at one point. The straight line touches the curve there and has the same slope.',
    task: 'Drag the point slowly from left to right and watch the green dots. How high are they where the curve is flat?',
    use: 'During training, slopes tell an AI model whether to make each of its numbers larger or smaller.',
    hint: 'Drag the point along the curve. The dots record its slope.',
    names: [
      { id: 'curve', name: 'Curve', text: 'This is the graph of $f(x) = \\frac{1}{3}x^3 - x$. One box is one unit.', look: ['line', 'tint'] },
      { id: 'line', name: 'Straight line', text: 'It touches the curve at the point and is exactly as steep as the curve is there.', look: ['line', 'ink'] },
      { id: 'run', name: 'Run', text: 'One step to the right, from the point.', look: ['line', 'series-2'] },
      { id: 'rise', name: 'Rise', text: 'How far the straight line goes up or down on this one step. This is the slope.', look: ['line', 'series-3'] },
      { id: 'dots', name: 'Slope dots', text: 'Each dot is as high as the slope at that place. Together they draw a new curve, the derivative.', look: ['dot', 'series-3'] },
    ],
    parts: [part('x', '$x$', -2, 2, -1.6, 0.2)],
    altText: ({ x = 0 }) => `A curve with a hill and a valley, and the straight line that touches it at x = ${formatNumber(x)}. Dots show the slope at places where the point has been.`,
    says: ({ x = 0 }) => {
      const slope = cubicSlope(x);
      const result = `Slope $${formatNumber(slope)}$ at $x = ${formatNumber(x)}$`;
      if (Math.abs(slope) < 1e-9) return [result, 'The curve is flat here.'];
      return [result, `On one step to the right, the line ${slope > 0 ? 'rises' : 'falls'} by $${formatNumber(Math.abs(slope))}$.`];
    },
    demo: [{ x: -1 }, { x: 0.6 }, { x: 2 }, { x: -1.6 }],
  },
  {
    id: 'gradient-descent',
    name: 'Gradient descent',
    tint: 'lab-blue',
    lessonId: 'lesson.size-of-the-move',
    line: 'A ball that looks for the lowest place',
    what: 'The curve shows the error of an AI model for each value of a number $x$. The ball goes downhill to find a small error.',
    task: 'Press Play. Then set the learning rate to $1$ and press Play again. Why does the ball not reach a valley?',
    use: 'Large AI models learn in this way, but they move billions of numbers at once instead of one.',
    hint: 'Drag the ball, or change the learning rate.',
    names: [
      { id: 'curve', name: 'Error curve', text: 'The higher the curve, the larger the error. The left valley is the deepest, but the ball cannot see that.', look: ['line', 'tint'] },
      { id: 'ball', name: 'Ball', text: 'It stands at the $x$ that the model uses now. It knows only the slope at this place, and always goes downhill.', look: ['dot', 'ball'] },
      { id: 'rate', name: 'Learning rate', text: 'How far the ball goes at once: every move is this number times the slope. You set it below the picture.', look: ['dot', 'ball'] },
      { id: 'start', name: 'Start', text: 'Here the ball began. You see it after you press Play. From another start, it may end in the other valley.', look: ['ring', 'ink'] },
      { id: 'place', name: 'Small dots', text: 'The places where the ball has been, one for each move. They appear when you press Play.', look: ['dot', 'ink'] },
      { id: 'move', name: 'Dashed path', text: 'One move. It is longer where the curve is steep or the learning rate is large. It appears when you press Play.', look: ['dashes', 'way'] },
    ],
    parts: [part('start', 'Start', -3.2, 3.2, 3)],
    state: { rate: 0.2, moves: 0 },
    altText: values => {
      const { path } = descent(values);
      const at = path[Math.min(path.length - 1, Math.floor(values.moves ?? 0))]!;
      return `A landscape with two valleys. The left one is deeper. The ball started at ${formatNumber(path[0]!)} and is now ${Math.abs(at) > VALLEY_EDGE ? 'outside the picture' : `at ${formatNumber(at)}`}.`;
    },
    says: values => {
      const { path, end } = descent(values);
      const moves = Math.min(path.length - 1, Math.floor((values.moves ?? 0) + 1e-9));
      const x = path[moves]!;
      const result = `$x ${isRounded(x) ? '\\approx' : '='} ${formatNumber(x)}$ after ${moves} ${moves === 1 ? 'move' : 'moves'}`;
      if (moves < path.length - 1) return [result, `The next move goes ${valleySlope(x) > 0 ? 'left' : 'right'} because the curve ${valleySlope(x) > 0 ? 'rises' : 'falls'} here.`];
      if (end === 'gone') return [result, 'The ball jumped out of the picture because the learning rate is too large.'];
      if (end === 'moves') return [result, `The ball has not come to rest after $${MOST_MOVES}$ moves.`];
      return [result, x < 0 ? 'The ball rests in the deeper valley.' : 'The ball rests here, but the other valley is deeper.'];
    },
    play: { key: 'moves', pace: 480, end: values => descent(values).path.length - 1, after: (moved, { moves = 0 }) => ('start' in moved ? 0 : Math.floor(moves)) },
  },
  {
    id: 'distributions',
    name: 'Distributions',
    tint: 'series-3',
    lessonId: 'lesson.bell',
    line: 'Which random numbers are common, and which are rare',
    what: 'The curve is a normal distribution. Where it is high, random numbers come up often. Where it is low, they are rare.',
    task: 'Make the bell wide and press Play. Then make it narrow and press Play again. Compare how many numbers lie in the coloured part.',
    use: 'Before training, the numbers inside an AI model are often drawn at random from a distribution like this.',
    hint: 'Drag the top or the side of the bell, or press Play to drop numbers.',
    names: [
      { id: 'curve', name: 'Bell curve', text: 'The higher it is, the more numbers fall there. The area below it never changes, so a wide bell is low.', look: ['line', 'tint'] },
      { id: 'mean', name: 'Mean', text: 'The middle of the bell. Drag its top to move it.', look: ['dashes', 'ink'] },
      { id: 'spread', name: 'Spread', text: 'The distance from the middle to the edge of the coloured part. It is called the standard deviation, $\\sigma$.', look: ['line', 'ink'] },
      { id: 'middle', name: 'Coloured part', text: 'About $68\\%$ of all numbers fall between its two edges, however wide the bell is.', look: ['area', 'tint'] },
      { id: 'ball', name: 'Balls', text: 'Each ball is one random number. The filled ones lie in the coloured part. They appear when you press Play.', look: ['dot', 'tint'] },
    ],
    parts: [part('mean', 'Mean $\\mu$', -3, 3, 0), part('sd', 'Spread $\\sigma$', 0.5, 3, 1)],
    // From here the first rounds differ visibly: 59, 69, 60 and 67 of 100.
    state: { seed: 5, drops: 0 },
    altText: ({ mean = 0, sd = 1 }) => `A bell curve with its top above ${formatNumber(mean)}. The part from ${formatNumber(mean - sd)} to ${formatNumber(mean + sd)} is coloured.`,
    says: ({ mean = 0, sd = 1, seed = 1, drops = 0 }) => {
      const result = `Mean $\\mu = ${formatNumber(mean)}$, spread $\\sigma = ${formatNumber(sd)}$`;
      const range = `between $${formatNumber(mean - sd)}$ and $${formatNumber(mean + sd)}$`;
      const count = Math.floor(drops);
      return [result, count >= DROPS ? `$${inside(draws(seed, count))}$ of these $${count}$ numbers lie ${range}.` : `About $68\\%$ of the numbers lie ${range}.`];
    },
    play: {
      key: 'drops',
      pace: 26,
      from: ({ drops = 0 }) => (drops >= MOST_DROPS ? 0 : Math.floor(drops / DROPS) * DROPS),
      end: ({ drops = 0 }) => (drops >= MOST_DROPS ? 0 : Math.floor(drops / DROPS) * DROPS) + DROPS,
      // New numbers, unless the pile grows.
      begin: ({ seed = 0, drops = 0 }) => ({ seed: drops >= DROPS && drops < MOST_DROPS ? seed : seed + 1 }),
      // Numbers of another bell do not belong to this one.
      after: () => 0,
    },
  },
  {
    id: 'softmax',
    name: 'Softmax',
    tint: 'level-7',
    lessonId: 'lesson.sharper-or-flatter',
    line: 'Turns scores into shares of a whole',
    what: 'The bars are scores for the next word of a text. Softmax turns the scores into shares, which together make one whole.',
    task: 'Set the temperature as low as it goes, then as high as it goes. The scores stay the same. What happens to the shares?',
    use: 'Chatbots use softmax to turn scores into a probability for every possible next word.',
    hint: 'Drag the bars up and down.',
    names: [
      { id: 'score', name: 'Score', text: 'The height of a bar is the score of its word. A model gives a high score to a word that fits well. Drag it.', look: ['area', 'series-1'] },
      { id: 'share', name: 'Share', text: 'The strip is the whole, divided among the four words. All shares add up to $1$.', look: ['frame', 'ink'] },
      { id: 'band', name: 'Band', text: 'It leads from the score of a word to its share. It becomes wider or narrower on the way.', look: ['area', 'series-2'] },
    ],
    parts: [part('s1', 'cat', 0, 5, 4), part('s2', 'dog', 0, 5, 3), part('s3', 'horse', 0, 5, 1.5), part('s4', 'fish', 0, 5, 2.5)],
    state: { temperature: 1 },
    altText: values => `Four bars for the scores, and a strip that is divided among them: ${animalShares(values).map((share, index) => `${ANIMALS[index]} ${twoPlaces(share)}`).join(', ')}.`,
    says: values => {
      const all = animalShares(values);
      const best = largest(all);
      const isTied = all.filter(share => Math.abs(share - all[best]!) < 1e-9).length > 1;
      const { temperature = 1 } = values;
      return [
        isTied ? `The largest share is ${aboutShare(all[best]!)}` : `“My pet is a ${ANIMALS[best]}”: share ${aboutShare(all[best]!)}`,
        isTied
          ? 'Equal scores get equal shares.'
          : temperature <= 0.5
            ? 'A low temperature makes the largest share larger.'
            : temperature >= 2.5
              ? 'A high temperature makes the shares more equal.'
              : 'The highest score gets the largest share.',
      ];
    },
    demo: [{ s1: 1 }, { s4: 4.5 }, { s1: 4, s4: 2.5 }],
  },
  {
    id: 'attention',
    name: 'Attention',
    tint: 'level-7',
    lessonId: 'lesson.shares-in-every-row',
    line: 'Which words a word looks at',
    what: 'To work out what a word means, attention collects information from the other words. A thicker line means more information.',
    task: 'Choose “they” on the left. Then change the last word from “lazy” to “soft”. Who are “they” now?',
    use: 'Attention is the main part of almost every modern chatbot, because it connects the words of a text.',
    hint: 'Tap a word on the left, or change the last word.',
    names: [
      { id: 'from', name: 'Left word', text: 'The word that collects information. Tap another word on the left to see where it looks.', look: ['area', 'ball'] },
      { id: 'to', name: 'Right words', text: 'The same sentence again. These are the words that the chosen word collects information from.', look: ['frame', 'edge'] },
      { id: 'line', name: 'Line', text: 'The thicker the line, the more information the chosen word collects from this word.', look: ['line', 'tint'] },
      { id: 'share', name: 'Share', text: 'The part that comes from this word. Before rounding, all shares together make $1$.', look: ['frame', 'ink'] },
    ],
    parts: [],
    state: { word: 4, ending: 0 },
    altText: values =>
      `Lines from “${sentenceOf(values)[values.word ?? 0]}” to every word of the sentence “${sentenceOf(values).join(' ')}”. ${wordShares(values)
        .map((share, index) => `${sentenceOf(values)[index]} ${twoPlaces(share)}`)
        .join(', ')}.`,
    says: values => {
      const all = wordShares(values);
      const best = largest(all);
      const words = sentenceOf(values);
      const word = words[values.word ?? 0];
      const tied = words.filter((_, index) => Math.abs(all[index]! - all[best]!) < 1e-9);
      return [`“${word}” looks most at ${tied.map(name => `“${name}”`).join(' and ')}`, tied.length > 1 ? `It takes ${aboutShare(all[best]!)} from each.` : `It takes ${aboutShare(all[best]!)} of its information from there.`];
    },
    demo: [{ ending: 1 }, { ending: 0 }],
  },
  {
    id: 'transformer',
    name: 'Mini transformer',
    tint: 'lab-blue',
    lessonId: 'lesson.mini-transformer',
    line: 'A tiny language model that predicts the next word',
    what: 'A tiny language model. It reads the words at the top, calculates downwards, and predicts the next word at the bottom.',
    task: 'Tap “Mia” at the top to change it to “Tom”. Which word does the model predict now?',
    use: 'Chatbots are built in the same way, but with billions of trained numbers. The $146$ numbers here were found with a search, not by training.',
    hint: 'Tap a word at the bottom to add it, or a word at the top to change it.',
    names: [
      { id: 'plus', name: 'Filled square', text: 'A number above zero. The larger the square, the larger the number.', look: ['area', 'series-2'] },
      { id: 'minus', name: 'Empty square', text: 'A number below zero. A larger square is further from zero. No square means almost zero.', look: ['frame', 'series-1'] },
      { id: 'numbers', name: 'Numbers', text: 'The model cannot read letters, so each word becomes a list of four numbers.', look: ['area', 'edge'] },
      { id: 'head1', name: 'Left lines (blue)', text: 'How much a word collects from earlier words. Here a name looks for a verb, and a verb for a name.', look: ['line', 'tint'] },
      { id: 'head2', name: 'Right lines (violet)', text: 'Attention again, with other numbers. It can look elsewhere: here mostly at the first word.', look: ['line', 'series-4'] },
      { id: 'network', name: 'Network', text: 'A small neural network: it multiplies and adds the four numbers of one word, and gets four new ones.', look: ['area', 'edge'] },
      { id: 'chance', name: 'Probabilities', text: 'The last word gives every possible next word a probability. The highest bar is the most likely next word.', look: ['area', 'ball'] },
    ],
    parts: [],
    state: { ...withText(['Mia', 'calls']), stage: 4 },
    altText: values => {
      const text = textOf(values);
      const chances = chancesOf(text);
      return chances
        ? `The text “${sentence(text)}” runs through numbers, attention and a network to the probabilities of the next word: ${chances.map((chance, index) => `${TOKENS[index] === '.' ? 'full stop' : TOKENS[index]} ${twoPlaces(chance)}`).join(', ')}.`
        : `The text “${sentence(text)}”.`;
    },
    says: values => {
      const text = textOf(values);
      const chances = chancesOf(text);
      if (text.length === 0) return ['No text yet', 'Tap a word to start a new text.'];
      if (!chances) return [`“${sentence(text)}”`, `The text is ${text.at(-1) === '.' ? 'finished' : 'full'}. Tap a word to start a new one.`];
      const stage = STAGES[Math.floor(values.stage ?? 4)];
      if (stage) return stage;
      const best = largest(chances);
      return [`Most likely next word: ${TOKENS[best] === '.' ? 'full stop' : TOKENS[best]}`, `Its probability is ${aboutShare(chances[best]!)}. Tap it to add it.`];
    },
    play: { key: 'stage', pace: 1300, end: values => (chancesOf(textOf(values)) ? 4 : 0), after: moved => ('stage' in moved ? 4 : 'play') },
  },
];

/** The first state of an instrument. */
export const firstValues = ({ parts, state }: Instrument): Values => ({ ...Object.fromEntries(parts.map(({ id, initial }) => [id, initial])), ...state });
