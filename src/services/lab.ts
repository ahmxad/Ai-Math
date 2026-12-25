import type { LessonId, MiniToken } from '../contracts/curriculum.ts';
import { formatNumber, type Values } from './math.ts';
import { isRounded, TOKENS, traceMini } from './mini-transformer.ts';
import type { Parameter } from './visuals.ts';

/** Something in an instrument that can be moved: by dragging in its own small steps, or with the buttons in steps of `by`. */
export interface Part extends Parameter {
  readonly by: number;
}

/** A picture to play with. It asks nothing and counts nothing. */
export interface Instrument {
  readonly id: InstrumentId;
  readonly name: string;
  /** The name of its colour. */
  readonly tint: string;
  /** The lesson that explains it. */
  readonly lessonId: LessonId;
  /** The first thing to do. It disappears when the learner does something. */
  readonly hint: string;
  /** Behind "How it works". */
  readonly how: readonly string[];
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

export const INSTRUMENTS: readonly [Instrument, ...Instrument[]] = [
  {
    id: 'vectors',
    name: 'Vectors',
    tint: 'level-7',
    lessonId: 'lesson.same-way-or-not',
    hint: 'Drag the tips of both arrows. AI compares words in this way.',
    how: [
      'The dot product multiplies the two arrows place by place and adds the results: $u \\cdot v = u_1 v_1 + u_2 v_2$.',
      'The dashed line meets the line of $v$ at a right angle. The thick bar is the shadow of $u$. The dot product is the length of this shadow times the length of $v$, with a minus sign if the shadow points against $v$.',
      'If $u$ points against $v$, the shadow lies on the other side of zero. If the arrows are at a right angle, there is no shadow, so the dot product is $0$. One box is one unit.',
      'An AI model stores each word as a list of numbers, which is an arrow with many more numbers than two. A large dot product says that two such arrows are long and point in similar directions.',
    ],
    parts: [part('ux', '$u_1$', -5, 5, 1.5), part('uy', '$u_2$', -5, 5, 3.5), part('vx', '$v_1$', -5, 5, 4), part('vy', '$v_2$', -5, 5, 1)],
    altText: ({ ux = 0, uy = 0, vx = 0, vy = 0 }) =>
      `Two arrows from zero: u ends at ${formatNumber(ux)}, ${formatNumber(uy)}, and v ends at ${formatNumber(vx)}, ${formatNumber(vy)}.${Math.abs(shadow({ ux, uy, vx, vy }).score) < 1e-9 ? ' There is no shadow.' : ' The shadow of u lies on the line of v.'}`,
    says: values => {
      const { score, length } = shadow(values);
      const result = `Dot product $u \\cdot v = ${formatNumber(score)}$`;
      if (!values.vx && !values.vy) return [result, 'An arrow of length $0$ has no direction, so there is no shadow.'];
      if (!values.ux && !values.uy) return [result, 'There is no shadow because $u$ has length $0$.'];
      if (Math.abs(score) < 1e-9) return [result, 'There is no shadow because the arrows are at a right angle.'];
      if (Math.abs(length) < 0.005) return [result, 'The shadow is less than $0.01$ long, because the arrows are nearly at a right angle.'];
      const long = Math.hypot(values.vx!, values.vy!);
      const isExact = ![length, long, score].some(isRounded);
      // Rounded factors keep their zeros, and a small one gets more places, so that the product is right.
      const factor = (value: number) => (isExact ? formatNumber(value) : value.toFixed(Math.abs(value) < 0.1 ? 4 : 2).replace('-', '−'));
      const alike = length / Math.hypot(values.ux!, values.uy!);
      const how = Math.abs(alike) > 1 - 1e-9 ? 'exactly' : Math.abs(alike) > 0.95 ? 'almost' : 'partly';
      return [result, `Shadow $${factor(length)}$ times length $${factor(long)}$. $u$ and $v$ ${Math.abs(alike) < 0.05 ? 'are almost at a right angle' : alike > 0 ? `point ${how} the same way` : `are ${how} opposite`}.`];
    },
    demo: [{ ux: -2.5, uy: 3 }, { ux: 1.5, uy: 3.5 }],
  },
  {
    id: 'matrices',
    name: 'Matrices',
    tint: 'level-8',
    lessonId: 'lesson.rows-meet-vector',
    hint: 'Drag the two arrows to move the whole grid.',
    how: [
      'A matrix with two rows and two columns moves every point of the plane. The point $(x, y)$ goes to $(ax + by, \\; cx + dy)$. That is the matrix times the vector.',
      'The first column shows where arrow 1 ends. It started at $(1, 0)$. The second column shows where arrow 2 ends. It started at $(0, 1)$. The rest of the grid follows these two.',
      'Every area is multiplied by the same number, which is $ad - bc$ without its sign. If $ad - bc$ is negative, the letter F is seen from behind. If it is $0$, the whole grid falls onto one line or one point.',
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
    hint: 'Drag the point along the curve. The dots record its slope.',
    how: [
      'The straight line touches the curve at the point and has the same slope there. The slope says how much the line rises on one step to the right.',
      'The blue line is this step, the run. The green line is the rise. The slope is the rise divided by the run.',
      'The green dots show the slope at places where the point has been, one dot for each tenth. Together they draw a new curve, the derivative.',
      'On top of the hill and at the bottom of the valley the slope is $0$. The curve is $f(x) = \\frac{1}{3}x^3 - x$. One box is one unit.',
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
    hint: 'The ball looks for a low place. Drag it, or change the learning rate.',
    how: [
      'The ball looks only at the slope below it, and moves against it. The new place is $x - \\eta \\cdot f\'(x)$. The learning rate $\\eta$ decides how far one move goes.',
      'With a small learning rate the ball needs many moves. With a large one it jumps over the valley, and it can even leave the picture.',
      'The left valley is deeper. Which valley the ball finds depends on its start and on the learning rate. The curve is $f(x) = \\frac{1}{8}x^4 - x^2 + \\frac{1}{4}x$.',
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
    hint: 'Drag the top or the side of the bell, or press Play to drop numbers.',
    how: [
      'This is the normal distribution. The mean $\\mu$ is the middle of the bell. The standard deviation $\\sigma$ says how far the numbers spread around it.',
      'The coloured part goes from $\\mu - \\sigma$ to $\\mu + \\sigma$. About $68\\%$ of all numbers lie there, for every mean and every standard deviation.',
      'The whole area below the curve is always $1$. That is why a wide bell is low, and a narrow bell is high.',
      'Each Play drops $100$ more random numbers from this distribution. Each ball is one number, and the filled ones lie in the coloured part. With very many numbers their share comes close to $68\\%$. After $500$ numbers, Play starts again with new ones.',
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
    hint: 'The bars are scores for the next word. Drag them up and down.',
    how: [
      'A model wants to continue the text “My pet is a …”. It gives each word a score, which is the height of its bar. The strip at the top is the whole, and softmax divides it among the four words. The number below each word is its share.',
      'The share of a word is $e^{s/T}$ divided by the sum of these powers for all words. Here $s$ is its score and $T$ is the temperature.',
      'The lower the temperature, the more the highest score gets. A high temperature makes the shares more equal. The shares are rounded, but together they are always exactly $1$.',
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
        isTied ? `The largest share is ${aboutShare(all[best]!)}` : `“My pet is a ${ANIMALS[best]}”: ${aboutShare(all[best]!)}`,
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
    hint: 'Tap a word on the left, or change the last word.',
    how: [
      'In a transformer, each word looks at the words of the text and collects information from them. The thicker the line, the larger the share that this word collects.',
      'A score for each pair of words is turned into shares with softmax, so the shares of one word add up to $1$. On the screen they are rounded.',
      'With “lazy” the word “they” means the cats, and with “soft” it means the sofas. Attention lets a model find this out from the other words. It needs several layers: first “they” collects information from the last word, and a later layer can then find what it means.',
      'The scores here were made up for this sentence. A trained model calculates them from queries and keys. A model that writes text also hides all later words.',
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
    hint: 'Tap a word at the bottom to add it, or a word at the top to change it.',
    how: [
      'This is a complete transformer with $146$ numbers. It runs on your device each time you add a word. It knows four words and the full stop, and reads three of them at most.',
      'Each word becomes four numbers. A filled square is a positive number, and an empty one is negative. The larger the square, the further the number is from zero. No square means zero or almost zero. The lines show how much each word collects from itself and from the words before it, in two heads.',
      'The last word gives a score to each possible next word, and softmax turns the scores into chances. The numbers inside are not trained. They were chosen so that you can follow them. Large models work the same way, with billions of trained numbers.',
    ],
    parts: [],
    state: { ...withText(['Mia', 'calls']), stage: 4 },
    altText: values => {
      const text = textOf(values);
      const chances = chancesOf(text);
      return chances
        ? `The text “${sentence(text)}” runs through numbers, attention and a network to the chances of the next word: ${chances.map((chance, index) => `${TOKENS[index] === '.' ? 'full stop' : TOKENS[index]} ${twoPlaces(chance)}`).join(', ')}.`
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
      return [`Most likely next word: ${TOKENS[best] === '.' ? 'full stop' : TOKENS[best]}`, `Its chance is ${aboutShare(chances[best]!)}. Tap it to add it.`];
    },
    play: { key: 'stage', pace: 1300, end: values => (chancesOf(textOf(values)) ? 4 : 0), after: moved => ('stage' in moved ? 4 : 'play') },
  },
];

/** The first state of an instrument. */
export const firstValues = ({ parts, state }: Instrument): Values => ({ ...Object.fromEntries(parts.map(({ id, initial }) => [id, initial])), ...state });
