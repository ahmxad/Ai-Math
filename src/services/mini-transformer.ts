/**
 * The mini transformer of level 6: one block with two attention heads and 146 weights, small enough to follow by hand.
 * It is built like the first transformer, with the norm after each addition. Every number in the lessons comes from here.
 * The weights were chosen by people and a search, not by training. They are whole numbers, so that nothing is rounded early.
 */
import type { MiniTable, MiniToken } from '../contracts/curriculum.ts';
import { formatNumber } from './math.ts';

type Rows = readonly (readonly number[])[];

/** The vocabulary, in the order of the rows of E. */
export const TOKENS: readonly MiniToken[] = ['Mia', 'Tom', 'calls', 'helps', '.'];

export const WEIGHTS = {
  E: [[2, 0, 1, 0], [2, 0, -1, 0], [0, 2, 1, 0], [0, 2, -1, 0], [0, 0, 0, 2]],
  P: [[0, 0, 0, -1], [0, 0, 0, 0], [0, 0, 0, 1]],
  Q1: [[0, 1, 0, 0], [1, 0, 0, -1], [0, 0, 0, 0], [0, 0, 0, 0]],
  K1: [[1, 0, 0, 0], [0, 1, 0, 0], [0, 0, 0, 0], [0, 0, 0, 1]],
  V1: [[0, 0], [1, 0], [0, 1], [0, 0]],
  Q2: [[1, 0, 0, 0], [1, 0, 0, 0], [0, 0, 0, 0], [0, 0, 0, 0]],
  K2: [[0, 0, 0, 0], [0, 0, 0, 0], [0, 0, 0, 0], [-2, 0, 0, 0]],
  V2: [[1, 0], [0, 0], [0, 1], [0, 0]],
  O: [[-2, 0, 0, 2], [0, 0, -1, 0], [1, 0, 0, 0], [0, 0, -1, 0]],
  W1: [[0, 2], [1, -1], [0, 0], [0, 0]],
  b1: [[2, 0]],
  W2: [[0, -1, 0, 0], [-1, 2, 0, -1]],
} as const satisfies Record<string, Rows>;

/** The entries of a query or key. Scores are divided by the root of it. */
const KEY_SIZE = 4;
/** Added to the variance, so that the norm never divides by zero. */
const EPSILON = 1e-5;

/** One table of the calculation. */
export interface Traced {
  /** LaTeX of its name. */
  readonly name: string;
  readonly rows: Rows;
  readonly rowNames: readonly string[];
  readonly columnNames?: readonly string[];
  /** LaTeX of how one entry was worked out, counted from 0. Weights and vectors that are only looked up have none. */
  readonly how?: (row: number, column: number) => string;
}

const transpose = (rows: Rows): number[][] => rows[0]!.map((_, column) => rows.map(row => row[column]!));
const times = (left: Rows, right: Rows): number[][] =>
  left.map(row => right[0]!.map((_, column) => row.reduce((sum, entry, index) => sum + entry * right[index]![column]!, 0)));
const plus = (left: Rows, right: Rows): number[][] => left.map((row, i) => row.map((entry, j) => entry + right[i]![j]!));

function softmax(scores: readonly number[]): number[] {
  const powers = scores.map(Math.exp);
  const sum = powers.reduce((total, power) => total + power, 0);
  return powers.map(power => power / sum);
}

const mean = (row: readonly number[]) => row.reduce((sum, entry) => sum + entry, 0) / row.length;
const spread = (row: readonly number[]) => Math.sqrt(mean(row.map(entry => (entry - mean(row)) ** 2)) + EPSILON);
const normalise = (rows: Rows) => rows.map(row => row.map(entry => (entry - mean(row)) / spread(row)));

export const isRounded = (value: number) => Number.isFinite(value) && Math.abs(value - Number(value.toFixed(2))) > 1e-9;

const written = (value: number) => (Number.isFinite(value) ? formatNumber(value).replace('−', '-') : '-\\infty');
const inBrackets = (value: number) => (value < 0 ? `(${written(value)})` : written(value));
/** The sign before a result: numbers that are shown rounded do not give it exactly. */
const equals = (...values: readonly number[]) => (values.some(isRounded) ? '\\approx' : '=');

const dot = (left: readonly number[], right: readonly number[], bias?: number) => {
  const parts = left.map((entry, index) => `${inBrackets(entry)} \\cdot ${inBrackets(right[index]!)}`);
  const result = left.reduce((sum, entry, index) => sum + entry * right[index]!, bias ?? 0);
  return `${[...parts, ...(bias === undefined ? [] : [inBrackets(bias)])].join(' + ')} ${equals(...left, ...right, result)} ${written(result)}`;
};

export interface MiniOptions {
  readonly unmasked?: boolean;
  /** The names of the tables of a head carry its number. Before the lesson about several heads there is only one. */
  readonly numbered?: boolean;
}

/** Runs the model on a text and keeps every table on the way. Without the mask, each token also sees the later ones. */
export function traceMini(text: readonly MiniToken[], options: MiniOptions = {}): Record<MiniTable, Traced> {
  const rowNames = text;
  const places = text.map((_, index) => `${index + 1}`);
  const weights = (name: string, rows: Rows, names: readonly string[] = rows.map(() => '')): Traced => ({ name, rows, rowNames: names });
  const product = (name: string, left: Rows, right: Rows, extra: Partial<Traced> = {}): Traced => {
    const columns = transpose(right);
    return { name, rows: times(left, right), rowNames, how: (row, column) => dot(left[row]!, columns[column]!), ...extra };
  };
  const sum = (name: string, left: Rows, right: Rows): Traced => {
    const rows = plus(left, right);
    return {
      name,
      rows,
      rowNames,
      how: (i, j) => `${written(left[i]![j]!)} + ${inBrackets(right[i]![j]!)} ${equals(left[i]![j]!, right[i]![j]!, rows[i]![j]!)} ${written(rows[i]![j]!)}`,
    };
  };
  const norm = (name: string, before: Rows): Traced => {
    const rows = normalise(before);
    return {
      name,
      rows,
      rowNames,
      how: (i, j) => {
        const [middle, wide] = [mean(before[i]!), spread(before[i]!)];
        return `\\frac{${written(before[i]![j]!)} - ${inBrackets(middle)}}{${written(wide)}} \\approx ${written(rows[i]![j]!)}`;
      },
    };
  };
  const shares = (name: string, scores: Rows, columnNames: readonly string[]): Traced => {
    const rows = scores.map(softmax);
    return {
      name,
      rows,
      rowNames,
      columnNames,
      how: (i, j) => {
        const power = (score: number) => `e^{${written(score)}}`;
        return `\\frac{${power(scores[i]![j]!)}}{${scores[i]!.map(power).join(' + ')}} ${equals(rows[i]![j]!)} ${written(rows[i]![j]!)}`;
      },
    };
  };

  const looked = text.map(token => WEIGHTS.E[TOKENS.indexOf(token)]!);
  const x = sum('X', looked, WEIGHTS.P);

  const mark = (n: 1 | 2) => (options.numbered || n === 2 ? `_${n}` : '');
  const head = (n: 1 | 2) => {
    const at = mark(n);
    const q = product(`Q${at}`, x.rows, WEIGHTS[`Q${n}`]);
    const k = product(`K${at}`, x.rows, WEIGHTS[`K${n}`]);
    const v = product(`V${at}`, x.rows, WEIGHTS[`V${n}`]);
    const s = product(`Q${at}K${at}^{\\top}`, q.rows, transpose(k.rows), { columnNames: text });
    const divided = s.rows.map(row => row.map(score => score / Math.sqrt(KEY_SIZE)));
    const d: Traced = {
      name: `\\frac{Q${at}K${at}^{\\top}}{\\sqrt{d_k}}`,
      rows: divided,
      rowNames,
      columnNames: text,
      how: (i, j) => `\\frac{${written(s.rows[i]![j]!)}}{\\sqrt{${KEY_SIZE}}} = ${written(divided[i]![j]!)}`,
    };
    const hidden = divided.map((row, i) => row.map((score, j) => (j > i && !options.unmasked ? -Infinity : score)));
    const m: Traced = { name: d.name, rows: hidden, rowNames, columnNames: text };
    const a = shares(`A${at}`, hidden, text);
    const z = product(`Z${at}`, a.rows, v.rows);
    return { q, k, v, s, d, m, a, z };
  };
  const [one, two] = [head(1), head(2)];

  const both: Rows = text.map((_, i) => [...one.z.rows[i]!, ...two.z.rows[i]!]);
  const o = product('\\operatorname{Concat}(Z_1, Z_2) W^O', both, WEIGHTS.O);
  const added = sum('X + O', x.rows, o.rows);
  const normed = norm('N', added.rows);
  const columns = transpose(WEIGHTS.W1);
  const bias = WEIGHTS.b1[0];
  const before: Traced = {
    name: 'N W_1 + b_1',
    rows: times(normed.rows, WEIGHTS.W1).map(row => row.map((entry, j) => entry + bias[j]!)),
    rowNames,
    how: (i, j) => dot(normed.rows[i]!, columns[j]!, bias[j]!),
  };
  const bent = before.rows.map(row => row.map(entry => Math.max(0, entry)));
  const h: Traced = {
    name: 'H',
    rows: bent,
    rowNames,
    how: (i, j) => `\\max(0, ${written(before.rows[i]![j]!)}) ${equals(before.rows[i]![j]!)} ${written(bent[i]![j]!)}`,
  };
  const f = product('H W_2', h.rows, WEIGHTS.W2);
  const addedAgain = sum('N + F', normed.rows, f.rows);
  const y = norm('Y', addedAgain.rows);
  const scores = product('Y E^{\\top}', y.rows, transpose(WEIGHTS.E), { columnNames: TOKENS });
  const p = shares('P', scores.rows, TOKENS);
  const last = p.rows.at(-1)!;
  const next: Traced = {
    name: '\\text{next token}',
    rows: last.map(chance => [chance]),
    rowNames: TOKENS,
    how: row => p.how!(text.length - 1, row),
  };
  // What really comes next. After the last token of a whole sentence that is the full stop.
  const rightChances = p.rows.map((row, i) => row[TOKENS.indexOf(text[i + 1] ?? '.')]!);
  const loss: Traced = {
    name: '\\text{loss}',
    rows: rightChances.map(chance => [-Math.log(chance)]),
    rowNames,
    how: row => `-\\log ${written(rightChances[row]!)} \\approx ${written(-Math.log(rightChances[row]!))}`,
  };

  const numberOf = (token: MiniToken) => [TOKENS.indexOf(token) + 1];
  return {
    vocabulary: weights('\\text{number}', TOKENS.map(numberOf), TOKENS),
    numbers: weights('\\text{number}', text.map(numberOf), rowNames),
    similar: product('E E^{\\top}', WEIGHTS.E, transpose(WEIGHTS.E), { rowNames: TOKENS, columnNames: TOKENS }),
    E: weights('E', WEIGHTS.E, TOKENS),
    P: weights('\\text{places}', WEIGHTS.P, ['1', '2', '3']),
    'W-Q1': weights(`W${mark(1)}^Q`, WEIGHTS.Q1),
    'W-K1': weights(`W${mark(1)}^K`, WEIGHTS.K1),
    'W-V1': weights(`W${mark(1)}^V`, WEIGHTS.V1),
    'W-Q2': weights('W_2^Q', WEIGHTS.Q2),
    'W-K2': weights('W_2^K', WEIGHTS.K2),
    'W-V2': weights('W_2^V', WEIGHTS.V2),
    'W-O': weights('W^O', WEIGHTS.O),
    'W-1': weights('W_1', WEIGHTS.W1),
    'b-1': weights('b_1', WEIGHTS.b1),
    'W-2': weights('W_2', WEIGHTS.W2),
    tokens: weights('\\text{tokens}', looked, rowNames),
    places: weights('\\text{places}', WEIGHTS.P.slice(0, text.length), places),
    x,
    q1: one.q,
    k1: one.k,
    v1: one.v,
    s1: one.s,
    d1: one.d,
    m1: one.m,
    a1: one.a,
    z1: one.z,
    q2: two.q,
    k2: two.k,
    v2: two.v,
    s2: two.s,
    d2: two.d,
    m2: two.m,
    a2: two.a,
    z2: two.z,
    concat: weights('\\operatorname{Concat}(Z_1, Z_2)', both, rowNames),
    o,
    added,
    normed,
    before,
    h,
    f,
    'added-again': addedAgain,
    y,
    scores,
    p,
    next,
    loss,
  };
}
