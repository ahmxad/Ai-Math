import { flush } from 'solid-js';
import { expect, test } from 'vitest';
import { renderApp, text } from './render-app.tsx';

test('the symbols page lists every symbol with its meaning', () => {
  renderApp('/symbols');
  expect(text('h1')).toBe('Symbols');
  const entries = [...document.querySelectorAll('details')];
  expect(entries).toHaveLength(2);
  const plus = entries.find(entry => entry.querySelector('summary')?.textContent.includes('plus sign'));
  expect(plus?.textContent).toContain('Read as: “plus sign”');
  expect(plus?.querySelector('[data-testid=formula], [data-testid=formula-block]')).not.toBeNull();
  // Headings go from 1 to 2 to 3 without a gap.
  expect(plus?.querySelector('summary h2')).not.toBeNull();
});

test('the search finds a symbol by its name, and says when there is none', () => {
  renderApp('/symbols');
  const search = (words: string) => {
    const input = document.querySelector<HTMLInputElement>('input[type=search]')!;
    input.value = words;
    input.dispatchEvent(new Event('input', { bubbles: true }));
    flush();
    return [...document.querySelectorAll('details h2')].map(({ textContent }) => textContent);
  };
  expect(search('PLUS ')).toEqual(['plus sign']);
  expect(text('main [role=status]')).toBe('1 symbol');
  expect(search('nothing like this')).toEqual([]);
  expect(text('main [role=status]')).toContain('No results');
  expect(search('')).toHaveLength(2);
});
