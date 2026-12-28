import type { Page } from '@playwright/test';
import type { Lesson } from '../../src/contracts/curriculum.ts';
import type { LearnerProgress } from '../../src/contracts/progress.ts';
import { newProgress, recordAnswer } from '../../src/services/progress.ts';

/**
 * Opens a lesson at any step without playing the steps before it. The app continues after the last
 * answered step, so this saves an answer for the step before. The app must be open already.
 */
export async function openStep(page: Page, lesson: Lesson, index: number, base = '') {
  const before = lesson.steps[index - 1];
  const now = new Date();
  const progress = before
    ? recordAnswer(newProgress(now), lesson, { stepId: before.id, correct: true, tries: 1 }, now)
    : newProgress(now);
  await saveProgress(page, progress);
  await page.goto(`${base}/lesson/${lesson.id.replace('lesson.', '')}`);
  await page.locator('h1').waitFor();
}

/** Replaces what is saved on this device. Waits for the app, which makes the database: the page counts as loaded before the app has started. */
export async function saveProgress(page: Page, progress: LearnerProgress) {
  await page.locator('h1').first().waitFor();
  await page.evaluate(
    progress =>
      new Promise<void>((done, fail) => {
        const open = indexedDB.open('ai-math-quest');
        open.onerror = () => fail(open.error);
        open.onsuccess = () => {
          const write = open.result.transaction('progress', 'readwrite');
          write.objectStore('progress').put({ id: 'learner', schemaVersion: progress.schemaVersion, progress });
          write.oncomplete = () => (open.result.close(), done());
        };
      }),
    progress,
  );
}

/** What is saved on this device now. The app shows a change at once and saves it a moment later, so whoever leaves the page has to wait for it. */
export const savedProgress = (page: Page) =>
  page.evaluate(
    () =>
      new Promise<LearnerProgress | undefined>((done, fail) => {
        const open = indexedDB.open('ai-math-quest');
        open.onerror = () => fail(open.error);
        open.onsuccess = () => {
          const read = open.result.transaction('progress').objectStore('progress').get('learner');
          read.onsuccess = () => (open.result.close(), done(read.result?.progress));
        };
      }),
  );
