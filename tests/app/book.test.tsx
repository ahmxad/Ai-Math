import { expect, test } from 'vitest';
import { renderApp, text } from './render-app.tsx';

test('the book shows the summary and the symbols of each lesson', () => {
  renderApp('/book');
  expect(text('h1')).toBe('Summaries');
  expect(text('main h2')).toBe('Basics');
  const sections = [...document.querySelectorAll('details details')];
  expect(sections.map(section => section.querySelector('h3')?.textContent)).toEqual(['Adding']);
  expect(sections[0]!.textContent).toContain('One and two make three.');
  expect(sections[0]!.querySelector('[data-testid=formula], [data-testid=formula-block]')).not.toBeNull();

  // jsdom has no dialogs. The lesson tests of the browser open one.
  expect(sections[0]!.querySelector('button')?.textContent).toContain('plus sign');
});
