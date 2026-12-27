import { expect, test } from 'vitest';
import { finishLesson, newProgress, recordAnswer } from '../../src/services/progress.ts';
import { click, fixtureCurriculum, fixtureLessons, renderApp, text } from './render-app.tsx';

const now = new Date('2026-01-31T09:30:00.000Z');
const [adding] = fixtureLessons;
const links = () => [...document.querySelectorAll('main a')].map(link => link.getAttribute('href'));

test('from the whole course to one lesson, each page leads to the next and back', () => {
  renderApp('/course');
  expect(links()).toEqual(['/course/basics', '/course/goals', '/course/map', '/course/list']);
  click('Basics');
  expect(text('h1')).toBe('Basics');
  click('First steps');
  expect(text('h1')).toBe('First steps');
  expect(links()).toEqual(['/course/basics/first/adding', '/course/basics/first/dots', '/course/basics/first/extra']);
  click('Fixture dots');
  expect(text('h1')).toBe('Fixture dots');
  // What it rests on is one tap away.
  expect(links()).toContain('/course/basics/first/adding');
  click('Back');
  expect(text('h1')).toBe('First steps');
});

test('only the steps that are lit lead back into a lesson', () => {
  renderApp('/course/basics/first/adding', recordAnswer(newProgress(now), adding!, { stepId: adding!.steps[0].id, correct: true, tries: 1 }, now));
  expect(links().filter(link => link?.includes('?step='))).toEqual(['/lesson/adding?step=1']);
});

test('a piece of glass leads to its step, but never past the step that comes next', () => {
  const step = () => document.querySelector('header')!.textContent;
  renderApp('/lesson/adding?step=3', finishLesson(newProgress(now), adding!, now));
  expect(step()).toContain('Step 3 ');
  document.body.innerHTML = '';
  renderApp('/lesson/adding?step=3');
  expect(step()).toContain('Step 1 ');
});

test('an address that does not exist inside the course explains itself', () => {
  for (const path of ['/course/none', '/course/basics/none', '/course/basics/first/none']) {
    renderApp(path);
    expect(text('h1')).toBe('Page not found');
    document.body.innerHTML = '';
  }
});

for (const [progress, button, count] of [
  [newProgress(now), 'Start: Fixture adding', '0 of 3 lessons'],
  [finishLesson(newProgress(now), adding!, now), 'Continue: Fixture dots', '1 of 3 lessons'],
] as const) {
  test(`with ${count}, Course and the level agree, and one main button opens the first unfinished lesson`, () => {
    renderApp('/course', progress);
    expect(text('main')).toContain(`${count} finished`);
    click('Basics');
    expect([...document.querySelectorAll('main a[href^="/lesson/"]')].map(link => link.textContent)).toEqual([button]);
    expect(text('main ol')).toContain('Current unit');
    expect(text('main ol')).toContain(count);
  });
}

test('the page of a lesson that cannot be loaded still has one main part', async () => {
  const loadLesson = async () => {
    throw new Error('offline');
  };
  renderApp('/course/basics/first/adding', undefined, undefined, undefined, { ...fixtureCurriculum, loadLesson });
  await expect.poll(() => document.body.textContent).toContain('Lesson not available');
  expect(document.querySelectorAll('main')).toHaveLength(1);
});
