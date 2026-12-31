import { openStep } from './open-step.ts';
import { lessons, mainButton } from './play.ts';
import { expect, test } from './test.ts';

test.skip(({ browserName }) => browserName !== 'chromium', 'Only Chrome can be started with larger letters.');

// The learner has set the letters of the browser to twice their size.
test.use({ viewport: { width: 390, height: 844 }, launchOptions: { args: ['--blink-settings=defaultFontSize=32'] } });

for (const path of ['', 'course', 'course/list', 'course/goals', 'course/learning', 'practice', 'search', 'progress', 'settings/backup', 'lab', 'symbols', 'book', 'papers', 'settings', 'settings/downloads', 'lesson/steps-to-the-right'])
  test(`with letters twice as large, nothing sticks out of the phone on /${path}`, async ({ page }) => {
    await page.setViewportSize({ width: 360, height: 740 });
    await page.goto(`/${path}`);
    await page.getByRole('heading', { level: 1 }).waitFor();
    // Not `innerWidth`: on a phone, it grows with the page.
    await expect.poll(() => page.evaluate(() => document.documentElement.scrollWidth)).toBe(360);
  });

test('with letters twice as large, the words of a list have most of the width of a narrow phone', async ({ page }) => {
  await page.setViewportSize({ width: 360, height: 740 });
  for (const path of ['course/list', 'course/numbers', 'course/numbers/the-line', 'practice', 'settings', 'settings/downloads']) {
    await page.goto(`/${path}`);
    await page.getByRole('heading', { level: 1 }).waitFor();
    // In a list whose words have no room, each line has two or three letters, and one entry is higher than the screen.
    for (const entry of await page.getByRole('main').getByRole('listitem').filter({ visible: true }).all())
      expect((await entry.boundingBox())!.height, `${path}: ${await entry.textContent()}`).toBeLessThan(740);
  }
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

test('with letters twice as large, the buttons below a question fit on a narrow phone', async ({ page }) => {
  await page.setViewportSize({ width: 360, height: 740 });
  await page.goto('/');
  const lesson = lessons.find(found => found.id === 'lesson.three-views')!;
  await openStep(page, lesson, 6);
  const buttons = page.getByRole('contentinfo').getByRole('button');
  await expect(mainButton(page)).toBeVisible();
  await expect(page.getByRole('button', { name: 'Scroll down' })).toBeVisible();
  for (const button of await buttons.all()) {
    const { left, right, isCut } = await button.evaluate(own => ({ left: own.getBoundingClientRect().left, right: own.getBoundingClientRect().right, isCut: own.scrollWidth > own.clientWidth }));
    const name = (await button.getAttribute('aria-label')) ?? (await button.textContent()) ?? '';
    expect({ isCut, isInside: left >= 0 && right <= 360 }, name).toEqual({ isCut: false, isInside: true });
  }
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(360);
});

test('with letters twice as large, a wide picture scrolls by itself, and the number keys keep their size', async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 640 });
  await page.goto('/');
  for (const [slug, index] of [['cut-off', 2], ['slopes-multiply', 2], ['weight-and-bias', 1], ['same-way-or-not', 6]] as const) {
    await openStep(page, lessons.find(found => found.id === `lesson.${slug}`)!, index);
    await expect.poll(() => page.evaluate(() => document.documentElement.scrollWidth), { message: slug }).toBe(320);
  }
  // The ball of a slider can reach both ends without lying on a button.
  await openStep(page, lessons.find(found => found.id === 'lesson.cut-off')!, 2);
  expect((await page.getByRole('main').getByRole('slider').first().boundingBox())!.width).toBeGreaterThan(200);
  await openStep(page, lessons.find(found => found.id === 'lesson.same-way-or-not')!, 6);
  // No formula ends behind the card beside it.
  for (const card of await page.getByRole('main').getByRole('button').filter({ has: page.locator('.katex') }).all())
    expect(await card.evaluate(own => own.querySelector('.katex-html')!.getBoundingClientRect().right - own.getBoundingClientRect().right), (await card.textContent())!).toBeLessThanOrEqual(0);
  await openStep(page, lessons.find(found => found.id === 'lesson.slopes-multiply')!, 2);
  for (const key of await page.getByRole('group', { name: 'Number keys' }).getByRole('button').all()) expect((await key.boundingBox())!.width).toBeGreaterThanOrEqual(44);
});
