import { expect, test } from 'vitest';
import { finishLesson, newProgress, recordAnswer } from '../../src/services/progress.ts';
import { fixtureLessons, renderApp, text } from './render-app.tsx';

const now = new Date('2026-01-31T09:30:00.000Z');
const buttons = () => [...document.querySelectorAll('main li a')].map(link => link.firstChild?.textContent);

test('home lists the lessons in map order, and all of them can be opened', () => {
  renderApp('/');
  expect(text('h2')).toBe('Basics');
  expect([...document.querySelectorAll('h3')].map(({ textContent }) => textContent)).toEqual([
    'Fixture adding',
    'Fixture dots',
    'Fixture extra',
  ]);
  expect(buttons()).toEqual(['Start', 'Start', 'Start']);
  expect(document.querySelector('main li a')?.getAttribute('href')).toBe('/lesson/adding');
});

test('home says how the course was made, and does not claim that people checked it', () => {
  renderApp('/');
  expect(document.querySelector('main')!.textContent).toContain('made with AI assistance');
  expect(document.querySelector('main')!.textContent).toContain('mistakes are possible');
});

test('home shows what is finished and what was started', () => {
  const [adding, dots] = fixtureLessons;
  const finished = finishLesson(newProgress(now), adding!, now);
  renderApp('/', recordAnswer(finished, dots!, { stepId: 'step.dot', correct: true, tries: 1 }, now));
  expect(document.body.textContent).toContain('1 of 3 lessons finished');
  expect(buttons()).toEqual(['Practise again', 'Continue', 'Start']);
});

test('an unknown address explains itself and leads back', () => {
  renderApp('/nothing/here');
  expect(text('h1')).toBe('This page does not exist');
  expect(document.title).toBe('Page not found · AI Math Quest');
});
