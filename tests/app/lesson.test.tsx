import { flush } from 'solid-js';
import { afterEach, beforeEach, expect, test, vi } from 'vitest';
import type { LessonStepType } from '../../src/contracts/curriculum.ts';
import { NoAnswer } from '../../src/services/content.ts';
import { finishLesson, newProgress, recordAnswer } from '../../src/services/progress.ts';
import { click, fixtureCurriculum, fixtureLessons, renderApp, text } from './render-app.tsx';

const now = new Date('2026-01-31T09:30:00.000Z');
// Each look at the clock is a second later, so no tap counts as the second half of a double tap.
let clock = 0;
beforeEach(() => void vi.spyOn(performance, 'now').mockImplementation(() => (clock += 1000)));
afterEach(() => void vi.restoreAllMocks());
const lesson = fixtureLessons[0]!;
const status = () => [...document.querySelectorAll('main [role=status]')].at(-1)?.textContent;
const mainButton = () => document.querySelector<HTMLButtonElement>('[data-testid=main-button]')!;
const next = () => {
  mainButton().click();
  flush();
};
const choose = (label: string) => {
  const option = [...document.querySelectorAll('label')].find(({ textContent }) => textContent.includes(label));
  option!.querySelector('input')!.click();
  flush();
};

/** Opens the lesson at the given step, by pretending that the step before it was answered. */
function openStep(type: LessonStepType) {
  const index = lesson.steps.findIndex(step => step.type === type);
  const before = lesson.steps[index - 1];
  const start = newProgress(now);
  return renderApp(
    '/lesson/adding',
    before ? recordAnswer(start, lesson, { stepId: before.id, correct: true, tries: 1 }, now) : start,
  );
}

test('story: shows the text, the formula and the symbols in it', () => {
  openStep('story');
  expect(document.title).toBe('Fixture adding · AI Math Quest');
  expect(text('main')).toContain('a price of $5.');
  expect(document.querySelector('main [data-testid=formula-block]')).not.toBeNull();
  expect(text('main ul button')).toContain('plus sign');
  expect(document.activeElement?.tagName).toBe('H1');
  next();
  expect(document.querySelectorAll('input[type=radio]')).toHaveLength(2);
});

test('what is hidden below is offered, also when a busy device reports two changes at once', () => {
  let report: IntersectionObserverCallback = () => {};
  vi.stubGlobal('IntersectionObserver', class {
    constructor(callback: IntersectionObserverCallback) {
      report = callback;
    }
    observe() {}
    disconnect() {}
  });
  openStep('story');
  const entry = (isIntersecting: boolean) => ({ isIntersecting, boundingClientRect: { top: 700 } }) as IntersectionObserverEntry;
  const down = () => document.querySelector('[aria-label="Scroll down"]');
  report([entry(true), entry(false)], {} as IntersectionObserver);
  flush();
  expect(down()).not.toBeNull();
  report([entry(false), entry(true)], {} as IntersectionObserver);
  flush();
  expect(down()).toBeNull();
  vi.unstubAllGlobals();
});

test('a question without a picture shows none', () => {
  openStep('match-pairs');
  expect(document.querySelectorAll('main [role=img]')).toHaveLength(0);
});

test('mcq: a wrong answer explains itself, and the learner can try again', () => {
  const { progress } = openStep('mcq');
  expect(mainButton().disabled).toBe(true);
  choose('7');
  next();
  expect(status()).toContain('This is one too many.');
  expect(status()).toContain('Counted the start as a step.');
  expect(status()).toContain('Count the jumps.');
  choose('3');
  next();
  expect(status()).toContain('Correct');
  expect(status()).toContain('Two jumps from one end at three.');
  next();
  expect(progress().attempts[0]?.answers.at(-1)).toEqual({ stepId: 'step.mcq', correct: false, tries: 2 });
});

test('the answer is offered after two wrong tries, and using it is not counted as right', () => {
  const { progress } = openStep('mcq');
  choose('7');
  next();
  expect(status()).not.toContain('Show answer');
  // The same answer is not checked twice: the button leads back to the question.
  expect(mainButton().textContent).toBe('Try again');
  next();
  expect(mainButton().textContent).toBe('Check answer');
  expect(document.activeElement?.tagName).toBe('H1');
  next();
  click('Show answer');
  expect(document.querySelector('[data-testid=right-answer]')?.textContent).toContain('3');
  expect(status()).toContain('Two jumps from one end at three.');
  next();
  expect(progress().attempts[0]?.answers.at(-1)).toEqual({ stepId: 'step.mcq', correct: false, tries: 2 });
});

test('tap-build: pieces can be added, taken back and checked', () => {
  openStep('tap-build');
  const piece = (label: string) => {
    const found = [...document.querySelectorAll<HTMLElement>('[aria-label=Parts] button')];
    found.find(({ textContent }) => textContent === label)!.click();
    flush();
  };
  ['+', '1', '2', '= 3'].forEach(piece);
  next();
  expect(status()).toContain('Not correct');
  click('Remove +');
  click('Remove 2');
  ['+', '2'].forEach(piece);
  expect([...document.querySelectorAll('[aria-label="Your answer"] button')].map(({ textContent }) => textContent)).toEqual(
    ['Remove 1', 'Remove = 3', 'Remove +', 'Remove 2'],
  );
  click('Remove = 3');
  expect(document.activeElement?.textContent).toBe('= 3');
  piece('= 3');
  next();
  expect(status()).toContain('Correct');
});

test('match-pairs: a wrong pair explains itself, and matched pairs are numbered', () => {
  openStep('match-pairs');
  const tap = (column: string, label: string) => {
    const found = [...document.querySelectorAll<HTMLElement>(`[aria-label="${column}"] button`)];
    found.find(({ textContent }) => textContent === label)!.click();
    flush();
  };
  // Words and formulas of one label stay together: a second box would become a column of its own.
  expect([...document.querySelectorAll('[role="group"] button')].map(({ children }) => children.length)).toEqual([1, 1, 1, 1]);
  tap('First column', '1 + 1');
  tap('Second column', '3');
  expect(status()).toContain('Not correct');
  tap('Second column', '2');
  tap('First column', '1 + 1');
  expect(text('[aria-label="First column"]')).toContain('Matched, pair 1');
  expect(text('main [role=status]')).toBe('Right, 1 of 2 pairs matched');
  expect(mainButton().disabled).toBe(true);
  tap('First column', '1 + 2');
  tap('Second column', '3');
  expect(status()).toContain('Correct');
  expect(mainButton().textContent).toBe('Continue');
});

test('fill-number: the keys on the screen type the number', () => {
  openStep('fill-number');
  expect(mainButton().disabled).toBe(true);
  click('6');
  next();
  expect(status()).toContain('This is one too many.');
  click('Delete last digit');
  click('5');
  next();
  expect(status()).toContain('Correct');
});

test('slider-lab: the buttons move the picture to the goal', () => {
  openStep('slider-lab');
  next();
  expect(status()).toContain('Not correct');
  for (let tap = 0; tap < 3; tap++) click('x: more');
  next();
  expect(status()).toContain('Correct');
});

test('spot-error: the right line shows its correction, and the lesson ends', () => {
  const { progress } = openStep('spot-error');
  choose('2+2=5');
  next();
  const line = document.querySelector('[data-testid=the-mistake]')!;
  expect(line.textContent).toContain('Mistake');
  expect(line.textContent).toContain('2 plus 2 equals 4');
  expect(document.querySelector('[data-testid=right-answer]')).toBeNull();
  expect(status()).toContain('Two and two make four.');
  next();
  expect(text('h1')).toBe('Lesson finished');
  expect(text('main')).toContain('Correct on the first try2 of 2');
  expect(text('main')).toContain('Points14');
  expect(text('main')).toContain('New badge: First lesson.');
  expect(text('main')).toContain('Fixture objective.');
  expect(progress().nodes['node.adding']?.status).toBe('completed');
  click('Next lessonFixture dots');
  expect(document.title).toBe('Fixture dots · AI Math Quest');
});

test('slider-lab: feedback disappears as soon as the learner moves on', () => {
  openStep('slider-lab');
  next();
  expect(status()).toContain('Not correct');
  click('x: more');
  expect(status()).not.toContain('Not correct');
});

test('Enter checks a number, and a second Enter can continue', () => {
  openStep('fill-number');
  const input = document.querySelector<HTMLInputElement>('main input')!;
  input.focus();
  input.value = '5';
  input.dispatchEvent(new Event('input', { bubbles: true }));
  flush();
  input.dispatchEvent(new KeyboardEvent('keydown', { key: 'Enter', bubbles: true }));
  flush();
  expect(status()).toContain('Correct');
  expect(document.activeElement).toBe(mainButton());
});

test('the second half of a double tap does not skip the explanation', () => {
  openStep('fill-number');
  click('5');
  vi.spyOn(performance, 'now').mockReturnValue(5);
  next();
  next();
  expect(status()).toContain('Correct');
});

test('feedback jumps into view without gliding when the learner asked for less motion', () => {
  const scroll = vi.fn();
  Element.prototype.scrollIntoView = scroll;
  vi.stubGlobal('matchMedia', (query: string) => ({ matches: query.includes('reduce') }));
  openStep('mcq');
  choose('7');
  next();
  expect(scroll).toHaveBeenCalledWith(expect.objectContaining({ behavior: 'auto' }));
  vi.unstubAllGlobals();
});

test('only a new grade scrolls to the feedback, not every choice after it', () => {
  // A phone.
  vi.stubGlobal('matchMedia', () => ({ matches: false }));
  const scroll = vi.fn();
  Element.prototype.scrollIntoView = scroll;
  openStep('mcq');
  choose('7');
  next();
  expect(scroll).toHaveBeenCalledTimes(1);
  // The question stays at the top now, and nothing may stop behind it.
  expect(document.documentElement.style.scrollPaddingTop).not.toBe('');
  choose('3');
  expect(scroll).toHaveBeenCalledTimes(1);
  next();
  expect(document.documentElement.style.scrollPaddingTop).toBe('');
  vi.unstubAllGlobals();
});

test('on a wide screen the question is always at the top, so nothing may stop behind it, also before an answer', () => {
  vi.stubGlobal('matchMedia', (query: string) => ({ matches: query === '(min-width: 64rem)' }));
  openStep('mcq');
  expect(document.documentElement.style.scrollPaddingTop).not.toBe('');
  vi.unstubAllGlobals();
});

test('the learner can go back, and practise a finished lesson again from the start', () => {
  openStep('mcq');
  click('Previous step');
  expect(document.querySelector('input[type=radio]')).toBeNull();
});

test('a finished lesson starts again at the first step', () => {
  renderApp('/lesson/adding', finishLesson(newProgress(now), lesson, now));
  expect(document.querySelector('main [data-testid=formula-block]')).not.toBeNull();
});

test('an unknown lesson leads back to the lessons', () => {
  renderApp('/lesson/none');
  expect(text('h1')).toBe('Page not found');
});

test('a lesson that cannot be loaded says so, and can be tried again', async () => {
  let isOnline = false;
  const loadLesson = async () => {
    if (!isOnline) throw new Error('offline');
    return lesson;
  };
  renderApp('/lesson/adding', undefined, undefined, undefined, { ...fixtureCurriculum, loadLesson });
  expect(document.body.textContent).toContain('Loading lesson');
  await expect.poll(() => text('h1')).toBe('Lesson not available');
  expect(document.querySelectorAll('main')).toHaveLength(1);
  isOnline = true;
  click('Try again');
  await expect.poll(() => text('h1')).toBe('Fixture prompt.');
});

test('a lesson that nobody answers for names the connection, whatever the browser says about it', async () => {
  const loadLesson = async () => {
    throw new NoAnswer();
  };
  expect(navigator.onLine).toBe(true);
  renderApp('/lesson/adding', undefined, undefined, undefined, { ...fixtureCurriculum, loadLesson });
  await expect.poll(() => text('h1')).toBe('No connection');
});

test('when the connection is back, the lesson opens by itself, even if the browser says so too early', async () => {
  let answers = -Infinity;
  const loadLesson = async () => {
    answers += 1;
    if (answers < 3) throw new NoAnswer();
    return lesson;
  };
  renderApp('/lesson/adding', undefined, undefined, undefined, { ...fixtureCurriculum, loadLesson });
  await expect.poll(() => text('h1')).toBe('No connection');
  // The first try after this event gets no answer yet, and no second event comes.
  answers = 1;
  window.dispatchEvent(new Event('online'));
  await expect.poll(() => document.querySelector('#position'), { timeout: 4000 }).not.toBeNull();
});

test('help and hint of a review wait until the learner asks', () => {
  renderApp('/lesson/extra', newProgress(now));
  const closed = () => [...document.querySelectorAll('main details:not([open]) summary')].map(({ textContent }) => textContent);
  expect(closed()).toEqual(['Show help']);
  click('5');
  next();
  // The explanation comes at once. The misconception and the hint are behind a second request.
  expect(status()).toContain('This is one too many.');
  expect(closed()).toEqual(['Show help', 'Show hint']);
  expect(document.querySelector('[role=status] details')!.textContent).toContain('Hint:');
});

test('looking at a step of a finished lesson again is not a new round', () => {
  const done = finishLesson(newProgress(now), lesson, now);
  const { progress } = renderApp(`/lesson/adding?step=${lesson.steps.length}`, done);
  choose('2+2=5');
  next();
  expect(status()).toContain('Correct');
  next();
  expect(progress()).toEqual(done);
  expect(document.querySelector('[data-testid=main-button]')).toBeNull();
});
