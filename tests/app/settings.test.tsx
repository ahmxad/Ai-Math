import { flush } from 'solid-js';
import { expect, test, vi } from 'vitest';
import type { LearnerProgress } from '../../src/contracts/progress.ts';
import { exportProgress } from '../../src/services/backup.ts';
import { finishLesson, newProgress } from '../../src/services/progress.ts';
import { applyTheme } from '../../src/services/theme.ts';
import { click, fixtureLessons, renderApp, text } from './render-app.tsx';

const now = new Date('2026-01-31T09:30:00.000Z');
const empty = newProgress(now);
const learned = finishLesson(empty, fixtureLessons[0]!, now);
/** Lets promises settle, then the page. */
const settle = async () => {
  for (let turn = 0; turn < 5; turn++) await new Promise(done => setTimeout(done));
  flush();
};
const page = () => document.body.textContent;

const fileButton = () => document.querySelector<HTMLInputElement>('input[type=file]')!;
async function chooseFile(content: string) {
  Object.defineProperty(fileButton(), 'files', { value: [new File([content], 'backup.json')], configurable: true });
  fileButton().dispatchEvent(new Event('change', { bubbles: true }));
  await settle();
}
async function restore(change: () => Promise<void>) {
  renderApp('/settings/backup', empty, { load: async () => empty, change });
  await chooseFile(exportProgress(learned, now));
  click('Replace progress');
  await settle();
}

test('a restored backup is only called restored when it was saved', async () => {
  await restore(async () => {});
  expect(page()).toContain('Your progress was restored.');
});

test('when saving fails, nothing claims that the backup was restored', async () => {
  await restore(async () => {
    throw new Error('QuotaExceededError');
  });
  expect(page()).toContain('could not be saved');
  expect(page()).not.toContain('Your progress was restored.');
});

test('the question whether to replace the progress has the focus, and the answer gives it back', async () => {
  renderApp('/settings/backup', empty, { load: async () => empty, change: async () => {} });
  for (const answer of ['Cancel', 'Replace progress']) {
    await chooseFile(exportProgress(learned, now));
    const asked = document.querySelector('[role=group]')!;
    expect(document.activeElement).toBe(asked);
    expect(document.getElementById(asked.getAttribute('aria-labelledby')!)!.textContent).toMatch(/1 lesson finished.*The backup will replace/);
    click(answer);
    await settle();
    expect(document.activeElement, answer).toBe(fileButton());
  }
});

test('the same wrong file is announced each time it is chosen', async () => {
  renderApp('/settings/backup', empty, { load: async () => empty, change: async () => {} });
  await chooseFile('hello');
  const first = document.querySelector('[role=status] p')!;
  await chooseFile('hello');
  const second = document.querySelector('[role=status] p')!;
  expect(second.textContent).toBe(first.textContent);
  expect(second).not.toBe(first);
});

test('a backup holds what another tab saved in the meantime', async () => {
  let stored: LearnerProgress = empty;
  let file: Blob | undefined;
  URL.createObjectURL = blob => {
    file = blob as Blob;
    return '';
  };
  URL.revokeObjectURL = () => {};
  vi.spyOn(HTMLAnchorElement.prototype, 'click').mockImplementation(() => {});
  renderApp('/settings/backup', empty, { load: async () => stored, change: async () => {} });
  await settle();
  stored = learned;
  click('Download backup');
  await settle();
  expect(JSON.parse(await file!.text()).progress.nodes['node.adding'].status).toBe('completed');
  expect(text('main [role=status]')).toContain('The download has started.');
});

test('progress that could not be read is explained, and shown once it can be', async () => {
  let works = false;
  const load = async () => {
    if (!works) throw new Error('blocked');
    return learned;
  };
  const state = renderApp('/', empty, { load, change: async () => {} }, false);
  expect(page()).toContain('Your saved progress could not be loaded');
  works = true;
  await state.refresh();
  flush();
  expect(page()).not.toContain('Your saved progress could not be loaded');
  expect(page()).toContain('Welcome back');
});

const type = (words: string) => {
  const field = document.querySelector<HTMLInputElement>('dialog input')!;
  field.value = words;
  field.dispatchEvent(new Event('input', { bubbles: true }));
  flush();
};
const buttonIn = (selector: string, name: string) => [...document.querySelectorAll<HTMLButtonElement>(`${selector} button`)].find(({ textContent }) => textContent === name)!;
const openReset = async (reset: () => Promise<void>) => {
  let stored = learned;
  const state = renderApp('/settings', learned, { load: async () => stored, reset: async () => reset().then(() => void (stored = empty)) });
  await settle();
  buttonIn('section', 'Reset progress').click();
  await settle();
  return state;
};

test('a reset says what goes and what stays, and needs the whole word', async () => {
  const state = await openReset(async () => {});
  expect(text('dialog')).toContain('1 finished lesson and all your answers');
  expect(text('dialog')).toContain('Your mistakes, bookmarks, review dates, goal and starting point');
  expect(text('dialog')).toContain('All lessons, also those stored on this device');
  expect(document.querySelector('dialog [autofocus]')?.textContent).toBe('Cancel');
  const red = buttonIn('dialog', 'Reset progress');
  for (const words of ['', 'RESE', 'RESET NOW']) {
    type(words);
    expect(red.disabled, words).toBe(true);
  }
  // Whoever hears the word does not hear its large letters.
  for (const words of ['reset', 'RESET']) {
    type(words);
    expect(red.disabled, words).toBe(false);
  }
  red.click();
  await settle();
  expect(document.querySelector('dialog')).toBeNull();
  expect(page()).toContain('Your progress was deleted.');
  expect(state.progress().nodes).toEqual({});
});

test('cancel changes nothing', async () => {
  const reset = vi.fn(async () => {});
  const state = await openReset(reset);
  type('RESET');
  buttonIn('dialog', 'Cancel').click();
  await settle();
  expect(document.querySelector('dialog')).toBeNull();
  expect(reset).not.toHaveBeenCalled();
  expect(state.progress()).toBe(learned);
});

test('when the device refuses, the reset says so and everything is still there', async () => {
  const state = await openReset(async () => {
    throw new Error('blocked');
  });
  type('RESET');
  buttonIn('dialog', 'Reset progress').click();
  await settle();
  expect(text('dialog [role=alert]')).toContain('could not be deleted');
  expect(state.progress().nodes['node.adding']?.status).toBe('completed');
});

const reportHref = () => new URL([...document.querySelectorAll('a')].find(link => link.textContent.startsWith('Report a mistake'))!.href);

test('a report names the lesson, the step and the version, and opens at GitHub', () => {
  renderApp('/settings');
  expect(page()).toContain('Version development');
  expect(reportHref().searchParams.get('title')).toBe('Mistake in the app');
  const lesson = fixtureLessons[0]!;
  renderApp(`/lesson/${lesson.id.slice(7)}`);
  expect(reportHref().origin + reportHref().pathname).toBe('https://github.com/ahmxad/Ai-Math/issues/new');
  expect(reportHref().searchParams.get('title')).toBe(`Mistake in step 1 of ${lesson.metadata.title}`);
  expect(reportHref().searchParams.get('body')).toContain(`Step: 1 (${lesson.steps[0]!.id})\nVersion: development`);
});

test('the shortcut of the installed app opens the next lesson', async () => {
  renderApp('/continue', learned);
  await settle();
  expect(document.querySelector('#position')).not.toBeNull();
});

test('a contrast theme of the device decides between day and night, because it replaces only some of our colours', () => {
  vi.stubGlobal('matchMedia', (query: string) => ({ matches: query.includes('forced-colors') }));
  applyTheme('dark');
  expect(document.documentElement.dataset.theme).toBeUndefined();
  vi.unstubAllGlobals();
  applyTheme('dark');
  expect(document.documentElement.dataset.theme).toBe('dark');
});
