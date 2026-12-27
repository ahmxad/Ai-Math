import { expect, test } from 'vitest';
import { finishLesson, newProgress, recordAnswer } from '../../src/services/progress.ts';
import { click, fixtureLessons, renderApp, text } from './render-app.tsx';

const now = new Date('2026-01-31T09:30:00.000Z');
const rows = () => [...document.querySelectorAll('main li a')].map(link => link.lastElementChild?.textContent);

test('today offers one lesson, and the glass says in words what it shows', () => {
  renderApp('/');
  expect(text('h1')).toBe('You will learn to read this formula.');
  expect(document.querySelectorAll('main button')).toHaveLength(1);
  expect(document.querySelector('main a')!.getAttribute('href')).toBe('/formula');
  expect(document.querySelector('[role=img]')!.getAttribute('aria-label')).toContain('0 of 3 lessons are finished');
});

test('the plain list has the lessons in map order, and all of them can be opened', () => {
  renderApp('/course/list');
  expect(text('details h2')).toBe('Basics');
  const links = [...document.querySelectorAll('main li a')];
  expect(links.map(link => link.getAttribute('href'))).toEqual(['/lesson/adding', '/lesson/dots', '/lesson/extra']);
  expect(links[1]!.textContent).toContain('Fixture dots');
  expect(rows()).toEqual(['Start', 'Start', 'Start']);
  // The level with the next lesson is open.
  expect(document.querySelector('details')!.open).toBe(true);
});

test('before the first lesson the app says how the course was made, and does not claim that people checked it', () => {
  renderApp('/');
  click('Start');
  expect(document.querySelector('main')!.textContent).toContain('made with AI assistance');
  expect(document.querySelector('main')!.textContent).toContain('mistakes are possible');
});

test('today and the list show what is finished and what was started', () => {
  const [adding, dots] = fixtureLessons;
  const finished = finishLesson(newProgress(now), adding!, now);
  const progress = recordAnswer(finished, dots!, { stepId: 'step.dot', correct: true, tries: 1 }, now);
  renderApp('/', progress);
  expect(document.querySelector('[role=img]')!.getAttribute('aria-label')).toContain('1 of 3 lessons are finished');
  expect(text('h1')).toBe('Welcome back');
  expect([...document.querySelectorAll('main a')].at(-1)!.textContent).toBe('Continue: Fixture dots');
  document.body.innerHTML = '';
  renderApp('/course/list', progress);
  expect(rows()).toEqual(['Finished. Repeat lesson', 'Continue', 'Start']);
});

test('an unknown address explains itself and leads back', () => {
  renderApp('/nothing/here');
  expect(text('h1')).toBe('Page not found');
  expect(document.title).toBe('Page not found · AI Math Quest');
});
