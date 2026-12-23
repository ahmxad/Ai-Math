import { flush } from 'solid-js';
import { expect, test, vi } from 'vitest';
import type { LearnerProgress } from '../../src/contracts/progress.ts';
import { exportProgress } from '../../src/services/backup.ts';
import { finishLesson, newProgress } from '../../src/services/progress.ts';
import { click, fixtureCurriculum, renderApp } from './render-app.tsx';

const now = new Date('2026-01-31T09:30:00.000Z');
const empty = newProgress(now);
const learned = finishLesson(empty, fixtureCurriculum.lessons[0]!, now);
/** Lets promises settle, then the page. */
const settle = async () => {
  for (let turn = 0; turn < 5; turn++) await new Promise(done => setTimeout(done));
  flush();
};
const page = () => document.body.textContent;

async function restore(change: () => Promise<void>) {
  renderApp('/settings', empty, { load: async () => empty, change });
  const input = document.querySelector<HTMLInputElement>('input[type=file]')!;
  Object.defineProperty(input, 'files', { value: [new File([exportProgress(learned, now)], 'backup.json')] });
  input.dispatchEvent(new Event('change', { bubbles: true }));
  await settle();
  click('Replace with the backup');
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

test('a backup holds what another tab saved in the meantime', async () => {
  let stored: LearnerProgress = empty;
  let file: Blob | undefined;
  URL.createObjectURL = blob => {
    file = blob as Blob;
    return '';
  };
  URL.revokeObjectURL = () => {};
  vi.spyOn(HTMLAnchorElement.prototype, 'click').mockImplementation(() => {});
  renderApp('/settings', empty, { load: async () => stored, change: async () => {} });
  await settle();
  stored = learned;
  click('Save a backup file');
  await settle();
  expect(JSON.parse(await file!.text()).progress.nodes['node.adding'].status).toBe('completed');
  expect(page()).toContain('1 lesson finished');
});

test('progress that could not be read is explained, and shown once it can be', async () => {
  let works = false;
  const load = async () => {
    if (!works) throw new Error('blocked');
    return learned;
  };
  const state = renderApp('/', empty, { load, change: async () => {} }, false);
  expect(page()).toContain('Your saved progress could not be read');
  works = true;
  await state.refresh();
  flush();
  expect(page()).not.toContain('Your saved progress could not be read');
  expect(page()).toContain('1 of 3 lessons finished');
});
