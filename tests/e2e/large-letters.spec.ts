import { expect, test } from './test.ts';

test.skip(({ browserName }) => browserName !== 'chromium', 'Only Chrome can be started with larger letters.');

// The learner has set the letters of the browser to twice their size.
test.use({ viewport: { width: 390, height: 844 }, launchOptions: { args: ['--blink-settings=defaultFontSize=32'] } });

for (const path of ['', 'course', 'course/learning', 'practice', 'lab', 'symbols', 'book', 'papers', 'settings', 'settings/downloads', 'lesson/steps-to-the-right'])
  test(`with letters twice as large, nothing sticks out of the phone on /${path}`, async ({ page }) => {
    await page.goto(`/${path}`);
    await page.getByRole('heading', { level: 1 }).waitFor();
    await expect.poll(() => page.evaluate(() => document.documentElement.scrollWidth - innerWidth)).toBe(0);
  });

test('with letters twice as large, every control of an instrument can be reached', async ({ page }) => {
  for (const id of ['matrices', 'gradient-descent', 'transformer']) {
    await page.goto(`/lab/${id}`);
    await page.getByRole('heading', { level: 1 }).waitFor();
    for (const control of await page.getByRole('button').or(page.getByRole('link')).filter({ visible: true }).all()) {
      if (await control.evaluate(own => own.closest('ul, [data-testid="lab-scene"]') !== null)) continue;
      await control.scrollIntoViewIfNeeded();
      const box = (await control.boundingBox())!;
      const name = `${id}: ${(await control.getAttribute('aria-label')) ?? (await control.textContent())}`;
      expect(box.x, name).toBeGreaterThanOrEqual(0);
      expect(box.x + box.width, name).toBeLessThanOrEqual(390);
      expect(box.y + box.height, name).toBeLessThanOrEqual(844);
    }
  }
});
