import { flush } from 'solid-js';
import { expect, test } from 'vitest';
import { click, renderApp, text } from './render-app.tsx';

test('a tap on a symbol explains it, and closing the explanation leads back', () => {
  renderApp('/symbols');
  expect(text('h1')).toBe('Symbols');
  expect(document.querySelectorAll('main li button')).toHaveLength(2);
  expect(document.querySelector('dialog')).toBeNull();
  click('plus sign');
  expect(text('dialog')).toContain('Read as: “plus sign”');
  document.querySelector<HTMLDialogElement>('dialog')!.close();
  flush();
  expect(document.querySelector('dialog')).toBeNull();
});

test('the address can open one symbol, for the search', () => {
  renderApp('/symbols?open=plus');
  expect(text('dialog')).toContain('Read as: “plus sign”');
});

test('the search finds a symbol by its name, and says when there is none', () => {
  renderApp('/symbols');
  const search = (words: string) => {
    const input = document.querySelector<HTMLInputElement>('input[type=search]')!;
    input.value = words;
    input.dispatchEvent(new Event('input', { bubbles: true }));
    flush();
    return [...document.querySelectorAll('main li button')].map(({ textContent }) => textContent);
  };
  expect(search('PLUS ')).toEqual([expect.stringContaining('plus sign')]);
  expect(text('main [role=status]')).toBe('1 symbol in all categories');
  expect(search('nothing like this')).toEqual([]);
  expect(text('main [role=status]')).toContain('No results');
  expect(search('')).toHaveLength(2);
});

test('each level is a tab, a search looks through all of them, and the last tab is remembered', async () => {
  const { curriculum } = await import('../../src/services/content.ts');
  localStorage.clear();
  const open = () => renderApp('/symbols', undefined, undefined, true, curriculum);
  const now = () => document.querySelector('[aria-label="Categories"] [aria-pressed="true"]')?.textContent;
  const topics = () => [...document.querySelectorAll('main section h2')].map(title => title.textContent);
  open();
  expect(now()).toContain('Numbers');
  expect(topics()).toEqual(['The number line', 'Multiplication', 'Fractions', 'Decimals', 'Powers and roots']);
  click('Vectors and matrices');
  expect(topics()).toEqual(['Vectors', 'The dot product', 'Matrices', 'Transpose and sets']);
  const input = document.querySelector<HTMLInputElement>('input[type=search]')!;
  input.value = 'softmax';
  input.dispatchEvent(new Event('input', { bubbles: true }));
  flush();
  expect(now()).toBeUndefined();
  expect(topics()).toContain('Softmax and cross-entropy');
  document.body.innerHTML = '';
  open();
  expect(now()).toContain('Vectors and matrices');
  // Every symbol is in exactly one tab.
  const seen = [...document.querySelectorAll<HTMLButtonElement>('[aria-label="Categories"] button')].map(button => (button.click(), flush(), document.querySelectorAll('main section li').length));
  expect(seen.reduce((sum, count) => sum + count, 0)).toBe(curriculum.symbols.length);
  localStorage.clear();
});
