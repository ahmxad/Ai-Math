import { expect, test } from 'vitest';
import type { SymbolEntry } from '../../src/contracts/curriculum.ts';
import { parseText, signIn, symbolsIn } from '../../src/services/text.ts';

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

test('the brackets of an expected value and of a KL divergence are no vector', () => {
  const isVector = (latex: string) => symbolsIn(latex, [{ latex: '[' } as unknown as SymbolEntry]).length === 1; // The rest is not read.
  expect(['\\mathbb{E}[X]', '\\mathbb{E}_t[t^2]', '\\mathbb{E}_{x \\sim \\mathcal{D}} [r]', '\\mathbb{D}_{\\mathrm{KL}} [p]'].map(isVector)).toEqual([false, false, false, false]);
  expect(isVector('\\mathbb{E}[X] = [1, 2]')).toBe(true);
});

test('a symbol is shown as it looks in this formula', () => {
  const matrix = { latex: 'W', foundIn: ['W', 'A', 'B', '\\begin{bmatrix}'] } as unknown as SymbolEntry; // The rest is not read.
  expect(signIn('AB = C', matrix)).toBe('A');
  expect(signIn('A W', matrix)).toBe('W');
  expect(signIn('\\begin{bmatrix} 1 \\end{bmatrix}', matrix)).toBe('W');
});

test('only a real power is called a power', () => {
  const isPower = (latex: string) => symbolsIn(latex, [{ latex: 'x^2', foundIn: ['^'] } as unknown as SymbolEntry]).length === 1;
  expect(['x^2', '\\sum_{i=1}^{3} x_i^2', 'A^{\\top} + e^x'].map(isPower)).toEqual([true, true, true]);
  expect(['\\sum_{i=1}^{3} x_i', '\\prod_{i=1}^{3} x_i', '\\sum_i^n x_i', 'A^{\\top}', '\\mathbb{R}^{2 \\times 3}'].map(isPower)).toEqual([false, false, false, false, false]);
});

test('letters of a word, events and the bracket after an E are not called symbols', () => {
  const symbols = ['e', 'x', 'A', 'B', '[', '\\mid'].map(latex => ({ latex }) as unknown as SymbolEntry);
  const found = (latex: string) => symbolsIn(latex, symbols).map(symbol => symbol.latex);
  expect(found('P(\\text{red box}) = 0.3')).toEqual([]);
  expect(found('P(A, B) = P(A) \\cdot P(B \\mid A)')).toEqual(['\\mid']);
  expect(found('\\mathbb{E}[x] + \\mathbb{E}_{x \\sim p}[x]')).toEqual(['x']);
  expect(found('A [3, 1] + e^x')).toEqual(['e', 'x', 'A', '[']);
});

test('the variance is one symbol, and holds neither the standard deviation nor a power', () => {
  const symbols = ['\\sigma^2', '\\sigma', '^'].map(latex => ({ latex }) as unknown as SymbolEntry);
  const found = (latex: string) => symbolsIn(latex, symbols).map(symbol => symbol.latex);
  expect(found('\\sigma^2 = 4')).toEqual(['\\sigma^2']);
  expect(found('\\sigma = \\sqrt{\\sigma^2}')).toEqual(['\\sigma^2', '\\sigma']);
  expect(found('\\mu + 2 \\sigma')).toEqual(['\\sigma']);
});

test('sigma with an input is the sigmoid, and softmax, a batch and a prediction hold no letters', () => {
  const symbols = ['\\sigma', '\\sigma(', "\\sigma'", '\\operatorname{softmax}', '\\mathcal{B}', '\\hat{y}', 'x', 'y', 'B'].map(latex => ({ latex }) as unknown as SymbolEntry);
  const found = (latex: string) => symbolsIn(latex, symbols).map(symbol => symbol.latex);
  expect(found('\\sigma(2) = 0.88')).toEqual(['\\sigma(']);
  expect(found("\\sigma'(2)")).toEqual(["\\sigma'"]);
  expect(found('\\sigma = 3')).toEqual(['\\sigma']);
  expect(found('\\operatorname{softmax}(s) + \\mathcal{B} + \\hat{y}')).toEqual(['\\operatorname{softmax}', '\\mathcal{B}', '\\hat{y}']);
});

test('signs that papers write in their own way are found for what they mean', () => {
  const symbols = ['\\approx', '\\sim', 'T', '\\top', '^', '<', '\\eta', '\\alpha', '\\epsilon', '\\bold', '\\star', '\\mark', '\\hat', '\\lvert x', '\\size', '\\kl', '\\example', '\\range', 'K'].map(latex => ({ latex }) as unknown as SymbolEntry);
  const found = (latex: string) => symbolsIn(latex, symbols).map(symbol => symbol.latex);
  expect(found('QK^T')).toEqual(['\\top', 'K']);
  expect(found('s / T')).toEqual(['T']);
  expect(found('\\sim 100')).toEqual(['\\approx']);
  expect(found('x \\sim p')).toEqual(['\\sim']);
  expect(found('\\alpha \\cdot m')).toEqual(['\\eta']);
  expect(found('\\alpha_{ij}')).toEqual(['\\alpha']);
  expect(found('\\boldsymbol{\\epsilon} + \\epsilon')).toEqual(['\\epsilon', '\\bold']);
  expect(found('\\bar{\\alpha}_t \\mathbf{x}')).toEqual(['\\bold', '\\mark']);
  expect(found('\\lvert S \\rvert + \\lvert y \\rvert')).toEqual(['\\size']);
  expect(found('\\lvert \\mathcal{B} \\rvert')).toEqual(['\\size']);
  expect(found('\\lvert x \\rvert')).toEqual(['\\lvert x']);
  expect(found('D_{\\mathrm{KL}}(p \\| q)')).toEqual(['\\kl']);
  expect(found('x^{(i)} + y_{<t} + x_{1:T}')).toEqual(['\\example', '\\range']);
  expect(found('\\theta^* + \\hat{m}_t')).toEqual(['\\star', '\\mark']);
});

test('a letter that names a table is not found where it means something else', () => {
  const symbols = ['Z', 'N', 'O', '\\mathcal{N}', 'O (', 'W O', 'W'].map(latex => ({ latex }) as unknown as SymbolEntry);
  const found = (latex: string) => symbolsIn(latex, symbols).map(symbol => symbol.latex);
  expect(found('N + O')).toEqual(['N', 'O']);
  expect(found('\\mathcal{N}(0, 1)')).toEqual(['\\mathcal{N}']);
  expect(found('O(n^2) + \\mathcal{O}(n)')).toEqual(['O (']);
  expect(found('W^O')).toEqual(['W O']);
  expect(found('\\mathcal{Z}')).toEqual([]);
});
