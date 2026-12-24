import { lessons, openLesson, playStep } from './play.ts';
import { expect, test } from './test.ts';

const world = '[data-graphics]';

for (const graphics of ['full', 'simple', 'still']) {
  test.describe(graphics, () => {
    test.use({ graphics });
    test(`with the graphics “${graphics}” the glass is drawn, and a lesson works the same`, async ({ page }) => {
      test.setTimeout(90_000);
      await page.goto('/course');
      await expect(page.locator(world)).toHaveAttribute('data-graphics', graphics);
      await expect(page.locator(`${world} canvas`)).toHaveCount(graphics === 'still' ? 1 : 2);
      await page.getByRole('link', { name: 'All lessons as a list' }).tap();
      const [lesson] = lessons;
      await openLesson(page, lesson!);
      for (const step of lesson!.steps.slice(0, 5)) await playStep(page, step, false);
      await expect(page.locator('header')).toContainText(/Step 6/);
    });
  });
}

test.describe('less motion', () => {
  test.use({ graphics: 'full', reducedMotion: 'reduce' });
  test('a device that asks for less motion gets finished pictures, whatever was chosen', async ({ page }) => {
    await page.goto('/');
    await expect(page.locator(world)).toHaveAttribute('data-graphics', 'still');
  });
});

test.describe('no WebGL', () => {
  test.use({ graphics: 'full' });
  test('without WebGL, and after a crash of it, the painted picture stays', async ({ page }) => {
    await page.goto('/course');
    await expect(page.locator(`${world} canvas`)).toHaveCount(2);
    await page.evaluate(() => document.querySelector<HTMLCanvasElement>('[data-graphics] canvas:last-child')!.getContext('webgl2')!.getExtension('WEBGL_lose_context')!.loseContext());
    await expect(page.locator(world)).toHaveAttribute('data-graphics', 'still');
    await expect(page.locator(`${world} canvas`)).toHaveCount(1);

    await page.addInitScript(() => (HTMLCanvasElement.prototype.getContext = new Proxy(HTMLCanvasElement.prototype.getContext, { apply: (real, canvas, [kind, ...more]) => (kind === 'webgl2' ? null : Reflect.apply(real, canvas, [kind, ...more])) })));
    await page.reload();
    await expect(page.locator(world)).toHaveAttribute('data-graphics', 'still');
    await expect(page.getByRole('link', { name: 'Numbers' })).toBeVisible();
  });
});

test('the choice of graphics stays on the device', async ({ page }) => {
  await page.goto('/settings');
  await page.getByRole('radio', { name: /^Simple/ }).check();
  await page.reload();
  await expect(page.getByRole('radio', { name: /^Simple/ })).toBeChecked();
});
