import type { Expr } from '../contracts/curriculum.ts';

export type Values = Readonly<Record<string, number>>;

/** Approximate value, for drawing and for comparing answers. Exactness is SymPy's job. */
export function evaluate(expr: Expr, values: Values = {}): number {
  const at = (inner: Expr) => evaluate(inner, values);
  switch (expr.op) {
    case 'rat':
      return expr.num / expr.den;
    case 'var':
      return values[expr.name] ?? NaN;
    case 'const':
      return expr.name === 'pi' ? Math.PI : Math.E;
    case 'add':
      return expr.args.reduce((sum, arg) => sum + at(arg), 0);
    case 'mul':
      return expr.args.reduce((product, arg) => product * at(arg), 1);
    case 'max':
      return Math.max(...expr.args.map(at));
    case 'min':
      return Math.min(...expr.args.map(at));
    case 'sub':
      return at(expr.left) - at(expr.right);
    case 'div':
      return at(expr.left) / at(expr.right);
    case 'pow':
      return at(expr.base) ** at(expr.exponent);
    case 'neg':
      return -at(expr.arg);
    case 'log':
      return Math.log(at(expr.arg)) / (expr.base ? Math.log(at(expr.base)) : 1);
    default:
      return Math[expr.op](at(expr.arg));
  }
}

/** Names of all variables in an expression. */
export function variablesIn(expr: Expr): string[] {
  if (expr.op === 'var') return [expr.name];
  const children = Object.values(expr).flat().filter(part => typeof part === 'object') as Expr[];
  return [...new Set(children.flatMap(variablesIn))];
}

/** Slope of `expr` at `x`, by central difference. Accurate enough to draw and to round for display. */
export function slopeAt(expr: Expr, variable: string, x: number, values: Values = {}): number {
  const h = 1e-4;
  const f = (value: number) => evaluate(expr, { ...values, [variable]: value });
  return (f(x + h) - f(x - h)) / (2 * h);
}

/** At most two decimals, with a real minus sign. */
export function formatNumber(value: number): string {
  const rounded = Math.round(value * 100) / 100;
  return (rounded === 0 ? 0 : rounded).toString().replace('-', '−');
}

/** Reads `3`, `-2`, `0.5`, `0,5`, `1/2`. Returns null when it is not a complete number. */
export function parseNumber(text: string): number | null {
  const match = /^([+-]?\d*[.,]?\d+)(?:\/(\d*[.,]?\d+))?$/.exec(text.replace(/\s/g, '').replace('−', '-'));
  if (!match) return null;
  const [top, bottom] = [match[1], match[2] ?? '1'].map(part => Number(part!.replace(',', '.')));
  const value = top! / bottom!;
  return Number.isFinite(value) ? value : null;
}
