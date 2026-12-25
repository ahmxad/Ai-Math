import { readFileSync } from 'node:fs';
import { flush } from 'solid-js';
import { expect, test } from 'vitest';
import { INSTRUMENTS, shares } from '../../src/services/lab.ts';
import { renderApp, text } from './render-app.tsx';

test('softmax gives shares of a whole, also for extreme settings', () => {
  // e³ / (e³ + e² + e + 1)
  expect(shares([3, 2, 1, 0], 1)[0]).toBeCloseTo(0.6439, 4);
  for (const temperature of [0.25, 1, 5]) {
    const all = shares([5, 2, 1, 0], temperature);
    expect(all.reduce((sum, one) => sum + one, 0)).toBeCloseTo(1, 10);
    expect(all.every(share => share > 0 && share < 1)).toBe(true);
  }
  // Colder is sharper.
  expect(shares([3, 2, 1, 0], 0.25)[0]).toBeGreaterThan(shares([3, 2, 1, 0], 5)[0]!);
});

test('each instrument leads to a lesson of the course', () => {
  const { needs } = JSON.parse(readFileSync('src/content/course-map.json', 'utf8'));
  expect(Object.keys(needs)).toEqual(expect.arrayContaining(INSTRUMENTS.map(({ lessonId }) => lessonId)));
});

for (const { id, name, parameters } of INSTRUMENTS) {
  test(`${name} can be moved to every end of its range`, () => {
    renderApp(`/lab/${id}`);
    expect(text('h1')).toBe(name);
    for (const { min, max } of parameters) expect(max).toBeGreaterThan(min);
    const buttons = [...document.querySelectorAll<HTMLButtonElement>('main button')];
    expect(buttons.length).toBeGreaterThanOrEqual(parameters.length * 2);
    // Often enough to reach the end of the longest range, first one way and then the other.
    for (const button of buttons.toReversed()) {
      for (let press = 0; press < 25 && !button.disabled; press++) {
        button.click();
        flush();
      }
      expect(document.querySelector('main')!.innerHTML).not.toMatch(/NaN|Infinity|undefined/);
    }
  });
}

test('an instrument that does not exist explains itself', () => {
  renderApp('/lab/none');
  expect(text('h1')).toBe('Page not found');
});
