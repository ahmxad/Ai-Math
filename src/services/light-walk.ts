/**
 * A sum of products as light: for each place, rods of glass hang one after the other, and their shadow on a ruler is as long as the product.
 * `2 · 3` is three rods with a shadow of 2 each. A rod with a number below zero leads to the left.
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
    const [rod, times] = arg.op === 'mul' && arg.args.length === 2 ? arg.args.map(wholeNumber) : [wholeNumber(arg), 1];
    if (rod == null || times == null) return null;
    const to = at + rod * times;
    parts.push({
      rod: times < 0 ? -rod : rod,
      count: Math.abs(times),
      from: at,
      to,
      written: arg.op === 'mul' ? `${sign(rod).replace(/[()]/g, '')} · ${sign(times)}` : sign(rod).replace(/[()]/g, ''),
    });
    at = to;
  }
  if (expr.args.filter(({ op }) => op === 'mul').length < 2) return null;
  const places = [0, ...parts.map(({ to }) => to), ...others];
  const [min, max] = [Math.min(...places) - 2, Math.max(...places) + 2];
  const rods = parts.reduce((sum, { count }) => sum + count, 0);
  return max - min > LONGEST || rods > MOST_RODS ? null : { parts, min, max };
}
