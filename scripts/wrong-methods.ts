/**
 * Finds questions that a wrong method answers correctly, see docs/LESSON-STANDARD.md.
 *
 *   npm run check:methods [-- <lesson-slug ...>]     fails if a wrong method gives the right answer
 *   npm run check:methods -- --list <lesson-slug ...>  prints every method and what it gives
 *
 * Three sources. `slips` changes the proven calculation of a question in one typical way at a time. The files in
 * `gate/wrong-methods` list by hand what learners do with this question, also where nothing is calculated.
 * `shownBefore` finds results of the step before, for a learner who only repeats them.
 */
import { existsSync, readFileSync, readdirSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import type { AnswerCheck, Expr, Lesson, LessonStep } from '../src/contracts/curriculum.ts';
import { gradeMcq, gradeNumber, gradePair, gradeSlider, gradeSpotError, gradeTapBuild } from '../src/services/grading.ts';
import { evaluate, parseNumber } from '../src/services/math.ts';

export interface Method {
  /** What the learner does, such as "adds instead of multiplying". */
  readonly method: string;
  /**
   * Where it leads: a number such as "-3/4" for fill-number, the id of a choice or of a row, the ids of tokens in
   * order, a value for each slider, or the id of the right-hand pair for each left-hand one. `null`: nowhere, so
   * that the learner notices.
   */
  readonly answer: unknown;
  /** Only if it leads to the right answer, and the question cannot avoid that: why it does no harm. */
  readonly reason?: string;
}

/** A slip that `slips` finds and that leads to the right answer without doing harm, and why. */
export interface Exception {
  readonly slip: string;
  readonly reason: string;
}

export interface QuestionMethods {
  readonly methods: readonly Method[];
  readonly exceptions?: readonly Exception[];
}

const same = (a: number, b: number) => Math.abs(a - b) < 1e-9;
/** A result as an expression. It only has to be evaluated, so it need not be a whole number. */
const number = (num: number): Expr => ({ op: 'rat', num, den: 1 });
/** The form of a calculation without its numbers: -5 and -2 have the same one, 2 has another. In |2| the sign is no matter. */
const shape = (expr: Expr): string =>
  JSON.stringify(expr, (key, value: unknown) => (key === 'num' ? expr.op !== 'abs' && (value as number) < 0 : key === 'den' ? 0 : value));

/** All numbers without their minus, for a learner who does not see the signs. */
const unsigned = (expr: Expr): Expr => {
  if (expr.op === 'neg') return unsigned(expr.arg);
  if (expr.op === 'rat') return { ...expr, num: Math.abs(expr.num) };
  return JSON.parse(JSON.stringify(expr), (_, part: unknown) =>
    typeof part === 'object' && part !== null && 'op' in part && (part.op === 'rat' || part.op === 'neg') ? unsigned(part as Expr) : part,
  ) as Expr;
};
const hasMinus = (expr: Expr) => JSON.stringify(expr) !== JSON.stringify(unsigned(expr));
/** Does the proof only compare choices, or a choice with the right value? */
const compares = (expr: Expr) => /"op":"(max|min)"/.test(JSON.stringify(expr));

type Slip = readonly [name: string, expr: Expr];
type Args = readonly [Expr, Expr, ...Expr[]];

/** Every way to go wrong once in this calculation. */
export function slips(expr: Expr): Slip[] {
  const found: Slip[] = [];
  const say = (name: string, changed: Expr) => found.push([name, changed]);
  /** The same slip deeper inside. */
  const inside = (part: Expr, rebuild: (changed: Expr) => Expr) => {
    for (const [name, changed] of slips(part)) say(name, rebuild(changed));
  };
  /** Whoever goes wrong in one part goes wrong in every part of the same form. */
  const insideAll = (args: Args, rebuild: (changed: Args) => Expr) => {
    const kind = (name: string) => name.replace(/minus of .*/, 'minus');
    for (const form of new Set(args.map(shape))) {
      const alike = args.map(arg => (shape(arg) === form ? slips(arg) : null));
      const seen = new Map<string, number>();
      for (const [name] of alike.find(list => list !== null)!) {
        const rank = seen.get(kind(name)) ?? 0;
        seen.set(kind(name), rank + 1);
        const matching = (list: Slip[] | null) => list?.filter(([other]) => kind(other) === kind(name))[rank]?.[1];
        say(name, rebuild(args.map((arg, i) => matching(alike[i]!) ?? arg) as unknown as Args));
      }
    }
  };
  switch (expr.op) {
    case 'rat':
      if (expr.num < 0) say(`loses the minus of ${expr.num}`, { ...expr, num: -expr.num });
      break;
    case 'neg':
      say('loses a minus', expr.arg);
      inside(expr.arg, arg => ({ op: 'neg', arg }));
      break;
    case 'add':
    case 'mul': {
      const { op } = expr;
      const args = expr.args as Args;
      args.forEach((_, i) => {
        const others = args.filter((_part, index) => index !== i);
        say(`leaves out part ${i + 1} of a ${op === 'add' ? 'sum' : 'multiplication'}`, others.length === 1 ? others[0]! : { op, args: others as unknown as Args });
      });
      // Two lost minuses in one multiplication cancel. Whoever sees no minus at all is tried in `automatic`.
      insideAll(args, changed => ({ op, args: changed }));
      if (op === 'mul') {
        const right = evaluate(expr);
        found.splice(0, found.length, ...found.filter(([name, changed]) => !name.startsWith('loses') || !same(evaluate(changed), right)));
      }
      say(op === 'add' ? 'multiplies instead of adding' : 'adds instead of multiplying', { op: op === 'add' ? 'mul' : 'add', args });
      if (args.length === 2) {
        const [left, right] = args;
        if (op === 'add') say('takes away instead of adding', { op: 'sub', left, right });
        if (op === 'mul') say('divides instead of multiplying', { op: 'div', left, right });
        // a + b * c read from left to right, and a * (b + c) with only one part multiplied.
        if (op === 'add' && right.op === 'mul') {
          const [first, ...rest] = right.args;
          say('adds before multiplying', { op: 'mul', args: [{ op: 'add', args: [left, first] }, ...rest] as unknown as Args });
        }
        if (left.op === 'mul') {
          // a * b + c, with c added to b first.
          const last = left.args.length - 1;
          const args = left.args.map((arg, i) => (i === last ? { op: 'add', args: [arg, right] } : arg)) as unknown as Args;
          if (op === 'add') say('adds before multiplying', { op: 'mul', args });
        }
        const name = 'multiplies only the first part of the bracket';
        if (op === 'mul' && right.op === 'add') {
          const [first, ...rest] = right.args;
          say(name, { op: 'add', args: [{ op: 'mul', args: [left, first] }, ...rest] as unknown as Args });
        }
        if (op === 'mul' && right.op === 'sub') say(name, { ...right, left: { op: 'mul', args: [left, right.left] } });
      }
      break;
    }
    case 'sub':
    case 'div': {
      const { op, left, right } = expr;
      say(op === 'sub' ? 'takes away the wrong way round' : 'divides the wrong way round', { op, left: right, right: left });
      say(op === 'sub' ? 'adds instead of taking away' : 'multiplies instead of dividing', { op: op === 'sub' ? 'add' : 'mul', args: [left, right] });
      if (op === 'div') say('takes away instead of dividing', { op: 'sub', left, right });
      say('leaves out the second number', left);
      say('leaves out the first number', right);
      if (op === 'sub' && right.op === 'mul') {
        const [first, ...rest] = right.args;
        say('takes away before multiplying', { op: 'mul', args: [{ op: 'sub', left, right: first }, ...rest] as unknown as Args });
      }
      if (op === 'sub' && left.op === 'mul') {
        const last = left.args.length - 1;
        const args = left.args.map((arg, i) => (i === last ? { op: 'sub', left: arg, right } : arg)) as unknown as Args;
        say('takes away before multiplying', { op: 'mul', args });
      }
      insideAll([left, right], ([first, second]) => ({ op, left: first, right: second }));
      // (4 - 1) / (7 - 1) and (1 - 4) / (1 - 7) are both right.
      if (left.op === 'sub' && right.op === 'sub') {
        const value = evaluate(expr);
        found.splice(0, found.length, ...found.filter(([name, changed]) => !name.includes('wrong way round') || !same(evaluate(changed), value)));
      }
      break;
    }
    case 'pow': {
      const { base, exponent } = expr;
      say('multiplies by the number on top', { op: 'mul', args: [base, exponent] });
      say('swaps the number and the power', { op: 'pow', base: exponent, exponent: base });
      say('forgets the power', base);
      if (base.op === 'rat' && base.num < 0) say('puts the minus in front of the power', { op: 'neg', arg: { op: 'pow', base: { ...base, num: -base.num }, exponent } });
      // A square and a distance are the same for a number and its opposite.
      const isEven = exponent.op === 'rat' && exponent.den === 1 && exponent.num % 2 === 0;
      for (const [name, changed] of slips(base)) {
        if (!isEven || !same(evaluate(changed), -evaluate(base))) say(name, { op: 'pow', base: changed, exponent });
      }
      inside(exponent, changed => ({ op: 'pow', base, exponent: changed }));
      break;
    }
    case 'max':
    case 'min': {
      say(`takes the ${expr.op === 'max' ? 'smallest' : 'largest'}`, { op: expr.op === 'max' ? 'min' : 'max', args: expr.args });
      const distances = expr.args.map((arg): Expr => ({ op: 'abs', arg }));
      if (expr.args.some(arg => evaluate(arg) < 0)) {
        const chosen = distances.map((distance, i) => ({ distance: evaluate(distance), arg: expr.args[i]! }));
        chosen.sort((a, b) => (expr.op === 'max' ? b.distance - a.distance : a.distance - b.distance));
        // With a tie the learner notices that something is wrong.
        if (!same(chosen[0]!.distance, chosen[1]!.distance)) say('compares without the minus signs', chosen[0]!.arg);
      }
      expr.args.forEach((arg, i) => {
        if (expr.op === 'max' && expr.args.length === 2 && arg.op === 'rat' && arg.num === 0) say('forgets to cut off', expr.args[1 - i]!);
      });
      insideAll(expr.args, args => ({ ...expr, args }));
      break;
    }
    case 'sqrt':
    case 'abs':
    case 'exp':
      say(`forgets ${{ sqrt: 'the root', abs: 'the absolute value', exp: 'the power of e' }[expr.op]}`, expr.arg);
      for (const [name, arg] of slips(expr.arg)) {
        if (expr.op !== 'abs' || !same(evaluate(arg), -evaluate(expr.arg))) say(name, { op: expr.op, arg });
      }
      break;
    case 'log':
      say('forgets the log', expr.arg);
      if (expr.base) say('divides instead of asking for the power', { op: 'div', left: expr.arg, right: expr.base });
      inside(expr.arg, arg => ({ ...expr, arg }));
      break;
    default:
      break;
  }
  return found;
}

const put = (expr: Expr, values: Readonly<Record<string, Expr>>): Expr => {
  if (expr.op === 'var') return values[expr.name] ?? expr;
  return Object.fromEntries(
    Object.entries(expr).map(([key, part]) => [
      key,
      Array.isArray(part) ? part.map(one => put(one as Expr, values)) : typeof part === 'object' ? put(part as Expr, values) : part,
    ]),
  ) as unknown as Expr;
};

/** ax + b = c, solved with one slip. */
function equationSlips({ left, right, variable }: Extract<AnswerCheck, { kind: 'equation' }>): Slip[] {
  const at = (x: number) => evaluate(left, { [variable]: x }) - evaluate(right, { [variable]: x });
  const slope = at(1) - at(0);
  if (!same(at(2) - at(1), slope) || !same(at(5) - at(0), 5 * slope)) return [];
  const f = (x: number) => evaluate(left, { [variable]: x });
  const [b, c] = [f(0), evaluate(right, { [variable]: 0 })];
  const a = f(1) - b;
  const results: [string, number][] = [
    ['adds the number on the same side again', (c + b) / a],
    ['forgets to divide', c - b],
    ['adds, and forgets to divide', c + b],
    ['takes away instead of dividing', c - b - a],
    ['multiplies instead of dividing', (c - b) * a],
    ['divides first', c / a - b],
    ['puts the output in as the input', f(c)],
    ['copies the right side', c],
    ['loses the minus', -(c - b) / a],
  ];
  return results
    .filter(([name]) => !(a === 1 && /divid/.test(name)) && !(b === 0 && /same side|adds|divides first/.test(name)))
    .map(([name, value]) => [name, number(value)]);
}

const checkOf = (step: LessonStep): AnswerCheck | null => {
  if (step.type === 'fill-number') return step.check;
  if ((step.type === 'mcq' || step.type === 'tap-build') && step.verification.kind === 'machine') return step.verification.check;
  return null;
};

/** Numbers a learner can copy from the question, without powers and bases. */
const numbersIn = (text: string) =>
  [...text.matchAll(/(?<![\d.^_]|[\^_]\{)-?\d+(?:\.\d+)?/g)].map(([number]) => Number(number)).filter((number, i, all) => all.indexOf(number) === i);

/** Slips in the proven calculation, with the value each one gives. */
export function automatic(step: LessonStep): { readonly slip: string; readonly value: number }[] {
  const check = checkOf(step);
  if (!check) return [];
  const found: Slip[] = [];
  if (check.kind === 'numeric') {
    // The proof of "which is the largest?" compares the choices. Only choosing by another rule is a method there.
    const isComparison = step.type === 'mcq' && compares(check.expression);
    found.push(...slips(check.expression).filter(([name]) => !isComparison || /^takes the (small|larg)est|^compares/.test(name)));
    if (!isComparison && hasMinus(check.expression)) found.push(['sees no minus sign', unsigned(check.expression)]);
  }
  if (check.kind === 'substitution') {
    found.push(...slips(check.expression).map(([name, expr]): Slip => [name, put(expr, check.at)]));
    const whole = put(check.expression, check.at);
    if (hasMinus(whole)) found.push(['sees no minus sign', unsigned(whole)]);
    for (const [variable, value] of Object.entries(check.at)) {
      found.push(...slips(value).map(([name, changed]): Slip => [name, put(check.expression, { ...check.at, [variable]: changed })]));
    }
  }
  if (check.kind === 'equation') found.push(...equationSlips(check));
  if (step.type === 'fill-number') {
    const numbers = numbersIn(step.prompt);
    found.push(...numbers.map((n): Slip => [`copies ${n}`, number(n)]));
    // One calculation with two numbers is the whole task in "What is 3 + 4?". Everywhere else it is a guess.
    const isLeaf = (part: unknown) => typeof part !== 'object' || ['rat', 'var'].includes((part as Expr).op);
    const isOneMove = 'expression' in check
      ? Object.values(check.expression).flat().every(isLeaf)
      : check.kind === 'equation' && Object.values(check.left).flat().every(isLeaf);
    // With more than four numbers nobody guesses a pair, but one of the many pairs often fits by chance.
    if (!isOneMove && numbers.length < 5) {
      numbers.filter(n => n !== 0).forEach((a, i, numbers) =>
        numbers.slice(i + 1).forEach(b => {
          const pair = `${a} and ${b} from the question`;
          found.push([`adds ${pair}`, number(a + b)], [`multiplies ${pair}`, number(a * b)]);
          found.push([`subtracts ${pair}`, number(a - b)], [`subtracts ${pair}, the other way round`, number(b - a)]);
          found.push([`divides ${pair}`, number(a / b)], [`divides ${pair}, the other way round`, number(b / a)]);
        }),
      );
    }
  }
  return found.map(([slip, expr]) => ({ slip, value: evaluate(expr) }));
}

/** Results in the step just before a question: its own answer, or what the formula and the sentences of a story end with. */
export function shownBefore(step: LessonStep | undefined): number[] {
  if (step?.type === 'fill-number') return [evaluate(step.answer)];
  if (step?.type !== 'story') return [];
  const ends = [
    ...(step.latex ?? '').split(/\\quad|, /).map(row => /=\s*(-?\d+(?:\.\d+)?)\s*$/.exec(row)),
    ...step.body.flatMap(text => [...text.matchAll(/(?:\b(?:is|are|gives?|gets?|equals|to|value)|=) \$?(-?\d+(?:\.\d+)?)\$/g)]),
  ];
  return ends.flatMap(end => (end ? [Number(end[1])] : []));
}

/** The number that is right, where there is one. */
const rightNumber = (step: LessonStep): number | null => {
  if (step.type === 'fill-number') return evaluate(step.answer);
  if (step.type !== 'mcq') return null;
  const value = step.choices.find(({ correct }) => correct)?.value;
  return value ? evaluate(value) : null;
};

const isQuestion = (step: LessonStep) => step.type !== 'story' && !(step.type === 'slider-lab' && step.goal === null);

function isRight(step: LessonStep, answer: any): boolean { // any: it comes from a file; a shape that does not fit throws
  const known = (ids: readonly string[], id: unknown) => {
    if (typeof id !== 'string' || !ids.includes(id)) throw new Error(`there is no "${id}", only ${ids.join(', ')}`);
    return id;
  };
  switch (step.type) {
    case 'story':
      throw new Error('is not a question');
    case 'fill-number': {
      const number = typeof answer === 'string' ? parseNumber(answer) : null;
      if (number === null) throw new Error(`"${answer}" is not a number`);
      return gradeNumber(step, number).correct;
    }
    case 'mcq':
      return gradeMcq(step, known(step.choices.map(({ id }) => id), answer)).correct;
    case 'spot-error':
      return gradeSpotError(step, known(step.lines.map(({ id }) => id), answer)).correct;
    case 'tap-build':
      return gradeTapBuild(step, answer.map((id: unknown) => known(step.tokens.map(token => token.id), id))).correct;
    case 'match-pairs': {
      const ids = step.pairs.map(({ id }) => id);
      const pairs = Object.entries(answer);
      if (pairs.length === 0) throw new Error('names no pair');
      return pairs.every(([left, right]) => gradePair(step, known(ids, left), known(ids, right)).correct);
    }
    case 'slider-lab':
      return gradeSlider(step.goal!, answer).correct;
  }
}

/** What is wrong with the questions of a lesson, or with its list. */
export function problems(lesson: Lesson, listed: Readonly<Record<string, QuestionMethods>>): string[] {
  const found: string[] = [];
  for (const id of Object.keys(listed)) {
    if (!lesson.steps.some(step => step.id === id && isQuestion(step))) found.push(`${id}: is no question of this lesson`);
  }
  for (const [i, step] of lesson.steps.entries()) {
    if (!isQuestion(step)) continue;
    const { methods = [], exceptions = [] } = listed[step.id] ?? {};
    if (methods.length < 2) found.push(`${step.id}: fewer than two wrong methods are listed`);
    for (const { method, answer, reason } of methods) {
      try {
        const solves = answer !== null && isRight(step, answer);
        if (solves && !reason) found.push(`${step.id}: a wrong method gives the right answer: ${method}`);
        if (!solves && reason) found.push(`${step.id}: "${method}" fails, so it needs no reason`);
      } catch (error) {
        found.push(`${step.id}: "${method}": ${(error as Error).message}`);
      }
    }
    const right = rightNumber(step);
    const hits = right === null ? [] : [...new Set(automatic(step).filter(({ value }) => same(value, right)).map(({ slip }) => slip))];
    if (right !== null && shownBefore(lesson.steps[i - 1]).some(value => same(value, right))) hits.push('repeats a result of the step before');
    for (const slip of hits) {
      if (!exceptions.some(exception => exception.slip === slip)) found.push(`${step.id}: a slip gives the right answer ${right}: ${slip}`);
    }
    for (const { slip } of exceptions) {
      if (!hits.includes(slip)) found.push(`${step.id}: the exception "${slip}" is not needed`);
    }
  }
  return found;
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  const args = process.argv.slice(2);
  const isList = args[0] === '--list';
  const wanted = isList ? args.slice(1) : args;
  /** Levels whose lessons passed the gate. The pilot lessons lie outside these folders. */
  const paths = readdirSync('src/content/lessons', { recursive: true, encoding: 'utf8' }).filter(path => /\/.*\.json$/.test(path));
  let questions = 0;
  let tried = 0;
  let isFailed = false;
  for (const path of paths.sort()) {
    const lesson = JSON.parse(readFileSync(join('src/content/lessons', path), 'utf8')) as Lesson;
    const slug = lesson.id.replace('lesson.', '');
    if (wanted.length > 0 && !wanted.includes(slug)) continue;
    const file = `gate/wrong-methods/${slug}.json`;
    const listed = existsSync(file) ? (JSON.parse(readFileSync(file, 'utf8')) as Record<string, QuestionMethods>) : {};
    const asked = lesson.steps.filter(isQuestion);
    questions += asked.length;
    for (const step of asked) {
      const slipsHere = automatic(step);
      tried += slipsHere.length + (listed[step.id]?.methods.length ?? 0);
      if (!isList) continue;
      console.log(`\n${slug} ${step.id}: ${step.prompt}`);
      for (const { method, answer } of listed[step.id]?.methods ?? []) console.log(`  ${method}: ${JSON.stringify(answer)}`);
      for (const { slip, value } of slipsHere) console.log(`  (slip) ${slip}: ${value}`);
    }
    const here = problems(lesson, listed);
    if (here.length > 0) isFailed = true;
    for (const problem of here) console.error(`${slug} ${problem}`);
  }
  console.log(`${isFailed ? 'Failed' : 'No wrong method gives a right answer'}: ${tried} wrong methods tried on ${questions} question(s)`);
  process.exitCode = isFailed ? 1 : 0;
}
