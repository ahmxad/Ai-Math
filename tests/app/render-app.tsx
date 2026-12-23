import { flush } from 'solid-js';
import { render } from '@solidjs/web';
import { memoryHistory } from '@solidjs/router';
import { afterEach } from 'vitest';
import { createApp } from '../../src/App.tsx';
import type { LearnerProgress } from '../../src/contracts/progress.ts';
import { buildCurriculum } from '../../src/services/content.ts';
import { newProgress } from '../../src/services/progress.ts';
import { createProgressState, type ProgressStorage } from '../../src/state/progress.ts';

/** The mock curriculum: one unit, and one lesson with all seven step types. */
export const fixtureCurriculum = buildCurriculum(
  import.meta.glob('../fixtures/content/valid/**/*.json', { eager: true, import: 'default' }),
);

// jsdom has no layout, so there is nothing to scroll.
window.scrollTo = () => {};

let dispose = () => {};
afterEach(() => {
  dispose();
  document.body.innerHTML = '';
});

/** Renders the whole app at `path`. Unless told otherwise, progress starts empty and is saved nowhere. */
export function renderApp(
  path: string,
  progress: LearnerProgress = newProgress(new Date()),
  storage: ProgressStorage = { load: async () => progress, change: async () => {} },
  isRead = true,
) {
  const App = createApp(memoryHistory(path));
  const state = createProgressState(progress, storage, isRead);
  dispose = render(() => <App curriculum={fixtureCurriculum} progress={state} />, document.body);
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
