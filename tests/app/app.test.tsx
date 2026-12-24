import { expect, test } from 'vitest';
import { finishLesson, newProgress, recordAnswer } from '../../src/services/progress.ts';
import { fixtureLessons, renderApp, text } from './render-app.tsx';

const now = new Date('2026-01-31T09:30:00.000Z');
const rows = () => [...document.querySelectorAll('main li a')].map(link => link.lastElementChild?.textContent);

test('home lists the lessons in map order, and all of them can be opened', () => {
  renderApp('/');
  expect([...document.querySelectorAll('h2')].map(({ textContent }) => textContent)).toEqual(['The first lesson', 'All lessons']);
  expect(text('details h3')).toBe('Basics');
  const links = [...document.querySelectorAll('main li a')];
  expect(links.map(link => link.getAttribute('href'))).toEqual(['/lesson/adding', '/lesson/dots', '/lesson/extra']);
  expect(links[1]!.textContent).toContain('Fixture dots');
  expect(rows()).toEqual(['Start', 'Start', 'Start']);
  // The level with the next lesson is open.
  expect(document.querySelector('details')!.open).toBe(true);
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
  expect(rows()).toEqual(['Done. Practise again', 'Continue', 'Start']);
  expect(text('section')).toContain('Your next lessonFixture dots');
});

test('an unknown address explains itself and leads back', () => {
  renderApp('/nothing/here');
  expect(text('h1')).toBe('This page does not exist');
  expect(document.title).toBe('Page not found · AI Math Quest');
});
