import type { SymbolEntry } from '../contracts/curriculum.ts';

/** Symbols whose name, spoken form or LaTeX contains these letters. Without any, all of them. */
export function findSymbols(symbols: readonly SymbolEntry[], words: string): readonly SymbolEntry[] {
  const wanted = words.trim().toLowerCase();
  return symbols.filter(({ name, spokenAs, latex }) => [name, spokenAs, latex].some(text => text.toLowerCase().includes(wanted)));
}
