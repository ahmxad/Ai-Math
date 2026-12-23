import type { Page } from '@playwright/test';
import { lessons, mainButton, openLesson, playStep } from './play.ts';
import { expect, test } from './test.ts';

/** A finger that goes down at the middle of `selector` and slides by the given pixels. */
async function slideFinger(page: Page, selector: string, by: { x: number; y: number }) {
  const box = (await page.locator(selector).first().boundingBox())!;
  const from = { x: box.x + box.width / 2, y: box.y + box.height / 2 };
  const client = await page.context().newCDPSession(page);
  const send = (type: 'touchStart' | 'touchMove' | 'touchEnd', share: number) =>
    client.send('Input.dispatchTouchEvent', {
      type,
      touchPoints: type === 'touchEnd' ? [] : [{ x: from.x + by.x * share, y: from.y + by.y * share }],
    });
  await send('touchStart', 0);
  for (let step = 1; step <= 15; step++) {
    await send('touchMove', step / 15);
    await page.waitForTimeout(16);
  }
  await send('touchEnd', 1);
}

for (const lesson of lessons) {
  test(`${lesson.id} can be finished by touch, with every wrong answer first`, async ({ page }) => {
    test.setTimeout(120_000);
    await openLesson(page, lesson);
    for (const step of lesson.steps) await playStep(page, step, true);
    await expect(page.locator('h1')).toHaveText('Lesson finished');
  });
}

test('a ball on the number line follows the finger all the way', async ({ page }) => {
  await openLesson(page, lessons[0]!);
  const line = (await page.locator('main svg[role=img]').boundingBox())!;
  const oneStep = (line.width * 260) / 300 / 10;
  await slideFinger(page, '.cursor-grab', { x: oneStep * 4, y: 0 });
  await expect(page.locator('main [role=status]').first()).toContainText(/Now at 7/);
});

test('the tip of an arrow follows the finger, and the page still scrolls beside it', async ({ page }) => {
  await page.goto('/lesson/arrows-and-matching');
  const plane = (await page.locator('main svg[role=img]').boundingBox())!;
  const oneStep = (plane.width * 264) / 300 / 7;
  await slideFinger(page, '.cursor-grab', { x: oneStep, y: -2 * oneStep });
  await expect(page.locator('main [role=status]').first()).toContainText(/4 right, 3+ up/);

  await page.setViewportSize({ width: 390, height: 500 });
  await slideFinger(page, 'h1', { x: 0, y: -80 });
  expect(await page.evaluate(() => window.scrollY)).toBeGreaterThan(30);
});

test('the part to drag is at least 44 pixels wide on the narrowest phone', async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 568 });
  for (const slug of ['numbers-on-a-line', 'arrows-and-matching']) {
    await page.goto(`/lesson/${slug}`);
    const handle = (await page.locator('.cursor-grab').first().boundingBox())!;
    expect(Math.min(handle.width, handle.height)).toBeGreaterThanOrEqual(44);
  }
});

for (const lesson of lessons) {
  test(`${lesson.id} fits a 320 pixel phone, and says when there is more below`, async ({ page }) => {
    test.setTimeout(60_000);
    await page.setViewportSize({ width: 320, height: 568 });
    await openLesson(page, lesson);
    const look = (where: string) =>
      // Both are read at one moment, and again until the page stops scrolling: only a lasting problem counts.
      expect
        .poll(
          () =>
            page.evaluate(() => {
              const root = document.documentElement;
              const main = document.querySelector('main')!;
              const footer = document.querySelector('footer');
              const end = main.getBoundingClientRect().bottom - parseFloat(getComputedStyle(main).paddingBottom);
              const isEndHidden = footer !== null && end > footer.getBoundingClientRect().top + 1;
              return {
                pixelsTooWide: root.scrollWidth - root.clientWidth,
                isEndHiddenSilently: isEndHidden && !document.querySelector('[aria-label="More below"]'),
              };
            }),
          { message: where, timeout: 3000 },
        )
        .toEqual({ pixelsTooWide: 0, isEndHiddenSilently: false });
    for (const step of lesson.steps) {
      await expect(page.locator('h1')).toBeVisible();
      await look(step.id);
      await playStep(page, step, false, () => look(`${step.id}, answered`));
    }
  });
}

test('answers and formulas have spoken names', async ({ page }) => {
  const [lesson] = lessons;
  await openLesson(page, lesson!);
  for (const step of lesson!.steps) {
    if (step.id === 'step.coldest') {
      await expect(page.getByRole('radio', { name: /^negative 5 ?, because/ })).toBeVisible();
    }
    if (step.type === 'match-pairs') {
      await expect(page.getByRole('button', { name: 'three quarters' })).toBeVisible();
      break;
    }
    await playStep(page, step, false);
  }
});

test('formulas are drawn with the bundled KaTeX fonts', async ({ page }) => {
  await page.goto('/symbols');
  await expect(page.locator('.katex').first()).toBeVisible();
  const loaded = await page.evaluate(async () => {
    await document.fonts.ready;
    return [...document.fonts].filter(font => font.status === 'loaded').map(font => font.family);
  });
  expect(loaded).toContain('KaTeX_Main');
  expect(loaded).toContain('KaTeX_Math');
});

test('a double tap on Check does not skip the explanation', async ({ page }) => {
  const [lesson] = lessons;
  await openLesson(page, lesson!);
  for (const step of lesson!.steps) {
    if (step.type !== 'fill-number') {
      await playStep(page, step, false);
      continue;
    }
    await page.getByRole('group', { name: 'Number keys' }).getByRole('button', { name: '4', exact: true }).tap();
    await mainButton(page).dblclick();
    await expect(page.locator('main [role=status]').last()).toContainText('That’s right');
    return;
  }
});
