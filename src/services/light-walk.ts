/**
 * A sum of products as light: for each place, rods of glass hang one after the other, and their shadow on a ruler is as long as the product.
 * `2 · 3` is two rods with a shadow of 3 each, as the first lessons teach it: the first number counts the groups. A rod with a number below zero
 * leads to the left, and −3 · 2 is two rods of −3, because there cannot be −3 rods.
 */
import type { Expr } from '../contracts/curriculum.ts';

export interface WalkPart {
  /** The shadow of one rod. Below zero it points to the left. */
  readonly rod: number;
  readonly count: number;
  /** Where this part begins and ends on the ruler. */
  readonly from: number;
  readonly to: number;
  /** The product as it is written, or the number that is only added. */
  readonly written: string;
}
export interface Walk {
  readonly parts: readonly WalkPart[];
  readonly min: number;
  readonly max: number;
}

const wholeNumber = (expr: Expr) => (expr.op === 'rat' && expr.den === 1 ? expr.num : null);
const sign = (value: number) => (value < 0 ? `(−${-value})` : `${value}`);

/** Longer rulers and longer chains can no longer be counted on a phone. */
const LONGEST = 44;
const MOST_RODS = 16;

/** Null when the calculation is not a sum of at least two products of whole numbers, or too large to draw. `others` are numbers that must fit too. */
export function walkOf(expr: Expr, others: readonly number[] = []): Walk | null {
  if (expr.op !== 'add') return null;
  const parts: WalkPart[] = [];
  let at = 0;
  for (const arg of expr.args) {
    const [first, second] = arg.op === 'mul' && arg.args.length === 2 ? arg.args.map(wholeNumber) : [1, wholeNumber(arg)];
    if (first == null || second == null) return null;
    const to = at + first * second;
    const [count, rod] = first >= 0 ? [first, second] : second >= 0 ? [second, first] : [-first, -second];
    parts.push({
      rod,
      count,
      from: at,
      to,
      written: arg.op === 'mul' ? `${sign(first).replace(/[()]/g, '')} · ${sign(second)}` : sign(second).replace(/[()]/g, ''),
    });
    at = to;
  }
  if (expr.args.filter(({ op }) => op === 'mul').length < 2) return null;
  const places = [0, ...parts.map(({ to }) => to), ...others];
  const [min, max] = [Math.min(...places) - 2, Math.max(...places) + 2];
  const rods = parts.reduce((sum, { count }) => sum + count, 0);
  return max - min > LONGEST || rods > MOST_RODS ? null : { parts, min, max };
}

const number = (value: number) => `${value}`.replace('-', '−');
/** Says in words what is drawn when this many parts are lit. After a mistake it names the next part, but never the end. */
export function walkInWords({ parts }: Walk, lit: number): string {
  const moves = parts.slice(0, lit).map(({ from, to }, index) => `${index === 0 ? '' : to < from ? 'back ' : to > from ? 'on ' : 'still '}to ${number(to)}`);
  const next = parts[lit];
  if (!next) return `The shadows go ${moves.join(', ')}. There they end.`;
  return `${parts[lit - 1]!.written}: the shadow goes to ${number(parts[lit - 1]!.to)}. Now ${next.written}.`;
}
