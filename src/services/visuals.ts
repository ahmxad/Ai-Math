import type { AxisRange, Expr, Matrix, MiniToken, VisualSpec } from '../contracts/curriculum.ts';
import { decimalsFor, evaluate, formatFraction, formatNumber, slopeAt, variablesIn, type Values } from './math.ts';
import { traceMini, type Traced } from './mini-transformer.ts';

export type VisualOf<K extends VisualSpec['kind']> = Extract<VisualSpec, { kind: K }>;

const RELATION = /=|\\(?:approx|leftarrow|coloneqq|in|ll|le|ge)(?![a-z])/;
/** A line without its subscripts and superscripts, because the equals sign of “i = 1” below a sum says nothing about the line. */
function level(latex: string): string {
  const next = latex.replace(/[_^]\{[^{}]*\}/g, '').replace(/(?<![_^])\{([^{}]*)\}/g, '($1)');
  return next === latex ? latex : level(next);
}
/** The lines of an equation, in groups: one for each formula. A phone breaks a long formula into lines, and a laptop has room to join them again. A line of its own compares something. */
export function formulasOf(lines: VisualOf<'equation'>['lines']): readonly (readonly string[])[] {
  const formulas: string[][] = [];
  for (const { latex } of lines) {
    const at = RELATION.exec(level(latex).trimStart());
    if (formulas.length === 0 || (at && at.index > 0)) formulas.push([latex]);
    else formulas.at(-1)!.push(latex);
  }
  // With something empty beside it, a sign at the end of a line has the same space around it as inside a formula.
  return formulas.map(all => all.map((latex, index) => `${index > 0 ? '{}' : ''}${latex}${index < all.length - 1 ? '{}' : ''}`));
}

/** Something in a picture that the learner can change with a slider, the buttons or by dragging. */
export interface Parameter {
  readonly id: string;
  readonly label: string;
  readonly min: number;
  readonly max: number;
  readonly step: number;
  readonly initial: number;
}

/** Keeps a dragged or stepped value on the slider's own steps. */
export function snap(value: number, { min, max, step }: Parameter): number {
  const snapped = min + Math.round((value - min) / step) * step;
  return Number(Math.min(max, Math.max(min, snapped)).toFixed(9));
}

const alongX = (id: string, { min, max }: AxisRange, initial: number): Parameter => ({
  id,
  label: `$${id}$`,
  min,
  max,
  step: max - min > 10 ? 1 : 0.5,
  initial,
});

/** The same, but the ball stays on the paper: from the first place it goes only as far as the graph has a height inside the picture. */
function alongGraph(expression: Expr | undefined, id: string, xs: AxisRange, ys: AxisRange, initial: number): Parameter {
  const all = alongX(id, xs, initial);
  // With other letters, the height is not known here.
  if (!expression || variablesIn(expression).some(name => name !== id)) return all;
  const isOn = (x: number) => {
    const y = evaluate(expression, { [id]: x });
    return x >= all.min && x <= all.max && y >= ys.min && y <= ys.max;
  };
  let [min, max] = [initial, initial];
  while (isOn(min - all.step)) min -= all.step;
  while (isOn(max + all.step)) max += all.step;
  return { ...all, min, max };
}

const point = (x: AxisRange, y: AxisRange, first?: { readonly x: number; readonly y: number }): Parameter[] =>
  first
    ? [
        { id: 'x', label: 'Left and right', ...x, step: 1, initial: first.x },
        { id: 'y', label: 'Up and down', ...y, step: 1, initial: first.y },
      ]
    : [];

/**
 * What a learner can move in an `interactive` picture. In a slider lab, the parameter ids of the
 * step choose from `controllableIds` instead, and the step sets their range.
 */
export function visualParameters(visual: VisualSpec): Parameter[] {
  switch (visual.kind) {
    case 'number-line': {
      const [mark] = visual.marks;
      return mark
        ? [{ id: 'value', label: mark.label ?? 'Position', ...visual.range, step: visual.tick, initial: mark.value }]
        : [];
    }
    case 'arithmetic-groups':
      return visual.groups.map((count, index) => ({
        id: `group-${index + 1}`,
        label: `Group ${index + 1}`,
        min: 0,
        max: Math.max(10, count),
        step: 1,
        initial: count,
      }));
    case 'fraction': {
      const [{ numerator, denominator }] = visual.bars;
      return [{ id: 'numerator', label: 'Parts', min: 0, max: denominator, step: 1, initial: numerator }];
    }
    case 'equation-balance':
      return [{ id: visual.variable, label: `$${visual.variable}$`, min: 0, max: 10, step: 1, initial: 0 }];
    case 'function-graph':
      return [alongGraph(visual.functions[0]?.expression, visual.variable, visual.x, visual.y, Math.max(0, visual.x.min))];
    case 'coordinate-plane':
      return point(visual.x, visual.y, visual.points[0]);
    case 'vector-plane':
      return point(visual.x, visual.y, visual.vectors[0]);
    case 'derivative-tangent':
      return [alongGraph(visual.expression, visual.variable, visual.x, visual.y, visual.at)];
    case 'gradient-descent':
      return [{ id: 'steps', label: 'Moves made', min: 0, max: visual.steps, step: 1, initial: 0 }];
    case 'function-machine':
      // Further away, a power such as 2^x would be rounded to zero, which it never is.
      return [{ id: visual.variable, label: 'Input', min: -5, max: 5, step: 1, initial: visual.input }];
    case 'matrix-grid': {
      const [first, second] = visual.matrices;
      const columns = (visual.product && second ? second : first).rows[0].length;
      const choice = (id: 'row' | 'column', label: string, max: number): Parameter[] =>
        max > 1 ? [{ id, label, min: 1, max, step: 1, initial: visual.selected?.[id] ?? 1 }] : [];
      // A list has places. Rows and columns are words for tables.
      const isList = !visual.product && (first.rows.length === 1 || columns === 1);
      return [...choice('row', isList ? 'Place' : 'Row', first.rows.length), ...choice('column', isList ? 'Place' : 'Column', columns)];
    }
    case 'probability-chart':
      return [{ id: 'outcome', label: 'Outcome', min: 1, max: visual.outcomes.length, step: 1, initial: 1 }];
    case 'mini-transformer': {
      if (visual.texts.length > 1) return [{ id: 'text', label: 'Text', min: 1, max: visual.texts.length, step: 1, initial: 1 }];
      const { rows } = miniTables(visual, {}).at(-1)!;
      const choice = (id: 'row' | 'column', label: string, max: number): Parameter[] =>
        max > 1 ? [{ id, label, min: 1, max, step: 1, initial: visual.selected?.[id] ?? 1 }] : [];
      return [...choice('row', 'Row', rows.length), ...choice('column', 'Column', rows[0]!.length)];
    }
    default:
      return [];
  }
}

/** Every parameter id that moves something in this picture. */
export function controllableIds(visual: VisualSpec): string[] {
  const ids = visualParameters(visual).map(({ id }) => id);
  switch (visual.kind) {
    case 'function-graph':
      return [...new Set([...ids, ...visual.functions.flatMap(({ expression }) => variablesIn(expression))])];
    case 'derivative-tangent':
      return [...new Set([...ids, ...variablesIn(visual.expression), 'zoom'])];
    case 'gradient-descent':
      return [...ids, 'start', 'learning-rate'];
    default:
      return ids;
  }
}

/** What comes out of each machine, in order. */
export function machineOutputs(visual: VisualOf<'function-machine'>, values: Values): number[] {
  let value = values[visual.variable] ?? visual.input;
  return visual.machines.map(({ expression }) => (value = evaluate(expression, { [visual.variable]: value })));
}

/** Every row of the first table meets every column of the second. */
export const matrixProduct = (left: Matrix['rows'], right: Matrix['rows']): number[][] =>
  left.map(row => right[0].map((_, column) => row.reduce((sum, entry, index) => sum + entry * right[index]![column]!, 0)));

/** The text that the mini transformer reads now. */
export const miniText = (visual: VisualOf<'mini-transformer'>, values: Values): MiniToken[] =>
  visual.texts[(values.text ?? 1) - 1]!.filter(token => token !== undefined);

/** The tables in the picture, worked out for the text that is chosen. */
export function miniTables(visual: VisualOf<'mini-transformer'>, values: Values): Traced[] {
  const trace = traceMini(miniText(visual, values), visual);
  return visual.tables.map(table => trace[table]);
}

/** Positions of the ball, from the start to the last step taken. */
export function descentPath(visual: VisualOf<'gradient-descent'>, values: Values): number[] {
  const path = [values.start ?? visual.start];
  const rate = values['learning-rate'] ?? visual.learningRate;
  for (let step = 0; step < (values.steps ?? visual.steps); step++) {
    const x = path.at(-1)!;
    path.push(x - rate * slopeAt(visual.expression, visual.variable, x));
  }
  return path;
}

const OPERATOR = { count: '', add: '+', subtract: '-', multiply: '\\times', divide: '\\div' } as const;

/** A chance as it stands beside its bar. */
export const chance = (probability: number | null) => (probability === null ? '?' : `$${formatNumber(probability, 3)}$`);

const along = (value: number, ahead: string, behind: string) =>
  `$${formatNumber(Math.abs(value))}$ ${value < 0 ? behind : ahead}`;

/** What the picture shows right now, in words. This is also what a screen reader hears. */
export function describe(visual: VisualSpec, values: Values): string {
  const height = (expression: Expr, variable: string, x: number) =>
    formatNumber(evaluate(expression, { ...values, [variable]: x }));
  switch (visual.kind) {
    case 'number-line': {
      const value = values.value ?? visual.marks[0]?.value ?? 0;
      const written = visual.numbers === 'fractions' ? formatFraction(value, Math.round(1 / visual.tick)) : formatNumber(value, decimalsFor(visual.tick));
      return `Now at $${written}$`;
    }
    case 'fraction': {
      const [{ numerator, denominator }] = visual.bars;
      return `${values.numerator ?? numerator} of ${denominator} equal parts`;
    }
    case 'arithmetic-groups': {
      const counts = visual.groups.map((count, index) => values[`group-${index + 1}`] ?? count);
      const total = counts.reduce((sum, count) => sum + count, 0);
      if (visual.operation === 'count') return `There are $${total}$`;
      if (visual.operation === 'multiply' || visual.operation === 'divide') return `$${total}$ altogether`;
      const result = visual.operation === 'subtract' ? counts.reduce((left, count) => left - count) : total;
      return `$${counts.join(` ${OPERATOR[visual.operation]} `)} = ${result}$`;
    }
    case 'equation-balance': {
      const x = values[visual.variable] ?? 0;
      const left = evaluate(visual.left, { [visual.variable]: x });
      const right = evaluate(visual.right, { [visual.variable]: x });
      const verdict = Math.abs(left - right) < 1e-9 ? 'Balanced' : `The ${left > right ? 'left' : 'right'} side is heavier`;
      return `Left $${formatNumber(left)}$, right $${formatNumber(right)}$. ${verdict}.`;
    }
    case 'function-graph': {
      const x = values[visual.variable] ?? 0;
      const [first] = visual.functions;
      const moved = Object.keys(values);
      // A slider that moves only another curve: the height of the first one stays and says nothing.
      if (first && moved.length > 0 && ![visual.variable, ...variablesIn(first.expression)].some(id => moved.includes(id))) return '';
      if (!first) return '';
      const at = (place: number) => `$${height(first.expression, visual.variable, place)}$`;
      // Without a ball, the controls change the line itself. One height alone would not tell that it turns.
      if (moved.length > 0 && !moved.includes(visual.variable)) return `At $${visual.variable} = 0$ the height is ${at(0)}, and at $${visual.variable} = 1$ it is ${at(1)}`;
      return `At $${visual.variable} = ${formatNumber(x)}$ the height is ${at(x)}`;
    }
    case 'coordinate-plane':
    case 'vector-plane': {
      const [first, second] = visual.kind === 'vector-plane' ? visual.vectors : visual.points;
      const x = values.x ?? first?.x ?? 0;
      const y = values.y ?? first?.y ?? 0;
      const place = `${along(x, 'right', 'left')}, ${along(y, 'up', 'down')}`;
      return visual.kind === 'vector-plane' && visual.score && second ? `${place}. The score is $${formatNumber(x * second.x + y * second.y)}$.` : place;
    }
    case 'derivative-tangent': {
      const x = values[visual.variable] ?? visual.at;
      if (values.zoom !== undefined) return values.zoom > 1 ? `$${values.zoom}$ times closer` : 'The whole curve';
      const slope = slopeAt(visual.expression, visual.variable, x, values);
      return `At $${visual.variable} = ${formatNumber(x)}$ the slope is $${formatNumber(slope)}$`;
    }
    case 'gradient-descent': {
      const path = descentPath(visual, values);
      const x = path.at(-1)!;
      const taken = path.length - 1;
      return `After ${taken} ${taken === 1 ? 'move' : 'moves'}: $${visual.variable} = ${formatNumber(x)}$, height $${height(visual.expression, visual.variable, x)}$`;
    }
    case 'function-machine': {
      const outputs = machineOutputs(visual, values).map(value => `$${formatNumber(value)}$`);
      const between = outputs.slice(0, -1).map(output => `, then ${output}`);
      return `Input $${formatNumber(values[visual.variable] ?? visual.input)}$${between.join('')}, output ${outputs.at(-1)}`;
    }
    case 'matrix-grid': {
      const [first, second] = visual.matrices;
      const row = values.row ?? visual.selected?.row ?? 1;
      const column = values.column ?? visual.selected?.column ?? 1;
      const entries = first.rows[row - 1]!;
      if (!visual.product || !second) {
        const isList = first.rows.length === 1 || entries.length === 1;
        const [rowName, columnName] = [first.rowNames?.[row - 1], first.columnNames?.[column - 1]];
        const place = isList ? (rowName ?? columnName ?? `Place ${row * column}`) : `${rowName ?? `Row ${row}`}, ${columnName ?? `column ${column}`}`;
        return `${place}: $${formatNumber(entries[column - 1]!)}$`;
      }
      const written = (value: number) => (value < 0 ? `(${formatNumber(value)})` : formatNumber(value));
      const parts = entries.map((entry, index) => `${written(entry)} \\cdot ${written(second.rows[index]![column - 1]!)}`);
      return `$${parts.join(' + ')} = ${formatNumber(matrixProduct(first.rows, second.rows)[row - 1]![column - 1]!)}$`;
    }
    case 'probability-chart': {
      const { label, probability } = visual.outcomes[(values.outcome ?? 1) - 1]!;
      return `${label}: ${chance(probability)}`;
    }
    case 'mini-transformer': {
      const { rows, rowNames, columnNames, how } = miniTables(visual, values).at(-1)!;
      if (visual.texts.length > 1) {
        const chances = rows.map(([value]) => value!);
        const best = chances.indexOf(Math.max(...chances));
        return `The highest probability: “${rowNames[best]}”, about $${formatNumber(chances[best]!)}$`;
      }
      const row = (values.row ?? visual.selected?.row ?? 1) - 1;
      const column = (values.column ?? visual.selected?.column ?? 1) - 1;
      const name = [rowNames[row], columnNames?.[column]].filter(Boolean).map(token => `“${token}”`).join(', ');
      return `${name ? `${name}: ` : ''}$${how ? how(row, column) : formatNumber(rows[row]![column]!)}$`;
    }
    default:
      return '';
  }
}
