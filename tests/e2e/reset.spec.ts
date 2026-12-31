import type { Page } from '@playwright/test';
import { finishLesson, newProgress } from '../../src/services/progress.ts';
import { saveProgress } from './open-step.ts';
import { lessons, mainButton, openLesson, playStep } from './play.ts';
import { expect, isSeen, test } from './test.ts';

const finished = (page: Page) => page.getByText(new RegExp(`^\\d+ of ${lessons.length} lessons finished`));
async function openReset(page: Page) {
  await page.goto('/');
  const now = new Date();
  await saveProgress(page, lessons.slice(0, 3).reduce((progress, lesson) => finishLesson(progress, lesson, now), newProgress(now)));
  await page.goto('/settings');
  await page.getByRole('radio', { name: 'Light' }).check();
  await page.getByRole('button', { name: 'Reset progress' }).click();
  await expect(page.getByRole('dialog', { name: 'Reset progress' })).toContainText('3 finished lessons');
}

test('progress can be reset with the keyboard alone, and Cancel is where it starts', async ({ page }) => {
  await openReset(page);
  const [cancel, red] = [page.getByRole('button', { name: 'Cancel' }), page.getByRole('dialog').getByRole('button', { name: 'Reset progress' })];
  await expect(cancel).toBeFocused();
  // Enter on the first focus changes nothing, and leads back to where the learner was.
  await page.keyboard.press('Enter');
  // A closed dialog is hidden a moment before the app has removed it, and only then can it open again.
  await expect(page.getByRole('dialog', { includeHidden: true })).toHaveCount(0);
  await expect(page.getByRole('button', { name: 'Reset progress' })).toBeFocused();

  await page.keyboard.press('Enter');
  await expect(red).toBeDisabled();
  await page.keyboard.press('Shift+Tab');
  await expect(page.getByLabel('Type RESET to confirm')).toBeFocused();
  await page.keyboard.type('RESET');
  await expect(red).toBeEnabled();
  // Enter in the field is not an answer.
  await page.keyboard.press('Enter');
  await expect(page.getByRole('dialog')).toBeVisible();
  await page.keyboard.press('Tab');
  await expect(cancel).toBeFocused();
  await page.keyboard.press('Tab');
  await expect(red).toBeFocused();
  await page.keyboard.press('Enter');
  await expect(page.getByText('Your progress was deleted.')).toBeVisible();
  await expect(page.getByRole('button', { name: 'Reset progress' })).toBeFocused();

  await page.goto('/course/list');
  await expect(finished(page)).toHaveText(/^0 of/);
  await page.goto('/settings');
  await expect(page.getByRole('radio', { name: 'Light' })).toBeChecked();
});

test('in a low window, the buttons do not cover the field', async ({ page }) => {
  await openReset(page);
  const field = page.getByLabel('Type RESET to confirm');
  // 400 % and 200 % on a laptop.
  for (const [width, height] of [[320, 256], [683, 328]] as const) {
    await page.setViewportSize({ width, height });
    await page.getByRole('dialog').getByRole('button', { name: 'Download backup' }).focus();
    await page.keyboard.press('Tab');
    await expect(field).toBeFocused();
    await expect.poll(() => isSeen(field), { message: `${width}` }).toBe(true);
  }
});

test('the backup from the dialog holds the progress that is deleted', async ({ page }) => {
  await openReset(page);
  const download = page.waitForEvent('download');
  await page.getByRole('dialog').getByRole('button', { name: 'Download backup' }).click();
  const path = await (await download).path();
  await page.getByLabel('Type RESET to confirm').fill('RESET');
  await page.getByRole('dialog').getByRole('button', { name: 'Reset progress' }).click();
  await expect(page.getByText('Your progress was deleted.')).toBeVisible();
  await page.goto('/settings/backup');
  await page.getByLabel('Restore backup').setInputFiles(path);
  await page.getByRole('button', { name: 'Replace progress' }).click();
  await expect(page.getByText('Your progress was restored.')).toBeVisible();
  await page.goto('/course/list');
  await expect(finished(page)).toHaveText(/^3 of/);
});

test('a second open tab forgets the old progress too, and what it saves later is only the new', async ({ page, context }) => {
  test.setTimeout(60_000);
  await openReset(page);
  const [list, player] = [await context.newPage(), await context.newPage()];
  await list.goto('/course/list');
  await expect(finished(list)).toHaveText(/^3 of/);
  // This one is in the middle of a lesson.
  const lesson = lessons[3]!;
  await openLesson(player, lesson);
  for (const step of lesson.steps.slice(0, -1)) await playStep(player, step, false);

  await page.getByLabel('Type RESET to confirm').fill('RESET');
  await page.getByRole('dialog').getByRole('button', { name: 'Reset progress' }).click();
  await expect(page.getByText('Your progress was deleted.')).toBeVisible();
  await expect(finished(list)).toHaveText(/^0 of/);

  await expect(mainButton(player)).toBeVisible();
  await playStep(player, lesson.steps.at(-1)!, false);
  await expect(player.locator('h1')).toHaveText('Lesson finished');
  await list.reload();
  await expect(finished(list)).toHaveText(/^1 of/);
});
