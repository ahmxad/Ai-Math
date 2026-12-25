import { expect, test } from './test.ts';

const NAMES = ['Vectors', 'Matrices', 'Slopes', 'Gradient descent', 'Distributions', 'Softmax', 'Attention', 'Mini transformer'];

test.describe('on a small phone', () => {
  test.use({ viewport: { width: 320, height: 568 } });

  test('the Lab shows all eight instruments at once', async ({ page }) => {
    await page.goto('/');
    await page.getByRole('link', { name: 'Lab' }).tap();
    const bar = await page.getByRole('navigation', { name: 'Main' }).boundingBox();
    for (const name of NAMES) {
      const tile = await page.getByRole('main').getByRole('link', { name }).boundingBox();
      expect(tile!.y + tile!.height, name).toBeLessThanOrEqual(bar!.y + 1);
    }
  });

  test('everything of an instrument is on the screen', async ({ page }) => {
    await page.goto('/lab/vectors');
    for (const name of NAMES) {
      await expect(page.getByRole('heading', { level: 1 })).toHaveText(name);
      for (const control of await page.getByRole('button').or(page.getByRole('link')).or(page.getByRole('slider')).all()) {
        const box = (await control.boundingBox())!;
        const label = `${name}: ${await control.evaluate(own => own.getAttribute('aria-label') ?? own.textContent)}`;
        expect(box.x, label).toBeGreaterThanOrEqual(0);
        expect(box.x + box.width, label).toBeLessThanOrEqual(320.5);
        expect(box.y, label).toBeGreaterThanOrEqual(0);
        expect(box.y + box.height, label).toBeLessThanOrEqual(568.5);
      }
      await page.getByRole('button', { name: 'Next' }).tap();
    }
  });
});

test('the picture itself is the control, and the buttons do the same', async ({ page }) => {
  await page.goto('/lab/slopes');
  await expect(page.getByTestId('lab-words').getByText('Drag the point along the curve.')).toBeVisible();
  const handle = page.getByTestId('drag-handle');
  const box = (await handle.boundingBox())!;
  const [x, y] = [box.x + box.width / 2, box.y + box.height / 2];
  await page.mouse.move(x, y);
  await page.mouse.down();
  await page.mouse.move(x + 60, y, { steps: 5 });
  await page.mouse.up();
  await expect(page.getByTestId('lab-words').getByText('Drag the point along the curve.')).toBeHidden();
  expect((await handle.boundingBox())!.x).toBeGreaterThan(box.x + 40);
  await page.getByRole('button', { name: 'Numbers' }).click();
  const more = page.getByRole('button', { name: 'x: more' });
  for (let press = 0; press < 30 && (await more.getAttribute('aria-disabled')) !== 'true'; press++) await more.press('Enter');
  await expect(page.getByRole('status')).toContainText('On one step to the right, the line rises by 3');
});

test('the picture is below the finger in the next frame, and lets go on a step', async ({ page }) => {
  for (const [name, along] of [['vectors', 'xy'], ['matrices', 'xy'], ['slopes', 'x'], ['gradient-descent', 'x'], ['distributions', 'x'], ['softmax', 'y']] as const) {
    await page.goto(`/lab/${name}`);
    const handle = page.getByTestId('drag-handle');
    const box = (await (name === 'softmax' ? handle.first() : handle.last()).boundingBox())!;
    const from = { x: box.x + box.width / 2, y: box.y + box.height / 2 };
    const way = name === 'gradient-descent' ? -1 : 1;
    await page.mouse.move(from.x, from.y);
    await page.mouse.down();
    // Small, uneven ways, so that no place is a step of the instrument.
    for (const far of [7, 12, 19, 23, 31]) {
      const finger = { x: from.x + way * (along === 'y' ? 0 : far), y: from.y + (along === 'x' ? 0 : far) };
      await page.mouse.move(finger.x, finger.y);
      const off = await page.evaluate(
        async ({ finger, along }) => {
          await new Promise(requestAnimationFrame);
          const svg = document.querySelector('.lab-picture svg[role="img"]')!;
          const { left, top } = svg.getBoundingClientRect();
          const balls = [...svg.querySelectorAll('[data-testid="ball"]')].map(ball => {
            const [x, y] = ball.getAttribute('transform')!.match(/-?[\d.]+/g)!.map(Number);
            return Math.hypot(along === 'y' ? 0 : left + x! - finger.x, along === 'x' ? 0 : top + y! - finger.y);
          });
          return Math.min(...balls);
        },
        { finger, along },
      );
      expect(off, `${name} after ${far} px`).toBeLessThan(1);
    }
    await page.mouse.up();
  }
});

test('a swipe goes to the next instrument, and one tap goes back to the Lab', async ({ page }) => {
  await page.goto('/lab');
  await page.getByRole('link', { name: 'Vectors' }).click();
  const swipe = async (from: number, to: number) => {
    await page.mouse.move(from, 150);
    await page.mouse.down();
    await page.mouse.move(to, 155, { steps: 6 });
    await page.mouse.up();
  };
  await swipe(300, 120);
  await expect(page.getByRole('heading', { level: 1 })).toHaveText('Matrices');
  await swipe(100, 280);
  await expect(page.getByRole('heading', { level: 1 })).toHaveText('Vectors');
  await page.getByRole('link', { name: 'Back to Lab' }).click();
  await expect(page.getByRole('heading', { level: 1 })).toHaveText('Lab');
});

test('the ball rolls to a valley, and jumps away when the learning rate is too large', async ({ page }) => {
  await page.goto('/lab/gradient-descent');
  await page.getByRole('button', { name: 'Play' }).click();
  await expect(page.getByTestId('lab-words').getByText('The ball rests here, but the other valley is deeper.')).toBeVisible({ timeout: 15_000 });
  await page.getByRole('slider', { name: 'Learning rate' }).fill('1');
  await page.getByRole('button', { name: 'Play' }).click();
  await expect(page.getByTestId('lab-words').getByText('The ball jumped out of the picture')).toBeVisible();
});

for (const graphics of ['simple', 'full'] as const) {
  test.describe(`with ${graphics} graphics`, () => {
    test.use({ graphics });
    test('an instrument starts by itself', async ({ page }) => {
      await page.goto('/lab/distributions');
      await expect(page.getByTestId('drop')).toHaveCount(100, { timeout: 15_000 });
      await page.goto('/lab/transformer');
      await expect(page.getByTestId('lab-words').getByText('Most likely next word: Tom')).toBeVisible({ timeout: 15_000 });
    });
    test('while an instrument shows that it can be moved, its words fit the picture', async ({ page }) => {
      test.setTimeout(60_000);
      await page.goto('/lab/attention');
      await page.getByTestId('lab-words').waitFor();
      // Both are read at the same moment, again and again, while it shows itself.
      const seen = await page.evaluate(async () => {
        const pairs = new Set<string>();
        for (let look = 0; look < 45; look++) {
          const chosen = document.querySelector('[aria-pressed="true"]')?.textContent;
          pairs.add(`${chosen}: ${document.querySelector('[data-testid="lab-words"] p')?.textContent}`);
          await new Promise(done => setTimeout(done, 100));
        }
        return [...pairs];
      });
      expect(seen).toContain('they: “they” looks most at “Cats”');
      expect(seen).toContain('they: “they” looks most at “sofas”');
      expect(seen.length).toBeGreaterThan(1);
      for (const pair of seen) expect(pair).toMatch(/^(\w+): “\1” looks most at/);
      // Every other one also comes to rest without an error.
      for (const id of ['vectors', 'matrices', 'slopes', 'softmax']) {
        await page.goto(`/lab/${id}`);
        await page.waitForTimeout(3500);
      }
    });
  });
}

test('the mini transformer finishes a sentence and starts again', async ({ page }) => {
  await page.goto('/lab/transformer');
  const words = page.getByRole('group', { name: 'Add a word' });
  const text = page.getByTestId('lab-text');
  await words.getByRole('button', { name: 'Tom' }).tap();
  await expect(text).toHaveText('“Mia calls Tom”');
  // Also while the drawing still runs. The page must log no error.
  await words.getByRole('button', { name: 'full stop' }).tap();
  await expect(text).toHaveText('“Mia calls Tom.”');
  await words.getByRole('button', { name: 'Mia' }).tap();
  await expect(text).toHaveText('“Mia”');
  await page.getByRole('button', { name: 'Delete word' }).tap();
  await words.getByRole('button', { name: 'Tom' }).tap();
  await expect(text).toHaveText('“Tom”');
});

test('a phone on its side, or 200 % on a laptop: every word can be reached', async ({ page }) => {
  await page.setViewportSize({ width: 740, height: 360 });
  await page.goto('/lab/attention');
  await page.getByRole('button', { name: 'lazy', exact: true }).tap();
  await expect(page.getByTestId('lab-words')).toContainText('“lazy” looks most at “Cats”');
  await page.goto('/lab/transformer');
  await page.getByRole('group', { name: 'Add a word' }).getByRole('button', { name: 'Tom' }).tap();
  await expect(page.getByTestId('lab-text')).toHaveText('“Mia calls Tom”');
  // The next instrument begins at its name, for the keyboard and for screen readers.
  await page.getByRole('button', { name: 'Next' }).tap();
  await expect(page.getByRole('heading', { level: 1, name: 'Vectors' })).toBeFocused();
});

test('on the smallest phone, every word of Attention stays on the screen, also with two equal shares', async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 568 });
  await page.goto('/lab/attention');
  await page.getByRole('button', { name: 'because', exact: true }).tap();
  await expect(page.getByTestId('lab-words')).toContainText('from each');
  const picture = (await page.locator('main svg').first().boundingBox())!;
  const last = (await page.getByRole('button', { name: 'lazy', exact: true }).boundingBox())!;
  expect(last.y + last.height).toBeLessThanOrEqual(picture.y + picture.height + 1);
});
