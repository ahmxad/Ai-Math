import { flush } from 'solid-js';
import { render } from '@solidjs/web';
import { memoryHistory } from '@solidjs/router';
import { afterEach } from 'vitest';
import { createApp } from '../../src/App.tsx';
import type { Lesson } from '../../src/contracts/curriculum.ts';
import type { LearnerProgress } from '../../src/contracts/progress.ts';
import { buildCurriculum, type Curriculum } from '../../src/services/content.ts';
import { newProgress } from '../../src/services/progress.ts';
import { createProgressState, type ProgressStorage } from '../../src/state/progress.ts';

const files = import.meta.glob('../fixtures/content/valid/**/*.json', { eager: true, import: 'default' });
/** The lessons of the mock curriculum. The first has all seven step types. */
export const fixtureLessons = Object.keys(files).filter(path => path.includes('/lessons/')).map(path => files[path] as Lesson);
/** The mock curriculum. Its lessons load at once, so that tests need not wait. */
export const fixtureCurriculum = buildCurriculum(files, id => fixtureLessons.find(lesson => lesson.id === id)!, id => `/${id}.json`);

// jsdom has no layout, so there is nothing to scroll.
window.scrollTo = () => {};
// jsdom does not open dialogs.
HTMLDialogElement.prototype.showModal = function () {
  this.open = true;
};
HTMLDialogElement.prototype.close = function () {
  this.open = false;
  this.dispatchEvent(new Event('close'));
};

let dispose = () => {};
afterEach(() => {
  dispose();
  document.body.innerHTML = '';
});

/** Renders the whole app at `path`. Unless told otherwise, progress starts empty and is saved nowhere. */
export function renderApp(
  path: string,
  progress: LearnerProgress = newProgress(new Date()),
  storage: Partial<ProgressStorage> = {},
  isRead = true,
  curriculum: Curriculum = fixtureCurriculum,
) {
  // A test may render twice. The first app must not hear the clicks of the second.
  dispose();
  const App = createApp(memoryHistory(path));
  const state = createProgressState(progress, { load: async () => progress, change: async () => {}, reset: async () => {}, ...storage }, isRead);
  dispose = render(() => <App curriculum={curriculum} progress={state} />, document.body);
  flush();
  return state;
}

export const text = (selector: string) => document.querySelector(selector)?.textContent;

/** Clicks the button or link whose visible text or label contains `name`. */
export function click(name: string) {
  const found = [...document.querySelectorAll<HTMLElement>('button, a')].filter(control =>
    (control.getAttribute('aria-label') ?? control.textContent).includes(name),
  );
  if (found.length !== 1) throw new Error(`${found.length} controls are called "${name}"`);
  found[0]!.click();
  flush();
}
