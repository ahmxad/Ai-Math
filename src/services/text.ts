import katex from 'katex';
import type { SymbolEntry } from '../contracts/curriculum.ts';

export type TextPart = { readonly text: string } | { readonly latex: string };

/** Splits text at `$...$`. A literal dollar sign is written `\$`. */
export function parseText(source: string): TextPart[] {
  return source.split(/(?<!\\)\$/).flatMap((part, index): TextPart[] => {
    if (index % 2 === 1) return [{ latex: part }];
    return part === '' ? [] : [{ text: part.replaceAll('\\$', '$') }];
  });
}

/** HTML and MathML made by KaTeX, which escapes its input. */
export const renderLatex = (latex: string, displayMode = false) =>
  katex.renderToString(latex, { displayMode, throwOnError: false });

const tokens = (latex: string) => latex.match(/\\[a-zA-Z]+|\S/g) ?? [];

/** The symbols that appear in a formula, in the order given. */
export function symbolsIn(latex: string, symbols: readonly SymbolEntry[]): SymbolEntry[] {
  const formula = tokens(latex).join(' ');
  return symbols.filter(symbol => ` ${formula} `.includes(` ${tokens(symbol.latex).join(' ')} `));
}
