import { expect, test } from 'vitest';
import type { SymbolEntry } from '../../src/contracts/curriculum.ts';
import { parseText, symbolsIn } from '../../src/services/text.ts';

test('text is split into words and formulas, and an escaped dollar stays a dollar', () => {
  expect(parseText('Read $x + 2$ aloud. It costs \\$5.')).toEqual([
    { text: 'Read ' },
    { latex: 'x + 2' },
    { text: ' aloud. It costs $5.' },
  ]);
  expect(parseText('$3$')).toEqual([{ latex: '3' }]);
});

test('a formula finds its own symbols and no lookalikes', () => {
  const symbols = ['+', '=', '\\sum', '\\sigma', 'x', "f'(x)"].map(latex => ({ latex }) as SymbolEntry);
  const found = (latex: string) => symbolsIn(latex, symbols).map(symbol => symbol.latex);
  expect(found('2+3 = 5')).toEqual(['+', '=']);
  expect(found('\\sum_{i} x_i')).toEqual(['\\sum', 'x']);
  expect(found('\\max(1, 2)')).toEqual([]);
  expect(found("f'(x) = 2x")).toEqual(['=', 'x', "f'(x)"]);
});

test('a shape is not called a power of ten, and the word for a table holds no letters', () => {
  const symbols = [
    { latex: '10', foundIn: ['\\times 10^'] },
    { latex: 'shape', foundIn: ['\\times'] },
    { latex: 'x' },
    { latex: 'table', foundIn: ['\\begin{bmatrix}'] },
  ] as unknown as SymbolEntry[];
  const found = (latex: string) => symbolsIn(latex, symbols).map(symbol => symbol.latex);
  expect(found('3 \\times 10^{4}')).toEqual(['10']);
  expect(found('30 \\times 200')).toEqual(['shape']);
  expect(found('\\begin{bmatrix} 1 & 2 \\end{bmatrix}')).toEqual(['table']);
});

test('only a real power is called a power', () => {
  const isPower = (latex: string) => symbolsIn(latex, [{ latex: 'x^2', foundIn: ['^'] } as unknown as SymbolEntry]).length === 1;
  expect(['x^2', '\\sum_{i=1}^{3} x_i^2', 'A^{\\top} + e^x'].map(isPower)).toEqual([true, true, true]);
  expect(['\\sum_{i=1}^{3} x_i', '\\prod_{i=1}^{3} x_i', '\\sum_i^n x_i', 'A^{\\top}', '\\mathbb{R}^{2 \\times 3}'].map(isPower)).toEqual([false, false, false, false, false]);
});

test('the variance is one symbol, and holds neither the standard deviation nor a power', () => {
  const symbols = ['\\sigma^2', '\\sigma', '^'].map(latex => ({ latex }) as unknown as SymbolEntry);
  const found = (latex: string) => symbolsIn(latex, symbols).map(symbol => symbol.latex);
  expect(found('\\sigma^2 = 4')).toEqual(['\\sigma^2']);
  expect(found('\\sigma = \\sqrt{\\sigma^2}')).toEqual(['\\sigma^2', '\\sigma']);
  expect(found('\\mu + 2 \\sigma')).toEqual(['\\sigma']);
});
