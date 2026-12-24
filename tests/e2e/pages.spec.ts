import { readFileSync } from 'node:fs';
import type { PlacementTest } from '../../src/contracts/curriculum.ts';
import { finishLesson, newProgress } from '../../src/services/progress.ts';
import { saveProgress } from './open-step.ts';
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
    await page.getByRole('button', { name: 'I don’t know this yet' }).tap();
  }
  await expect(page.getByRole('heading', { level: 1 })).toHaveText('You can skip some lessons');
  await page.getByRole('link', { name: 'Start with this lesson' }).tap();
  const start = lessons.find(({ nodeId }) => nodeId === second!.startNodeId)!;
  await expect(page).toHaveURL(new RegExp(`${start.id.replace('lesson.', '')}$`));
  await page.goto('/');
  await expect(page.getByRole('link', { name: `: ${start.metadata.title}` })).toBeVisible();
  await expect(page.getByText('You can skip this').first()).toBeVisible();
});

test('a question of a finished lesson comes back after some days, also without a network', async ({ page, context }) => {
  test.setTimeout(60_000);
  await page.goto('/');
  const [lesson] = lessons;
  const before = new Date(Date.now() - 10 * 86_400_000);
  await saveProgress(page, finishLesson(newProgress(before), lesson!, before));
  await page.evaluate(() => navigator.serviceWorker.ready);
  await context.setOffline(true);

  const offline = await context.newPage();
  await offline.goto('/');
  await offline.getByRole('link', { name: 'Repeat 1 question' }).tap();
  const prompt = await offline.getByRole('heading', { level: 1 }).textContent();
  const step = lesson!.steps.find(step => step.type !== 'story' && !(step.type === 'slider-lab' && step.goal === null))!;
  expect(prompt).toContain(step.prompt.split('$')[0]!.trim());
  await playStep(offline, step, false);
  await expect(offline.getByRole('heading', { level: 1 })).toHaveText('Round finished');
  await offline.getByRole('link', { name: 'Back to the lessons' }).tap();
  await expect(offline.getByText('Keep it fresh')).toHaveCount(0);
  await offline.goto('/progress');
  await expect(offline.getByText('First step')).toBeVisible();
});
