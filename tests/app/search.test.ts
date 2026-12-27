import { expect, test } from 'vitest';
import { curriculum } from '../../src/services/content.ts';
import { find, findSymbols } from '../../src/services/search.ts';

const names = (words: string) => find(curriculum, words).map(({ kind, name }) => `${kind}: ${name}`);

test('things are found by name, by how they look, and with a typing mistake', () => {
  expect(names('chain rule').join()).toMatch(/Lesson: .*chain/i);
  expect(names('chian rule')).not.toEqual([]);
  expect(find(curriculum, 'upside-down triangle')[0]!.kind).toBe('Symbol');
  expect(names('attention is all you need').join()).toContain('Paper: ');
  expect(names('night').join()).toContain('Page: Appearance');
});

test('a sign that is typed or pasted finds its symbol', () => {
  const missing = ['=', '+', '-', '−', '<', '≤', '√', '∑', 'Σ', '≈', '∇', '∂', '∈', '∞', '·', '×', 'α', 'β', 'Δ', 'ε', 'η', 'θ', 'μ', 'σ', '⊙'].filter(sign => !find(curriculum, sign).some(({ kind }) => kind === 'Symbol'));
  expect(missing).toEqual([]);
  expect(find(curriculum, '=')[0]!.name).toBe('equals sign');
  // Greek mu, and the micro sign that looks the same.
  for (const sign of ['\u03bc', '\u00b5', 'mu']) expect(find(curriculum, sign)[0]!.name, sign).toBe('mean');
});

test('the symbols page finds a sign, and the words that the Lab uses', () => {
  const symbols = (words: string) => findSymbols(curriculum, words).map(({ id }) => id as string);
  for (const [words, id] of [['σ', 'deviation'], ['μ', 'mean'], ['√', 'root'], ['∝', 'proportional'], ['spread', 'deviation'], ['average', 'mean'], ['slope', 'derivative']])
    expect(symbols(words!), words).toContain(`symbol.${id}`);
  // One letter begins a word.
  expect(symbols('u').length).toBeLessThan(20);
  expect(symbols('zzzz')).toEqual([]);
});

test('nothing is invented, and every hit leads to an address of the app', () => {
  expect(names('xylophone')).toEqual([]);
  expect(names('   ')).toEqual([]);
  for (const words of ['probability', 'vector', 'log', 'e']) for (const { to } of find(curriculum, words)) expect(to).toMatch(/^\/[a-z]/);
});

test('a symbol lights the lesson that teaches it', () => {
  const taught = curriculum.symbols.filter(({ name }) => find(curriculum, name).some(({ kind, lessonIds }) => kind === 'Symbol' && lessonIds.length === 1));
  expect(taught.length).toBeGreaterThan(curriculum.symbols.length / 2);
});
