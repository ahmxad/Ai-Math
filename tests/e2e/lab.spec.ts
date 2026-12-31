import { expect, isRefused, isSeen, test } from './test.ts';

const NAMES = ['Vectors', 'Matrices', 'Slopes', 'Gradient descent', 'Distributions', 'Softmax', 'Attention', 'Mini transformer'];

test.describe('on a small phone', () => {
  test.use({ viewport: { width: 320, height: 568 } });

  test('the Lab names what each of the eight instruments shows', async ({ page }) => {
    await page.goto('/');
    await page.getByRole('link', { name: 'Lab' }).tap();
    await expect(page.getByRole('main').getByRole('heading', { level: 2 })).toHaveText(['Arrows and tables', 'Slopes and valleys', 'Probability', 'Language models']);
    for (const name of NAMES) await expect(page.getByRole('main').getByRole('link', { name })).toBeVisible();
  });

  test('nothing of an instrument is cut off, and what it is stands above the picture', async ({ page }) => {
    await page.goto('/lab/vectors');
    for (const name of NAMES) {
      await expect(page.getByRole('heading', { level: 1 })).toHaveText(name);
      const what = (await page.locator('[data-id="what"] p').boundingBox())!;
      const picture = (await page.getByRole('main').getByRole('img').first().boundingBox())!;
      expect(what.y + what.height, name).toBeLessThanOrEqual(picture.y + 1);
      expect(picture.height, name).toBeGreaterThan(300);
      for (const control of await page.getByRole('button').or(page.getByRole('link')).or(page.getByRole('slider')).all()) {
        const box = (await control.boundingBox())!;
        const label = `${name}: ${await control.evaluate(own => own.getAttribute('aria-label') ?? own.textContent)}`;
        expect(box.x, label).toBeGreaterThanOrEqual(-0.5);
        expect(box.x + box.width, label).toBeLessThanOrEqual(320.5);
      }
      await page.getByRole('button', { name: 'Next' }).tap();
    }
  });
});

test('a phone shows an instrument without scrolling, and the picture does not move when its words change', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 720 });
  for (const name of ['vectors', 'gradient-descent', 'transformer']) {
    await page.goto(`/lab/${name}`);
    const picture = page.getByRole('main').getByRole('img').first();
    const first = (await picture.boundingBox())!;
    expect(first.height).toBeGreaterThan(300);
    for (const topic of ['Try this', 'In AI', 'Parts', 'What it is']) {
      await page.getByRole('button', { name: topic }).tap();
      expect(await picture.boundingBox(), `${name}: ${topic}`).toEqual(first);
    }
    expect(await page.locator('.lab').evaluate(lab => lab.scrollHeight - lab.clientHeight)).toBeLessThanOrEqual(0);
  }
});

test('a tap on a part of the picture explains it, and a second tap closes it', async ({ page }) => {
  await page.goto('/lab/transformer');
  const said = page.getByTestId('lab-part');
  await page.waitForTimeout(6000);
  await page.locator('[data-part="head2"]').first().click({ force: true });
  await expect(said).toContainText('Right lines (violet).');
  await page.locator('rect[data-part="minus"]').first().click({ force: true });
  await expect(said).toContainText('A number below zero.');
  await page.getByRole('button', { name: 'Network' }).first().click();
  await expect(said).toContainText('small neural network');
  await page.getByRole('button', { name: 'Network' }).first().click();
  await expect(said).toContainText('Tap a name here');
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
  await expect.poll(async () => (await handle.boundingBox())!.x).toBeGreaterThan(box.x + 40);
  await page.getByRole('button', { name: 'Numbers' }).click();
  const more = page.getByRole('button', { name: 'x: more' });
  for (let press = 0; press < 30 && (await more.getAttribute('aria-disabled')) !== 'true'; press++) await more.press('Enter');
  await expect(page.getByTestId('lab-status')).toContainText('On one step to the right, the line rises by 3');
});

for (const [name, along] of [['vectors', 'xy'], ['matrices', 'xy'], ['slopes', 'x'], ['gradient-descent', 'x'], ['distributions', 'x'], ['softmax', 'y']] as const) {
  test(`${name}: the picture is below the finger in the next frame, and lets go on a step`, async ({ page }) => {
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
          const svg = document.querySelector('[data-testid="lab-scene"] svg[role="img"]')!;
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
  });
}

test('a swipe goes to the next instrument, and one tap goes back to the Lab', async ({ page }) => {
  await page.goto('/lab');
  await page.getByRole('link', { name: 'Vectors' }).click();
  const swipe = async (from: number, to: number) => {
    await page.mouse.move(from, 230);
    await page.mouse.down();
    await page.mouse.move(to, 235, { steps: 6 });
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
    test.beforeEach(({ allowed }) => void allowed.push(isRefused));
    test('an instrument starts by itself', async ({ page }) => {
      await page.goto('/lab/distributions');
      await expect(page.getByTestId('drop')).toHaveCount(100, { timeout: 15_000 });
      await page.goto('/lab/transformer');
      await expect(page.getByTestId('lab-words').getByText('Most likely next word: Tom')).toBeVisible({ timeout: 15_000 });
    });
    test('while an instrument shows that it can be moved, its words fit the picture', async ({ page }) => {
      test.setTimeout(60_000);
      // Both are read at the same moment, again and again, from before the page is there until it has shown itself. So a slow start changes nothing.
      await page.addInitScript(() => {
        const pairs = new Set<string>();
        Object.assign(window, { pairs });
        setInterval(() => {
          const chosen = document.querySelector('[data-testid="lab-scene"] [aria-pressed="true"]')?.textContent;
          const words = document.querySelector('[data-testid="lab-words"] p')?.textContent;
          if (chosen && words) pairs.add(`${chosen}: ${words}`);
        }, 50);
      });
      await page.goto('/lab/attention');
      const read = () => page.evaluate(() => [...(Reflect.get(window, 'pairs') as Set<string>)]);
      await expect.poll(read, { timeout: 30_000 }).toEqual(expect.arrayContaining(['they: “they” looks most at “Cats”', 'they: “they” looks most at “sofas”']));
      const seen = await read();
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

test('a very large phone on its side: the picture keeps its height', async ({ page }) => {
  await page.setViewportSize({ width: 932, height: 400 });
  await page.goto('/lab/transformer');
  expect((await page.getByRole('main').getByRole('img').first().boundingBox())!.height).toBeGreaterThan(300);
  // As on a phone, one explanation is shown at a time.
  const explanation = page.getByRole('region', { name: 'Explanation' });
  await expect(explanation.getByText('A tiny language model.')).toBeVisible();
  await expect(explanation.getByText('Which word does the model predict now?')).toBeHidden();
  await page.getByRole('button', { name: 'Try this' }).tap();
  await expect(explanation.getByText('Which word does the model predict now?')).toBeVisible();
});

test('in a low window on a laptop, the button for the lesson does not cover the name that has the focus', async ({ page }) => {
  // 125 % on a laptop.
  await page.setViewportSize({ width: 1093, height: 525 });
  for (const name of ['slopes', 'softmax', 'transformer']) {
    await page.goto(`/lab/${name}`);
    const names = page.getByRole('list', { name: 'Parts of the picture' }).getByRole('button');
    await names.first().waitFor();
    for (const own of await names.all()) {
      await own.focus();
      await expect.poll(() => isSeen(own), { message: `${name}: ${await own.textContent()}` }).toBe(true);
    }
  }
});

test('on the smallest phone, every word of Attention stays on the screen, also with two equal shares', async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 568 });
  await page.goto('/lab/attention');
  await page.getByRole('button', { name: 'because', exact: true }).tap();
  await expect(page.getByTestId('lab-words')).toContainText('from each');
  const picture = (await page.getByRole('main').getByRole('img').first().boundingBox())!;
  const last = (await page.getByRole('button', { name: 'lazy', exact: true }).boundingBox())!;
  expect(last.y + last.height).toBeLessThanOrEqual(picture.y + picture.height + 1);
});

test('with the numbers open, a screen reader does not hear every step of a drag', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.goto('/lab/vectors');
  await page.getByRole('button', { name: 'Numbers', exact: true }).tap();
  await page.evaluate(() => {
    const seen = ((window as unknown as { heard: string[] }).heard = []) as string[];
    const live = [...document.querySelectorAll('[aria-live], [role="status"]')];
    new MutationObserver(changes => {
      if (changes.some(({ target }) => live.some(region => region.contains(target)))) seen.push('');
    }).observe(document.body, { subtree: true, childList: true, characterData: true });
  });
  const handle = (await page.getByTestId('drag-handle').last().boundingBox())!;
  const [x, y] = [handle.x + handle.width / 2, handle.y + handle.height / 2];
  await page.mouse.move(x, y);
  await page.mouse.down();
  for (let k = 1; k <= 20; k++) await page.mouse.move(x - k * 4, y + k * 2);
  const heard = () => page.evaluate(() => (window as unknown as { heard: string[] }).heard.length);
  // The hint goes away with the first move.
  expect(await heard()).toBeLessThanOrEqual(1);
  await page.mouse.up();
  await expect(page.getByText(/right times right/).first()).toBeAttached();
  expect(await heard()).toBeLessThanOrEqual(2);
});

test('in forced colours the glass is gone, because it cannot follow them', async ({ page, browserName }) => {
  test.skip(browserName === 'firefox', 'Playwright cannot ask the installed Firefox for this.');
  await page.emulateMedia({ forcedColors: 'active' });
  await page.goto('/course');
  await expect(page.getByRole('heading', { level: 1 })).toBeVisible();
  await expect(page.locator('.world')).toBeHidden();
});
