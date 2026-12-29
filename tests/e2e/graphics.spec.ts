import type { Page } from '@playwright/test';
import { lessons, openLesson, playStep } from './play.ts';
import { expect, test } from './test.ts';

const world = '[data-graphics]';
/** Chromium says this about itself when it draws live glass without a graphics chip, as in these tests. */
const isWithoutChip = (problem: string) => problem.startsWith('console warning: [.WebGL-') && problem.includes('GPU stall due to ReadPixels');
/** On a busy computer, Firefox sometimes starts without WebGL and says so. Then the painted picture stays, as it should. */
const isRefused = (problem: string) => problem.includes('Failed to create WebGL context');
const hasWebGL = (page: Page) => page.evaluate(() => document.createElement('canvas').getContext('webgl2') !== null);

for (const graphics of ['full', 'simple', 'still']) {
  test.describe(graphics, () => {
    test.use({ graphics });
    test(`with the graphics “${graphics}” the glass is drawn, and a lesson works the same`, async ({ page, allowed }) => {
      test.setTimeout(90_000);
      if (graphics !== 'still') allowed.push(isWithoutChip, isRefused);
      await page.goto('/course');
      const isLive = graphics !== 'still' && (await hasWebGL(page));
      await expect(page.locator(world)).toHaveAttribute('data-graphics', isLive ? graphics : 'still');
      // Building the live glass without a graphics chip takes seconds on a busy computer.
      await expect(page.locator(`${world} canvas`)).toHaveCount(isLive ? 2 : 1, { timeout: 15_000 });
      await page.getByRole('link', { name: 'All lessons' }).tap();
      const [lesson] = lessons;
      await openLesson(page, lesson!);
      for (const step of lesson!.steps.slice(0, 5)) await playStep(page, step, false);
      await expect(page.locator('header')).toContainText(/Step 6/);
    });
  });
}

test.describe('less motion', () => {
  test.use({ graphics: 'full', reducedMotion: 'reduce' });
  test('a device that asks for less motion gets finished pictures, whatever was chosen', async ({ page, browserName }) => {
    test.skip(browserName === 'firefox', 'Playwright cannot ask the installed Firefox for this.');
    await page.goto('/');
    await expect(page.locator(world)).toHaveAttribute('data-graphics', 'still');
  });
});

test.describe('no WebGL', () => {
  test.use({ graphics: 'full' });
  test('without WebGL, and after a crash of it, the painted picture stays', async ({ page, allowed }) => {
    // Firefox can say what the test does here on purpose.
    allowed.push(isWithoutChip, isRefused, problem => problem.includes('WebGL context was lost'));
    await page.goto('/course');
    if (await hasWebGL(page)) {
      // Building the live glass without a graphics chip takes seconds on a busy computer.
      await expect(page.locator(`${world} canvas`)).toHaveCount(2, { timeout: 15_000 });
      await page.evaluate(() => document.querySelector<HTMLCanvasElement>('[data-graphics] canvas:last-child')!.getContext('webgl2')!.getExtension('WEBGL_lose_context')!.loseContext());
    }
    await expect(page.locator(world)).toHaveAttribute('data-graphics', 'still');
    await expect(page.locator(`${world} canvas`)).toHaveCount(1);

    await page.addInitScript(() => (HTMLCanvasElement.prototype.getContext = new Proxy(HTMLCanvasElement.prototype.getContext, { apply: (real, canvas, [kind, ...more]) => (kind === 'webgl2' ? null : Reflect.apply(real, canvas, [kind, ...more])) })));
    await page.reload();
    await expect(page.locator(world)).toHaveAttribute('data-graphics', 'still');
    await expect(page.getByRole('link', { name: 'Numbers' })).toBeVisible();
  });
});

test('the choice of graphics stays on the device', async ({ page, allowed }) => {
  allowed.push(isWithoutChip, isRefused);
  await page.goto('/settings');
  await page.getByRole('radio', { name: /^Simple/ }).check();
  await page.reload();
  await expect(page.getByRole('radio', { name: /^Simple/ })).toBeChecked();
});

test('the painted picture moves with the page, and so does the place to touch', async ({ page }) => {
  await page.goto('/course');
  await expect(page.locator(world)).toHaveAttribute('data-graphics', 'still');
  const { width, height } = page.viewportSize()!;
  /** The last letter of the formula, V, belongs to the last level. */
  const letter = { x: width * 0.87, y: height * 0.31 };
  for (const down of [0, 70]) {
    await page.goto('/course');
    await expect(page.locator(`${world} canvas`)).toHaveCount(1);
    await page.evaluate(top => window.scrollTo(0, top), down);
    await expect.poll(async () => (await page.locator(`${world} canvas`).boundingBox())!.y).toBeCloseTo(0 - down);
    await page.mouse.click(letter.x, letter.y - down);
    await expect(page).toHaveURL(/\/course\/papers$/);
  }
});

test('two quick changes of the theme end with the last one, also when its picture came first', async ({ page }) => {
  await page.route(/\/day[^/]*\.webp/, async route => {
    await new Promise(done => setTimeout(done, 1200));
    await route.continue();
  });
  await page.goto('/course');
  await expect(page.locator(world)).toHaveAttribute('data-graphics', 'still');
  for (const theme of ['light', 'dark']) await page.evaluate(name => (document.documentElement.dataset.theme = name), theme);
  await page.waitForTimeout(1800);
  await expect(page.locator(world)).toHaveCSS('opacity', '1');
  // Low on the picture there is only ground, on which words stand.
  const brightness = await page.evaluate(() => {
    const canvas = document.querySelector<HTMLCanvasElement>('[data-graphics] canvas')!;
    return Math.max(...canvas.getContext('2d')!.getImageData(canvas.width / 2, canvas.height - 9, 1, 1).data.slice(0, 3));
  });
  expect(brightness).toBeLessThan(60);
});
