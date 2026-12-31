import { expect, test } from 'vitest';
import { click, renderApp, text } from './render-app.tsx';

test('the summaries lead to one page for each level, with the text and the symbols of each lesson', () => {
  renderApp('/book');
  expect(text('h1')).toBe('Summaries');
  click('Basics');
  expect(text('h1')).toBe('Basics');
  expect([...document.querySelectorAll('main h2')].map(unit => unit.textContent)).toEqual(['First steps']);
  const sections = [...document.querySelectorAll('main section section')];
  expect(sections.map(section => section.querySelector('h3')?.textContent)).toEqual(['Adding']);
  expect(sections[0]!.textContent).toContain('One and two make three.');
  expect(sections[0]!.querySelector('[data-testid=formula], [data-testid=formula-block]')).not.toBeNull();
  click('plus sign');
  expect(text('dialog')).toContain('Read as: “plus sign”');
});

test('a level that does not exist explains itself', () => {
  renderApp('/book/none');
  expect(text('h1')).toBe('Page not found');
});
