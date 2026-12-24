import { readFileSync } from 'node:fs';
import type { PlacementTest } from '../../src/contracts/curriculum.ts';
import { lessons, playStep } from './play.ts';
import { expect, test } from './test.ts';

const placement: PlacementTest = JSON.parse(readFileSync('src/content/placement-test.json', 'utf8'));

test('the placement test skips a topic that was answered right, and the next lesson follows', async ({ page }) => {
  test.setTimeout(60_000);
  await page.goto('/');
  await page.getByRole('link', { name: 'I know some maths already' }).tap();
  await page.getByRole('button', { name: 'Start the test' }).tap();
  const [first, second] = placement.groups as unknown as PlacementTest['groups'][0][]; // Read from a file, where all are alike.
  for (const { lessonId, stepId } of first!.questions.slice(0, first!.passPoints)) {
    const step = lessons.find(({ id }) => id === lessonId)!.steps.find(({ id }) => id === stepId)!;
    await playStep(page, step, false);
  }
  for (let wrong = 0; wrong <= second!.questions.length - second!.passPoints; wrong++) {
    await expect(page.getByText(second!.title)).toBeVisible();
    await page.waitForTimeout(420); // A faster second tap counts as a double tap, and is ignored.
    await page.getByRole('button', { name: 'I don’t know this yet' }).tap();
  }
  await expect(page.getByRole('heading', { level: 1 })).toHaveText('You can skip some lessons');
  await page.getByRole('link', { name: 'Start with this lesson' }).tap();
  const start = lessons.find(({ nodeId }) => nodeId === second!.startNodeId)!;
  await expect(page).toHaveURL(new RegExp(`${start.id.replace('lesson.', '')}$`));
  await page.goto('/');
  await expect(page.getByRole('heading', { level: 1 })).toHaveText(start.metadata.title);
  await page.goto('/course/list');
  await expect(page.getByText('You can skip this').first()).toBeVisible();
});
