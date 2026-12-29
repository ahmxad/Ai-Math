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
  // Without its last digits, which are only the error of this method: −1.125 must not become −1.1249999, or it is rounded the wrong way.
  return Number(((f(x + h) - f(x - h)) / (2 * h)).toFixed(6));
}

/** At most two decimals unless asked for more, with a real minus sign. */
export function formatNumber(value: number, decimals = 2): string {
  const rounded = Number(value.toFixed(decimals));
  return (rounded === 0 ? 0 : rounded).toString().replace('-', '−');
}

/** Enough decimals to tell apart the numbers that lie one `step` from each other. */
export const decimalsFor = (step: number): number => Math.max(2, 1 - Math.floor(Math.log10(step)));

/** LaTeX of a number as so many parts of a whole. Two of four parts stay 2/4: only a lesson may simplify. */
export function formatFraction(value: number, parts: number): string {
  const top = Math.round(value * parts);
  return top % parts === 0 ? formatNumber(value) : `${top < 0 ? '-' : ''}\\frac{${Math.abs(top)}}{${parts}}`;
}

/** Reads `3`, `-2`, `0.5`, `0,5`, `1/2`. Returns null when it is not a complete number. */
export function parseNumber(text: string): number | null {
  const match = /^([+-]?\d*[.,]?\d+)(?:\/(\d*[.,]?\d+))?$/.exec(text.replace(/\s/g, '').replace('−', '-'));
  if (!match) return null;
  const [top, bottom] = [match[1], match[2] ?? '1'].map(part => Number(part!.replace(',', '.')));
  const value = top! / bottom!;
  return Number.isFinite(value) ? value : null;
}

const LEVEL: Partial<Record<Expr['op'], number>> = { add: 1, sub: 1, neg: 1, mul: 2, pow: 3 };

/** LaTeX for showing an expression that the learner changes. */
export function toLatex(expr: Expr): string {
  /** Puts brackets around anything that binds less tightly than `level`. */
  const inner = (part: Expr, level: number) => {
    const first = part.op === 'mul' ? part.args[0] : part;
    const isNegative = first.op === 'rat' && first.num < 0;
    return (LEVEL[part.op] ?? 9) < level || isNegative ? `(${toLatex(part)})` : toLatex(part);
  };
  switch (expr.op) {
    case 'rat':
      return expr.den === 1 ? `${expr.num}` : `${expr.num < 0 ? '-' : ''}\\frac{${Math.abs(expr.num)}}{${expr.den}}`;
    case 'var':
      return expr.name;
    case 'const':
      return expr.name === 'pi' ? '\\pi' : 'e';
    case 'add':
      return expr.args.map((arg, index) => (index === 0 ? toLatex(arg) : inner(arg, 1))).join(' + ');
    case 'sub':
      return `${toLatex(expr.left)} - ${inner(expr.right, 2)}`;
    case 'neg':
      return `-${inner(expr.arg, 2)}`;
    case 'mul': {
      // A minus needs brackets only when something stands before it.
      const parts = expr.args.map((arg, index) => (index === 0 && arg.op === 'rat' ? toLatex(arg) : inner(arg, 2)));
      const [first, second] = expr.args;
      // A number in front of a letter or a bracket is written without a sign: 2x, 3(x - 2).
      const isCoefficient =
        parts.length === 2 && first.op === 'rat' && ['var', 'pow', 'add', 'sub'].includes(second.op);
      return parts.join(isCoefficient ? '' : ' \\cdot ');
    }
    case 'div':
      return `\\frac{${toLatex(expr.left)}}{${toLatex(expr.right)}}`;
    case 'pow':
      return `${inner(expr.base, 4)}^{${toLatex(expr.exponent)}}`;
    case 'sqrt':
      return `\\sqrt{${toLatex(expr.arg)}}`;
    case 'abs':
      return `|${toLatex(expr.arg)}|`;
    case 'log':
      return `${expr.base ? `\\log_{${toLatex(expr.base)}}` : '\\log'}(${toLatex(expr.arg)})`;
    case 'max':
    case 'min':
      return `\\${expr.op}(${expr.args.map(toLatex).join(', ')})`;
    default:
      return `\\${expr.op}(${toLatex(expr.arg)})`;
  }
}
