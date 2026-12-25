import { flush } from 'solid-js';
import { afterEach, beforeEach, expect, test, vi } from 'vitest';
import { bookmark, finishLesson, newProgress } from '../../src/services/progress.ts';
import { ROUND } from '../../src/services/reviews.ts';
import { click, fixtureLessons, renderApp, text } from './render-app.tsx';

const now = new Date('2026-01-31T09:30:00.000Z');
const main = () => document.querySelector('main')!.textContent;
// Each look at the clock is a second later, so no tap counts as the second half of a double tap.
let clock = 0;
beforeEach(() => void vi.spyOn(performance, 'now').mockImplementation(() => (clock += 1000)));
afterEach(() => void vi.restoreAllMocks());

test('Practice lists the units of every level, and each one opens a round of questions', () => {
  renderApp('/practice');
  expect(main()).toContain('Practice by topic');
  const topic = document.querySelector<HTMLAnchorElement>('a[href="/practice/topic/first"]')!;
  expect(topic.textContent).toContain('of 3 lessons finished');
  topic.click();
  flush();
  expect(document.body.textContent).toContain(`Question 1 of ${ROUND}`);
  // The heading takes the focus, so it says where the round is.
  const position = document.querySelector('h1')!.getAttribute('aria-describedby')!;
  expect(document.getElementById(position)!.textContent).toContain(`Question 1 of ${ROUND}`);
});

test('a round about a unit takes finished lessons first, and never runs out of questions', () => {
  const [first] = fixtureLessons;
  const state = renderApp('/practice/topic/first', finishLesson(newProgress(now), first!, now));
  const before = state.progress().attempts;
  for (let question = 1; question <= ROUND; question++) {
    expect(document.body.textContent).toContain(`Question ${question} of ${ROUND}: ${first!.metadata.title}`);
    // Every kind of question can come. Two wrong tries open the answer, and then it goes on.
    skip();
  }
  expect(text('h1')).toBe('Practice finished');
  // It changes no lesson.
  expect(state.progress().attempts).toEqual(before);
  click(`${ROUND} more questions`);
  expect(document.body.textContent).toContain(`Question 1 of ${ROUND}`);
});

/** Leaves the question behind with whatever answer the page accepts. */
function skip() {
  const heading = text('p.text-muted');
  for (let tries = 0; tries < 8 && text('p.text-muted') === heading; tries++) {
    document.querySelector<HTMLInputElement>('input[type=radio]:not(:checked)')?.click();
    for (const token of document.querySelectorAll<HTMLButtonElement>('main .token')) {
      token.click();
      flush();
    }
    flush();
    [...document.querySelectorAll<HTMLButtonElement>('button')].find(button => button.textContent === 'Show answer')?.click();
    flush();
    document.querySelector<HTMLButtonElement>('[data-testid=main-button]')!.click();
    flush();
  }
}

test('a topic that does not exist explains itself', () => {
  renderApp('/practice/topic/none');
  expect(text('h1')).toBe('Page not found');
});

test('a lesson and a symbol can be marked, found under Bookmarks, and unmarked', () => {
  const state = renderApp('/bookmarks');
  expect(main()).toContain('There are no bookmarks yet.');
  click('Symbols');
  click('plus sign');
  click('Bookmark: plus sign');
  expect(document.querySelector('[aria-label="Bookmark: plus sign"]')!.getAttribute('aria-pressed')).toBe('true');
  expect(state.progress().bookmarks).toEqual(['symbol.plus']);
  document.querySelector<HTMLDialogElement>('dialog')!.close();
  flush();
  click('Bookmarks');
  expect(main()).toContain('plus sign');
  click('plus sign');
  click('Bookmark: plus sign');
  expect(state.progress().bookmarks).toEqual([]);
});

test('Bookmarks shows the newest first, and skips what no longer exists', () => {
  const [one, two] = fixtureLessons;
  const marked = [one!.id, 'lesson.gone' as const, two!.id].reduce((saved, id) => bookmark(saved, id, true, now), newProgress(now));
  renderApp('/bookmarks', marked);
  expect([...document.querySelectorAll('main li')].map(row => row.textContent.includes(two!.metadata.title))).toEqual([true, false]);
});
