import type { Page } from '@playwright/test';
import { evaluate } from '../../src/services/math.ts';
import { openStep } from './open-step.ts';
import { answerWrong, lessons, mainButton, openLesson, playStep, sample } from './play.ts';
import { expect, test } from './test.ts';

/** A finger that goes down at the middle of `selector` and slides by the given pixels. Only Chrome can be sent a finger, the others get the mouse. */
async function slideFinger(page: Page, selector: string, by: { x: number; y: number }) {
  const box = (await page.locator(selector).first().boundingBox())!;
  const from = { x: box.x + box.width / 2, y: box.y + box.height / 2 };
  if (page.context().browser()!.browserType().name() !== 'chromium') {
    await page.mouse.move(from.x, from.y);
    await page.mouse.down();
    await page.mouse.move(from.x + by.x, from.y + by.y, { steps: 15 });
    return page.mouse.up();
  }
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

for (const lesson of sample) {
  test(`${lesson.id} can be finished by touch, with every wrong answer first`, async ({ page }) => {
    test.setTimeout(240_000);
    await openLesson(page, lesson);
    for (const step of lesson.steps) await playStep(page, step, true);
    await expect(page.locator('h1')).toHaveText(/^(Lesson|Unit|Level|Course) finished/);
  });
}

/** The longest question of each kind. */
const longest = ['mcq', 'fill-number', 'match-pairs', 'tap-build', 'slider-lab', 'spot-error'].map(
  type =>
    lessons
      .flatMap(lesson => lesson.steps.flatMap((step, index) => (step.type === type && !(step.type === 'slider-lab' && !step.goal) ? [{ lesson, step, index }] : [])))
      .sort((a, b) => b.step.prompt.length - a.step.prompt.length)[0]!,
);
for (const { lesson, step, index } of longest) {
  test(`after a wrong answer the question stays in sight: ${step.type}`, async ({ page }) => {
    await page.goto('/');
    for (const [width, height] of [[320, 568], [412, 732]] as const) {
      await page.setViewportSize({ width, height });
      await openStep(page, lesson, index);
      await answerWrong(page, step);
      const seen = () =>
        page.evaluate(() => {
          const box = (selector: string) => document.querySelector(selector)!.getBoundingClientRect();
          const [bar, question, foot] = [box('header'), box('h1'), box('footer')];
          const said = [...document.querySelectorAll('main [role=status]')].at(-1)!.getBoundingClientRect();
          return { isBelowBar: question.top >= bar.bottom - 1, isWhole: question.bottom <= foot.top, isExplained: said.top < foot.top - 60 && said.bottom > question.bottom };
        });
      const good = { isBelowBar: true, isWhole: true, isExplained: true };
      await expect.poll(seen, { message: `at ${width}` }).toEqual(good);
      // Also at the end of the explanation.
      await page.evaluate(() => window.scrollTo(0, document.documentElement.scrollHeight));
      expect(await seen(), `scrolled at ${width}`).toMatchObject({ isBelowBar: true, isWhole: true });
    }
  });
}

// A phone at 200 %, a laptop window at 200 %, and at 400 %. There the question can be higher than the room that is left.
for (const [width, height] of [[206, 390], [683, 328], [320, 256]] as const) {
  test(`on a zoomed page of ${width} x ${height}, the explanation of a mistake starts in sight`, async ({ page }) => {
    await page.setViewportSize({ width, height });
    await page.goto('/');
    for (const { lesson, step, index } of longest) {
      const wrong = step.type === 'mcq' ? step.choices.find(({ correct }) => !correct) : step.type === 'spot-error' ? step.lines.find(({ isError }) => !isError) : undefined;
      if (!wrong) continue;
      await openStep(page, lesson, index);
      await page.locator(`input[value="${wrong.id}"]`).check();
      // With the keyboard, the way to the button leads through everything below the answers.
      await page.evaluate(() => window.scrollTo(0, document.documentElement.scrollHeight));
      await mainButton(page).press('Enter');
      await expect(page.getByText('Not correct')).toBeAttached();
      const isSeen = () =>
        page.evaluate(() => {
          const title = [...document.querySelectorAll('main [role=status] p')].find(own => own.textContent!.includes('Not correct'))!;
          const { left, top, bottom } = title.getBoundingClientRect();
          return [top + 2, bottom - 2].every(y => title.contains(document.elementFromPoint(left + 4, y)));
        });
      await expect.poll(isSeen, { message: lesson.id }).toBe(true);
    }
  });
}

test('a message about saving is seen, and scrolls away, so that it never covers a question', async ({ page }) => {
  // A phone at 200 %, where the message is almost as high as the screen.
  await page.setViewportSize({ width: 206, height: 390 });
  await page.goto('/');
  const lesson = lessons.find(found => found.id === 'lesson.now-and-next')!;
  await openStep(page, lesson, 5);
  // Now the disk is full.
  await page.evaluate(() => {
    IDBObjectStore.prototype.put = () => {
      throw new DOMException('full', 'QuotaExceededError');
    };
  });
  const notice = page.getByText('Your latest progress could not be saved.');
  // First the message appears on a step that is open, then it is there before the step.
  for (const step of lesson.steps.slice(5, 7)) {
    await playStep(page, step, false);
    await expect(page.locator('h1')).toBeFocused();
    await expect(notice).toBeInViewport();
    expect(await page.evaluate(() => window.scrollY)).toBe(0);
  }
  await page.evaluate(() => window.scrollTo(0, document.documentElement.scrollHeight));
  await expect(notice).not.toBeInViewport();
});

test('a ball on the number line follows the finger all the way', async ({ page }) => {
  await openLesson(page, lessons[0]!);
  const line = (await page.locator('main svg[role=img]').boundingBox())!;
  const oneStep = (line.width * 260) / 300 / 10;
  await slideFinger(page, '.cursor-grab', { x: oneStep * 4, y: 0 });
  await expect(page.locator('main [role=status]').first()).toContainText(/Now at 7/);
});

test('the tip of an arrow follows the finger, and the page still scrolls beside it', async ({ page, browserName }) => {
  await page.goto('/lesson/arrow-and-list');
  const plane = (await page.locator('main svg[role=img]').boundingBox())!;
  const oneStep = (plane.width * 264) / 300 / 7;
  await slideFinger(page, '.cursor-grab', { x: oneStep, y: -2 * oneStep });
  await expect(page.locator('main [role=status]').first()).toContainText(/4 right, 3+ up/);

  // A mouse does not scroll a page.
  if (browserName !== 'chromium') return;
  await page.setViewportSize({ width: 390, height: 500 });
  await slideFinger(page, 'h1', { x: 0, y: -80 });
  expect(await page.evaluate(() => window.scrollY)).toBeGreaterThan(30);
});

test('the part to drag is at least 44 pixels wide on the narrowest phone', async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 568 });
  for (const slug of ['steps-to-the-right', 'arrow-and-list']) {
    await page.goto(`/lesson/${slug}`);
    const handle = (await page.getByTestId('drag-handle').first().boundingBox())!;
    expect(Math.min(handle.width, handle.height)).toBeGreaterThanOrEqual(44);
  }
});

test('answers and formulas have spoken names', async ({ page }) => {
  const openAt = (slug: string, stepId: string) => {
    const lesson = lessons.find(({ id }) => id === `lesson.${slug}`)!;
    return openStep(page, lesson, lesson.steps.findIndex(({ id }) => id === `step.${stepId}`));
  };
  await page.goto('/');
  await openAt('smaller-or-larger', 'coldest');
  await expect(page.getByRole('radio', { name: /^negative 4 ?, because/ })).toBeVisible();
  await openAt('after-the-point', 'same');
  await expect(page.getByRole('button', { name: 'one quarter' })).toBeVisible();
});

test('formulas are drawn with the bundled KaTeX fonts', async ({ page }) => {
  await page.goto('/symbols');
  await page.getByRole('button', { name: /^Functions/ }).tap(); // The signs of level 0 have no letters.
  await expect(page.getByTestId('formula').first()).toBeVisible();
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
    await page.getByRole('group', { name: 'Number keys' }).getByRole('button', { name: String(evaluate(step.answer)), exact: true }).tap();
    await mainButton(page).dblclick();
    await expect(page.locator('main [role=status]').last()).toContainText('Correct');
    return;
  }
});
