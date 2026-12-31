import { flush } from 'solid-js';
import { expect, test } from 'vitest';
import { nextLesson, pathTo } from '../../src/services/journey.ts';
import { aimAt, finishLesson, newProgress } from '../../src/services/progress.ts';
import { click, fixtureCurriculum, fixtureLessons, renderApp, text } from './render-app.tsx';

const now = new Date('2026-01-31T09:30:00.000Z');
const [adding, dots, extra] = fixtureLessons;
const empty = newProgress(now);
const main = () => document.querySelector('main')!.textContent;
const links = () => [...document.querySelectorAll('main a')].map(link => link.getAttribute('href'));
const choose = (name: string) => {
  [...document.querySelectorAll('label')].find(({ textContent }) => textContent.includes(name))!.querySelector('input')!.click();
  flush();
};
const ids = (lessons: readonly { id: string }[]) => lessons.map(({ id }) => id);

test('the way to a goal holds everything it is based on, and nothing else', () => {
  expect(ids(pathTo(dots!.id, fixtureCurriculum))).toEqual([adding!.id, dots!.id]);
  expect(ids(pathTo(extra!.id, fixtureCurriculum))).toEqual([adding!.id, extra!.id]);
});

test('a goal decides which lesson is next, and after it the course goes on', () => {
  const after = (...done: typeof fixtureLessons) => nextLesson(done.reduce((saved, lesson) => finishLesson(saved, lesson, now), aimAt(empty, 'goal.dots', now)), fixtureCurriculum)?.id;
  expect(after()).toBe(adding!.id);
  expect(after(adding!)).toBe(dots!.id);
  expect(after(adding!, dots!)).toBe(extra!.id);
  // At the end of a lesson that the goal does not need, the course goes on from there.
  const aimed = finishLesson(aimAt(empty, 'goal.dots', now), adding!, now);
  expect(nextLesson(aimed, fixtureCurriculum, adding!.id)?.id).toBe(dots!.id);
  expect(nextLesson(finishLesson(aimAt(empty, 'goal.dots', now), extra!, now), fixtureCurriculum, extra!.id)?.id).toBe(adding!.id);
  // A goal that a later version does not know is the same as none.
  expect(nextLesson(aimAt(empty, 'goal.gone', now), fixtureCurriculum)?.id).toBe(adding!.id);
});

test('choosing a paper shows how far it is, and it can be taken back', () => {
  const { progress } = renderApp('/course/goals');
  expect(text('h1')).toBe('Choose a goal');
  choose('Read a dot');
  expect(progress().goalId).toBe('goal.dots');
  expect(text('h1')).toBe('2 lessons left');
  expect(links()).toContain('/lesson/adding');
  choose('Finish the whole course');
  expect(progress().goalId).toBeNull();
  expect(text('h1')).toBe('Choose a goal');
});

test('the map walks from idea to idea, and says where to begin when something is missing', () => {
  renderApp('/course/map/dots');
  expect(text('h1')).toBe('Fixture dots');
  expect(main()).toContain('start with the first one that you have not finished:Fixture adding');
  document.querySelector<HTMLAnchorElement>('main a[href="/course/map/adding"]')!.click();
  flush();
  expect(text('h1')).toBe('Fixture adding');
  expect(main()).toContain('This lesson needs no other lesson.');
  expect(links()).toEqual(['/course/basics/first/adding', '/course/map/dots', '/course/map/extra']);
  click('Back');
  expect(text('h1')).not.toBe('Fixture adding');
});

test('a lesson that does not exist has no place on the map', () => {
  renderApp('/course/map/none');
  expect(text('h1')).toBe('Page not found');
});
