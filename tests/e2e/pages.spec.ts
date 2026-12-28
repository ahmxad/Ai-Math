import { readFileSync } from 'node:fs';
import type { PlacementTest } from '../../src/contracts/curriculum.ts';
import { savedProgress } from './open-step.ts';
import { lessons, playStep } from './play.ts';
import { expect, test } from './test.ts';

const placement: PlacementTest = JSON.parse(readFileSync('src/content/placement-test.json', 'utf8'));

test('the placement test skips a topic that was answered right, and the next lesson follows', async ({ page }) => {
  test.setTimeout(60_000);
  await page.goto('/');
  await page.getByRole('button', { name: 'Start' }).tap();
  await page.getByRole('link', { name: 'Take placement test' }).tap();
  await page.getByRole('button', { name: 'Start test' }).tap();
  const [first, second] = placement.groups as unknown as PlacementTest['groups'][0][]; // Read from a file, where all are alike.
  for (const { lessonId, stepId } of first!.questions.slice(0, first!.passPoints)) {
    const step = lessons.find(({ id }) => id === lessonId)!.steps.find(({ id }) => id === stepId)!;
    await playStep(page, step, false);
  }
  for (let wrong = 0; wrong <= second!.questions.length - second!.passPoints; wrong++) {
    await expect(page.getByText(second!.title)).toBeVisible();
    await page.waitForTimeout(420); // A faster second tap counts as a double tap, and is ignored.
    await page.getByRole('button', { name: 'I don’t know' }).tap();
  }
  await expect(page.getByRole('heading', { level: 1 })).toHaveText('Test result');
  await page.getByRole('link', { name: 'Start lesson' }).tap();
  const start = lessons.find(({ nodeId }) => nodeId === second!.startNodeId)!;
  await expect(page).toHaveURL(new RegExp(`${start.id.replace('lesson.', '')}$`));
  await page.getByRole('link', { name: 'Close lesson' }).tap();
  await expect(page.getByRole('link', { name: new RegExp(`^Continue ?: ${start.metadata.title}`) })).toBeVisible();
  await expect.poll(async () => (await savedProgress(page))?.startNodeId).toBe(second!.startNodeId);
  await page.goto('/course/list');
  await expect(page.getByText(/^Optional\. /).first()).toBeVisible();
});

test('a tap on a goal shows how far it is, and the keyboard stays with the choices', async ({ page }) => {
  await page.goto('/course/goals');
  const goal = page.getByRole('radio', { name: /Read a formula for generating images/ });
  await goal.tap();
  await expect(page.getByRole('heading', { level: 1 })).toHaveText('117 lessons left');
  await expect(page.getByRole('heading', { level: 1 })).toBeInViewport();
  await page.getByRole('radio', { name: /Finish the whole course/ }).focus();
  await page.keyboard.press('ArrowUp');
  await expect(goal).toBeFocused();
  await expect(goal).toBeInViewport();
});
