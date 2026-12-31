import { readFileSync } from 'node:fs';
import type { PlacementTest } from '../../src/contracts/curriculum.ts';
import { openStep, savedProgress } from './open-step.ts';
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

test('at 400 % the tabs do not cover what has the focus', async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 256 });
  for (const path of ['/settings', '/course/numbers', '/symbols']) {
    await page.goto(path);
    await page.getByRole('heading', { level: 1 }).first().waitFor();
    for (const control of await page.getByRole('main').getByRole('button').or(page.getByRole('main').getByRole('link')).filter({ visible: true }).all()) {
      await control.focus();
      // Firefox does not scroll when a part of the control is in sight already.
      const isSeen = () =>
        control.evaluate(own => {
          const { left, top, width, height } = own.getBoundingClientRect();
          return [0.1, 0.3, 0.5, 0.7, 0.9].some(share => own.contains(document.elementFromPoint(left + width / 2, top + height * share)));
        });
      await expect.poll(isSeen, { message: `${path}: ${await control.textContent()}` }).toBe(true);
    }
  }
});

test('in a contrast theme with a light background, the numbers of a matrix are dark', async ({ page, browserName }) => {
  test.skip(browserName === 'firefox', 'Playwright cannot ask the installed Firefox for this.');
  await page.emulateMedia({ forcedColors: 'active', colorScheme: 'light' });
  await page.goto('/');
  await openStep(page, lessons.find(({ id }) => id === 'lesson.rows-meet-vector')!, 0);
  // Row 1 is marked and has colours of its own, so the last number counts.
  const light = await page.getByRole('img', { name: /matrix/i }).first().evaluate(own => {
    const pen = document.createElement('canvas').getContext('2d')!;
    pen.fillStyle = getComputedStyle([...own.querySelectorAll('*')].filter(({ children, textContent }) => children.length === 0 && textContent!.trim()).at(-1)!).color;
    pen.fillRect(0, 0, 1, 1);
    return Math.max(...pen.getImageData(0, 0, 1, 1).data.slice(0, 3));
  });
  expect(light).toBeLessThan(110);
});
