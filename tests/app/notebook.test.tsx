import { flush } from 'solid-js';
import { afterEach, beforeEach, expect, test, vi } from 'vitest';
import { finishLesson, newProgress, recordAnswer, recordRepeat } from '../../src/services/progress.ts';
import { click, fixtureLessons, renderApp, text } from './render-app.tsx';

const now = new Date('2026-01-31T09:30:00.000Z');
const later = new Date('2026-02-02T09:30:00.000Z');
const adding = fixtureLessons[0]!;
const wrong = { stepId: 'step.mcq', correct: false, tries: 2, mistake: { said: '$7$', why: 'This is one too many.' } } as const;
const right = { stepId: 'step.mcq', correct: true, tries: 1 } as const;
const noted = recordAnswer(newProgress(now), adding, wrong, now);
const main = () => document.querySelector('main')!.textContent;
// Each look at the clock is a second later, so no tap counts as the second half of a double tap.
let clock = 0;
beforeEach(() => void vi.spyOn(performance, 'now').mockImplementation(() => (clock += 1000)));
afterEach(() => void vi.restoreAllMocks());
const press = () => {
  document.querySelector<HTMLButtonElement>('[data-testid=main-button]')!.click();
  flush();
};
const answer = (label: string) => {
  [...document.querySelectorAll('label')].find(({ textContent }) => textContent.includes(label))!.querySelector('input')!.click();
  flush();
  press();
};

test('a wrong first try is noted once, with the answer and the reason', () => {
  const entry = { lessonId: 'lesson.adding', stepId: 'step.mcq', madeAt: now.toISOString(), said: '$7$', why: 'This is one too many.' };
  expect(noted.mistakes).toEqual([entry]);
  // The answers of the lesson hold only what they always held.
  expect(noted.attempts[0]!.answers).toEqual([{ stepId: 'step.mcq', correct: false, tries: 2 }]);
  // Going back in the same lesson and answering again changes nothing.
  expect(recordAnswer(noted, adding, right, later).mistakes).toEqual([entry]);
  // Another wrong try, on another day, replaces the entry.
  expect(recordRepeat(noted, adding.id, wrong, later).mistakes).toEqual([{ ...entry, madeAt: later.toISOString() }]);
});

test('a right first try takes the question out: in the notebook, and in the lesson when it is done again', () => {
  expect(recordRepeat(noted, adding.id, right, later).mistakes).toEqual([]);
  expect(recordAnswer(finishLesson(noted, adding, now), adding, right, later).mistakes).toEqual([]);
});

test('Practice counts the mistakes, the notebook shows them, and one more try clears them', () => {
  const { progress } = renderApp('/practice', noted);
  click('My mistakes');
  expect(text('h1')).toBe('My mistakes');
  expect(main()).toContain('This is one too many.');
  click('Repeat this question');
  expect(document.body.textContent).toContain('Question 1 of 1: Fixture adding');
  answer('3');
  press();
  expect(text('h1')).toBe('Practice finished');
  expect(main()).toContain('There are no mistakes to repeat.');
  expect(progress().mistakes).toEqual([]);
});

test('a question that is wrong again waits for the next round, with the new answer', () => {
  const { progress } = renderApp('/repeat', noted);
  answer('7');
  answer('3');
  press();
  expect(text('h1')).toBe('Practice finished');
  expect(main()).toContain('1 question is left in your list.');
  expect(progress().mistakes).toMatchObject([{ said: '$7$', why: 'This is one too many.' }]);
});

test('an empty notebook says what will appear in it', () => {
  renderApp('/practice/mistakes');
  expect(main()).toContain('Questions that you answer wrong at first will appear here.');
});

test('more mistakes are shown below, and the focus is on the first new one', () => {
  const many = Array.from({ length: 12 }, (_, index) => ({ ...noted.mistakes[0]!, stepId: `step.${index}` as const }));
  renderApp('/practice/mistakes', { ...noted, mistakes: many });
  const entries = () => document.querySelectorAll('main ol > li');
  expect(entries()).toHaveLength(10);
  click('Show more');
  expect(entries()).toHaveLength(12);
  expect(entries()[10]!.contains(document.activeElement)).toBe(true);
});

test('a lesson with two wrong questions is named once at the end of the round', () => {
  renderApp('/repeat', recordAnswer(noted, adding, { ...wrong, stepId: 'step.idea' }, now));
  for (const [no, yes] of [['7', '3'], ['A letter of a word', 'An unknown number']] as const) {
    answer(no);
    answer(yes);
    press();
  }
  expect(text('h1')).toBe('Practice finished');
  expect(main()).toContain('0 of 2 correct on the first try.');
  expect(document.querySelectorAll('main ul a')).toHaveLength(1);
});
