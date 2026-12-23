import katex from 'katex';
import type { LessonStep, SymbolEntry } from '../contracts/curriculum.ts';

export type TextPart = { readonly text: string } | { readonly latex: string };

/** Splits text at `$...$`. A literal dollar sign is written `\$`. */
export function parseText(source: string): TextPart[] {
  return source.split(/(?<!\\)\$/).flatMap((part, index): TextPart[] => {
    if (index % 2 === 1) return [{ latex: part }];
    return part === '' ? [] : [{ text: part.replaceAll('\\$', '$') }];
  });
}

/** HTML made by KaTeX, which escapes its input. It is hidden from screen readers: they get `speak`. */
export const renderLatex = (latex: string, displayMode = false) =>
  katex.renderToString(latex, { displayMode, throwOnError: false, output: 'html' });

/** A table, a power of ten and the variance are one token each: "bmatrix", "10" or the sigma alone say something else. */
const tokens = (latex: string) => latex.replaceAll('\\times 10^', '\\tentimes^').replaceAll('\\sigma^2', '\\variance').match(/\\(?:begin|end)\{\w+\}|\\[a-zA-Z]+|\S/g) ?? [];

/** Above a sum or product sign, on a turned table and on the letter R, what stands high is no power. */
const NO_POWER = /(?<=\\(?:sum|prod)_(?:\{[^{}]*\}|\S)|\\mathbb\{R\})\^|\^(?=\{?\\top)/g;

/** Letters of a word, the events in `P(A, B)` and the bracket after an E look like symbols that they are not. */
const NO_SYMBOL = /\\text\{[^{}]*\}|(?<=P\([^()]*)[AB]|(?<=\\mathbb\{E\}(?:_\{[^{}]*\})?)\[/g;

/** The symbols that appear in a formula, in the order given. */
export function symbolsIn(latex: string, symbols: readonly SymbolEntry[]): SymbolEntry[] {
  const formula = tokens(latex.replace(NO_SYMBOL, ' ').replace(NO_POWER, ' ')).join(' ');
  return symbols.filter(symbol =>
    (symbol.foundIn ?? [symbol.latex]).some(piece => ` ${formula} `.includes(` ${tokens(piece).join(' ')} `)),
  );
}

/** Every formula in a step that the learner sees before answering. */
export function formulasIn(step: LessonStep): string[] {
  const own = 'latex' in step && step.latex ? [step.latex] : [];
  const lines = step.type === 'spot-error' ? step.lines.map(({ latex }) => latex) : [];
  const texts = [
    step.prompt,
    ...(step.type === 'story' ? step.body : []),
    ...(step.type === 'mcq' ? step.choices.map(({ label }) => label) : []),
    ...(step.type === 'tap-build' ? step.tokens.map(({ label }) => label) : []),
    ...(step.type === 'match-pairs' ? step.pairs.flatMap(({ left, right }) => [left, right]) : []),
  ];
  const inline = texts.flatMap(parseText).flatMap(part => ('latex' in part ? [part.latex] : []));
  return [...own, ...lines, ...inline];
}
