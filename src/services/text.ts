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
  // Without this, a line could end after a times sign, so that a product falls apart, or before three dots.
  katex.renderToString(latex.replace(/\\(cdot|times)(?![a-zA-Z])/g, '\\$1\\nobreak ').replace(/([+-]) *\\dots/g, '$1\\nobreak \\dots'), { displayMode, throwOnError: false, output: 'html' });

/** What means one thing as a whole. Its letters alone would say something else. */
const WHOLE: readonly (readonly [RegExp, string])[] = [
  [/\\times 10\^/g, '\\tentimes^'],
  [/\\sigma\^2/g, '\\variance'],
  // With an input behind it, sigma is the sigmoid.
  [/\\sigma(?=['(])/g, '\\sigmoid'],
  // A name written in upright letters is one sign: its letters say nothing.
  [/\\operatorname\{(\w+)\}/g, '\\$1'],
  [/\\mathbb\{E\}/g, '\\expected'],
  [/\\mathcal\{B\}/g, '\\batch'],
  [/\\hat\{y\}/g, '\\prediction'],
  [/\\mathcal\{N\}/g, '\\normal'],
  // The curly O of some papers and the plain one of others count the same work. Alone, O is a table.
  [/(?:\\mathcal\{O\}|O) *(?=\()/g, '\\order'],
  // The label is already without its ^ here.
  [/W O/g, '\\mixer'],
  [/(?:D|\\mathbb\{D\})_\{\\mathrm\{KL\}\}/g, '\\kl'],
  // Tokens before place t, or from 1 to T. The small sign compares nothing.
  [/_\{(?:<\w|\w:\w)\}/g, '_\\range'],
  // A number of an example, neither a power nor a calculation.
  [/\^\{\(\w\)\}/g, '\\example'],
  // In front of a number alone, the wave says “about”.
  [/^\\sim(?= *\d)/g, '\\approx'],
  // The same letters one move earlier are no places of a list.
  [/(?<=[mvg])_\{t-1\}/g, '_\\last'],
  // A star, a bar or a hat makes a new name. Only the hat on y is the prediction.
  [/\^\*/g, '\\star'],
  [/\\(?:hat|bar|tilde)\{[^{}]*\}/g, '\\mark'],
  // Inside a formula, alpha without small letters is a learning rate and no share of attention.
  [/\\alpha(?!_|$)/g, '\\eta'],
  // A bold letter is a list or a table, whatever the thin letter means.
  [/\\(?:mathbf|boldsymbol)\{[^{}]*\}/g, '\\bold'],
  // Around a set or a text, the lines count. Around a number, they take away the sign.
  [/\\lvert(?= *(?:\\batch|\\mathcal|S|y \\rvert))/g, '\\size'],
  // Any other curly letter is a name that its paper explains.
  [/\\mathcal\{\w\}/g, '\\curly'],
];

const tokens = (latex: string) => WHOLE.reduce((text, [whole, token]) => text.replaceAll(whole, token), latex).match(/\\(?:begin|end)\{\w+\}|\\[a-zA-Z]+|\S/g) ?? [];

/** Above a sum or product sign, on a turned table and on the letter R, what stands high is no power. A raised capital letter is a label. */
const NO_POWER = /(?<=\\(?:sum|prod|\})_(?:\{[^{}]*\}|\S)|\\mathbb\{R\})\^|\^(?=\{?\\top|[A-Z])/g;

/** Letters of a word, the events in `P(A, B)` and the bracket after an E look like symbols that they are not. */
const NO_SYMBOL = /\\text\{[^{}]*\}|(?<=P\([^()]*)[AB]|(?<=\\mathbb\{E\}(?:_(?:\{(?:[^{}]|\{[^{}]*\})*\}|\w))? *)\[|(?<=\\mathbb\{D\}_\{\\mathrm\{KL\}\} *)\[/g;

/** The transposed table of older papers: a raised T behind a capital letter. */
export const RAISED_T = /(?<=[A-Z])\^(?:T(?![a-zA-Z])|\{T\})/g;

/** The pieces that symbols are found by, as they stand in a formula. They never change, so each is read once. */
const PIECES = new Map<string, string>();
const pieceOf = (latex: string) => PIECES.get(latex) ?? PIECES.set(latex, ` ${tokens(latex).join(' ')} `).get(latex)!;

/** The symbols that appear in a formula, in the order given. */
export function symbolsIn(latex: string, symbols: readonly SymbolEntry[]): SymbolEntry[] {
  // The space at the end tells a formula from the piece that a symbol is found by.
  const formula = tokens(`${latex.replace(RAISED_T, '^{\\top}').replace(NO_SYMBOL, ' ').replace(NO_POWER, ' ')} `).join(' ');
  return symbols.filter(symbol =>
    (symbol.foundIn ?? [symbol.latex]).some(piece => ` ${formula} `.includes(pieceOf(piece))),
  );
}

/** How a symbol looks in this formula: a matrix is a W in one lesson and an A in another one. */
export const signIn = (latex: string, symbol: SymbolEntry) =>
  symbolsIn(latex, [{ ...symbol, foundIn: [symbol.latex] }]).length > 0
    ? symbol.latex
    : (symbol.foundIn?.find(piece => /^[A-Za-z]$/.test(piece) && symbolsIn(latex, [{ ...symbol, foundIn: [piece] }]).length > 0) ?? symbol.latex);

/** Every formula in a step that the learner sees before answering. */
export function formulasIn(step: LessonStep): string[] {
  const own = 'latex' in step && step.latex ? [step.latex] : [];
  const shown = step.visual?.kind === 'equation' ? step.visual.lines.map(({ latex }) => latex) : [];
  const lines = step.type === 'spot-error' ? step.lines.map(({ latex }) => latex) : [];
  const texts = [
    step.prompt,
    ...(step.type === 'story' ? step.body : []),
    ...(step.type === 'mcq' ? step.choices.map(({ label }) => label) : []),
    ...(step.type === 'tap-build' ? step.tokens.map(({ label }) => label) : []),
    ...(step.type === 'match-pairs' ? step.pairs.flatMap(({ left, right }) => [left, right]) : []),
  ];
  const inline = texts.flatMap(parseText).flatMap(part => ('latex' in part ? [part.latex] : []));
  return [...own, ...shown, ...lines, ...inline];
}
