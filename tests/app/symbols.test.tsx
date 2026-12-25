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
  expect(text('main [role=status]')).toBe('1 symbol');
  expect(search('nothing like this')).toEqual([]);
  expect(text('main [role=status]')).toContain('No results');
  expect(search('')).toHaveLength(2);
});
