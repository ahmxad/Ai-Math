import { flush } from 'solid-js';
import { afterEach, beforeEach, expect, test, vi } from 'vitest';
import type { LearnerProgress } from '../../src/contracts/progress.ts';
import { finishLesson, newProgress, startAt } from '../../src/services/progress.ts';
import { click, fixtureCurriculum, fixtureLessons, renderApp, text } from './render-app.tsx';

const now = new Date('2026-01-31T09:30:00.000Z');
const [adding, dots, extra] = fixtureLessons;
const empty = newProgress(now);
const one = finishLesson(empty, adding!, now);
const main = () => document.querySelector('main')!.textContent;
// Each look at the clock is a second later, so no tap counts as the second half of a double tap.
let clock = 0;
beforeEach(() => void vi.spyOn(performance, 'now').mockImplementation(() => (clock += 1000)));
afterEach(() => void vi.restoreAllMocks());
/** Answers the question about 1 + 2 in the first lesson. */
const answer = (label: string) => {
  const option = [...document.querySelectorAll('label')].find(({ textContent }) => textContent.includes(label));
  option!.querySelector('input')!.click();
  flush();
  document.querySelector<HTMLButtonElement>('[data-testid=main-button]')!.click();
  flush();
};
const goOn = () => {
  document.querySelector<HTMLButtonElement>('[data-testid=main-button]')!.click();
  flush();
};

test('start asks a new learner where to begin, and nobody else', () => {
  renderApp('/');
  expect(main()).not.toContain('Take placement test');
  click('Start');
  expect([...document.querySelectorAll('dialog a')].map(link => [link.textContent, link.getAttribute('href')])).toEqual([
    ['Start from beginning', '/lesson/adding'],
    ['Take placement test', '/placement'],
  ]);
  document.body.innerHTML = '';
  renderApp('/', one);
  expect(main()).toContain('Continue');
  expect(document.querySelector('main button')).toBeNull();
});

test('the number of questions that are due stands on Practice, in every place', () => {
  const tab = () => [...document.querySelectorAll('nav[aria-label=Main] a')].find(link => link.textContent.includes('Practice'))!.textContent;
  renderApp('/', finishLesson(newProgress(new Date()), adding!, new Date()));
  expect(tab()).toBe('Practice');
  document.body.innerHTML = '';
  renderApp('/course', one);
  expect(tab()).toBe('1Practice1 question due');
});

test('a new page puts the focus on its title, so a screen reader reads it', () => {
  renderApp('/');
  const link = [...document.querySelectorAll<HTMLAnchorElement>('nav[aria-label=Main] a')].find(({ textContent }) => textContent.includes('Practice'))!;
  link.focus();
  link.click();
  flush();
  expect(document.activeElement).toBe(document.querySelector('h1'));
});

test.each(['/lab/vectors', '/formula'])('%s puts the focus on its title too, but not while the app starts', path => {
  const first = Object.assign(document.createElement('div'), { id: 'first' });
  // Outside of the body, which the app fills here.
  document.documentElement.append(first);
  renderApp(path);
  expect(document.activeElement).toBe(document.body);
  first.remove();
  renderApp(path);
  expect(document.activeElement).toBe(document.querySelector('h1'));
});

test('the large formula says what each part is and leads to its level', () => {
  renderApp('/formula');
  expect(text('h1')).toBe('Attention');
  click('Show finished formula');
  click('Show my progress');
  const part = document.querySelector<HTMLButtonElement>('[role=group] button')!;
  const tap = () => (part.click(), flush());
  tap();
  expect(document.querySelector('[role=status] a')?.getAttribute('href')).toBe('/course/basics');
  tap();
  expect(document.querySelector('[role=status] a')).toBeNull();
});

test('with everything finished there is no next lesson, and every lesson still opens', () => {
  const all = [adding!, dots!, extra!].reduce((progress, lesson) => finishLesson(progress, lesson, now), empty);
  renderApp('/', all);
  expect(main()).toContain('You can now read the whole formula.');
  document.body.innerHTML = '';
  renderApp('/course/list', all);
  expect(document.querySelectorAll('main li a')).toHaveLength(3);
});

test('the placement test ends at the first new topic and locks nothing', () => {
  const { progress } = renderApp('/placement');
  expect(text('h1')).toBe('Placement test');
  click('Start test');
  expect(document.body.textContent).toContain('Topic 1 of 2: Adding');
  answer('3');
  goOn();
  expect(document.body.textContent).toContain('Topic 2 of 2: Dots');
  click('I don’t know');
  expect(text('h1')).toBe('Test result');
  expect(main()).toContain('Adding');
  expect(main()).toContain('The earlier lessons are optional');
  click('Start lesson');
  expect(progress().startNodeId).toBe(dots!.nodeId);
  expect(progress().nodes).toEqual({});
});

test('whoever knows nothing yet starts at the beginning, after two questions', () => {
  renderApp('/placement');
  click('Start test');
  click('I don’t know');
  click('I don’t know');
  expect(main()).toContain('Suggested first lesson: Fixture adding');
  expect(main()).not.toContain('optional');
  click('Repeat test');
  expect(text('h1')).toBe('Placement test');
});

test('without a placement test its page and its links are gone', () => {
  const without = { ...fixtureCurriculum, placement: undefined };
  const storage = { load: async () => empty, change: async () => {} };
  renderApp('/placement', empty, storage, true, without);
  expect(text('h1')).toBe('Page not found');
  document.body.innerHTML = '';
  renderApp('/', empty, storage, true, without);
  // There is nothing to choose, so the button starts the first lesson.
  expect([...document.querySelectorAll('main a')].at(-1)!.getAttribute('href')).toBe('/lesson/adding');
});

test('a skipped lesson says so, and can still be opened', () => {
  renderApp('/', startAt(empty, dots!.nodeId, now));
  expect(main()).toContain('Continue: Fixture dots');
  document.body.innerHTML = '';
  renderApp('/course/list', startAt(empty, dots!.nodeId, now));
  const [first] = document.querySelectorAll('main li a');
  expect(first!.textContent).toContain('Optional');
  expect(first!.getAttribute('href')).toBe('/lesson/adding');
});

test('the settings show the start and can take it back', () => {
  const { progress } = renderApp('/settings', startAt(empty, dots!.nodeId, now));
  expect(main()).toContain('Starting point: Fixture dots');
  click('Start from beginning');
  expect(progress().startNodeId).toBeNull();
  expect(main()).toContain('Starting point: first lesson');
  // The button is gone, and the row that says the new start has the focus.
  expect(document.activeElement!.textContent).toContain('Starting point: first lesson');
});

test('a round of repeating: one question, then the result', () => {
  const { progress } = renderApp('/review', one);
  expect(document.body.textContent).toContain('Question 1 of 1: Fixture adding');
  answer('3');
  goOn();
  expect(text('h1')).toBe('Review finished');
  expect(main()).toContain('1 of 1 correct on the first try.');
  expect(main()).toContain('The next review is on');
  expect(progress().reviews).toHaveLength(1);
});

test('a wrong answer leads back to the lesson, without a reproach', () => {
  renderApp('/review', one);
  answer('7');
  answer('3');
  goOn();
  expect(main()).toContain('Lessons to repeat');
  expect(document.querySelector('main li a')?.getAttribute('href')).toBe('/lesson/adding');
});

test('nothing to repeat: the page says when something comes back', () => {
  renderApp('/review');
  expect(text('h1')).toBe('No reviews due');
  expect(main()).toContain('Questions from finished lessons return');
});

test('the progress page: points, days and badges, and nothing about a row of days that ended', () => {
  renderApp('/progress');
  expect(main()).toContain('Finish your first lesson to earn a badge.');
  expect(main()).toContain('0 days of learning');
  document.body.innerHTML = '';
  const long: LearnerProgress = { ...one, streak: { ...one.streak, currentDays: 9, longestDays: 9, daysLearned: 9 } };
  renderApp('/progress', long);
  expect(main()).toContain('9 days of learning');
  expect(main()).not.toContain('days in a row');
  expect(main()).toContain('First lesson');
  expect(main()).toContain('Earned');
});

test('the install guide has both kinds of phone', () => {
  window.matchMedia = () => Object.assign(new EventTarget(), { matches: false }) as MediaQueryList; // jsdom has none.
  renderApp('/install');
  expect(main()).toContain('iPhone and iPad');
  expect(main()).toContain('Android');
});

test('a double tap on “I don’t know” counts once', () => {
  renderApp('/placement');
  click('Start test');
  vi.mocked(performance.now).mockImplementation(() => 5_000_000);
  click('I don’t know');
  click('I don’t know');
  expect(document.body.textContent).toContain('Topic 1 of 2');
});
