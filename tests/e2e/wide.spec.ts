import { openStep } from './open-step.ts';
import { answerWrong, lessons } from './play.ts';
import { expect, isSeen, test } from './test.ts';

const PAGES = ['', 'course', 'course/list', 'course/vectors', 'course/vectors/arrows', 'course/vectors/arrows/one-of-many', 'course/goals', 'course/map/chain-rule', 'practice', 'practice/topic/arrows', 'lab', 'lab/vectors', 'symbols', 'book', 'papers', 'bookmarks', 'progress', 'settings', 'settings/backup', 'search'];

for (const [width, height] of [[768, 1024], [1024, 768], [1440, 900]] as const) {
  test.describe(`at ${width} by ${height}`, () => {
    test.use({ viewport: { width, height } });

    test('no page is wider than the screen, and the tabs stand on the left', async ({ page }) => {
      test.setTimeout(300_000); // Twenty pages. WebKit needs some seconds for each without a graphics chip.
      for (const path of PAGES) {
        await page.goto(`/${path}`);
        await page.locator('h1').first().waitFor();
        await expect.poll(() => page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth), { message: path }).toBe(0);
        const tabs = page.getByRole('navigation', { name: 'Main' });
        if (await tabs.count()) {
          const [bar, main] = [(await tabs.boundingBox())!, (await page.getByRole('main').boundingBox())!];
          expect(bar.x, path).toBe(0);
          // The keyboard reaches them first too.
          expect(await tabs.evaluate(nav => Boolean(nav.compareDocumentPosition(document.querySelector('main')!) & Node.DOCUMENT_POSITION_FOLLOWING)), path).toBe(true);
          expect(main.x, path).toBeGreaterThanOrEqual(bar.width);
        }
      }
    });
  });
}

test.describe('a lesson on a laptop', () => {
  test.use({ viewport: { width: 1366, height: 768 } });
  const all = lessons.flatMap(lesson => lesson.steps.map((step, index) => ({ lesson, step, index })));

  test('shows every kind of picture that moves with all its controls, without scrolling', async ({ page }) => {
    test.setTimeout(120_000);
    const moving = all.filter(({ step }) => step.type === 'slider-lab' || step.visual?.interactive);
    const kinds = new Map(moving.map(place => [`${place.step.visual?.kind} ${place.step.type}`, place]));
    await page.goto('/');
    for (const [kind, { lesson, step, index }] of kinds) {
      await openStep(page, lesson, index);
      const foot = (await page.getByRole('contentinfo').boundingBox())!;
      const controls = page.getByRole('main').getByRole('button', { name: /: (less|more)$/ });
      for (const control of await controls.all()) {
        const box = (await control.boundingBox())!;
        expect(box.y + box.height, `${kind}: ${lesson.id} ${step.id}`).toBeLessThan(foot.y);
      }
      expect(await controls.count(), `${lesson.id} ${step.id}`).toBeGreaterThan(0);
    }
  });

  test('makes written signs larger once, and then they keep their size', async ({ page }) => {
    const places = [['longer-and-shorter', 6], ['machine', 0], ['pieces-of-text', 1], ['power-rule', 3]] as const;
    // Here they once jumped between two sizes without an end.
    await page.emulateMedia({ reducedMotion: 'reduce' });
    await page.goto('/');
    for (const [slug, index] of places) {
      await openStep(page, lessons.find(found => found.id === `lesson.${slug}`)!, index);
      const sizes = () =>
        page.getByRole('main').getByRole('img').first().evaluate(async picture => {
          const seen = new Set<number>();
          for (let frame = 0; frame < 20; frame++) {
            await new Promise(requestAnimationFrame);
            seen.add(Math.round(picture.getBoundingClientRect().height));
          }
          return seen.size;
        });
      await expect.poll(sizes, { message: `${slug} ${index + 1}` }).toBe(1);
    }
  });

  test('fits a written picture to its panel again when only the height of the window changes', async ({ page }) => {
    await page.setViewportSize({ width: 1366, height: 900 });
    await page.goto('/');
    await openStep(page, lessons.find(found => found.id === 'lesson.turn-the-table')!, 5);
    const end = async () => {
      const box = (await page.getByRole('main').getByRole('img').first().boundingBox())!;
      return box.y + box.height;
    };
    await end();
    await page.setViewportSize({ width: 1366, height: 480 });
    await expect.poll(async () => (await end()) - (await page.getByRole('contentinfo').boundingBox())!.y).toBeLessThan(0);
  });

  test('in a very low window, the question scrolls away and leaves room for the answer', async ({ page }) => {
    await page.setViewportSize({ width: 1024, height: 330 });
    await page.goto('/');
    await openStep(page, lessons.find(found => found.id === 'lesson.all-slopes-zero')!, 9);
    for (const key of await page.getByRole('group', { name: 'Number keys' }).getByRole('button').all()) {
      await key.focus();
      await expect.poll(() => isSeen(key), { message: (await key.textContent())! }).toBe(true);
    }
  });

  test('never hides the focus behind the question that stays at the top', async ({ page }) => {
    // A laptop at 150 %, and questions with many answers or keys.
    await page.setViewportSize({ width: 1024, height: 487 });
    await page.goto('/');
    for (const [slug, id] of [['changes-nothing', 8], ['typical-distance', 7], ['slope-at-a-place', 4], ['longer-and-shorter', 5]] as const) {
      const lesson = lessons.find(found => found.id === `lesson.${slug}`)!;
      await openStep(page, lesson, id);
      for (const key of [...Array<string>(12).fill('Tab'), ...Array<string>(12).fill('Shift+Tab')]) {
        await page.keyboard.press(key);
        const isHidden = () =>
          page.evaluate(() => {
            const own = document.activeElement!;
            if (own === document.body || own.closest('header, footer, h1')) return false;
            // The label is what is seen of a small field inside it.
            const { top, bottom } = (own.closest('label') ?? own).getBoundingClientRect();
            return (top + bottom) / 2 < document.querySelector('h1')!.getBoundingClientRect().bottom;
          });
        await expect.poll(isHidden, { message: `${lesson.id} ${id + 1}, ${key}` }).toBe(false);
      }
    }
  });

  test('keeps the question above the answers and the feedback, and the pictures beside them', async ({ page }) => {
    // After an answer, its question has a second picture, which explains the answer.
    const { lesson, step, index } = all.find(({ lesson, step }) => lesson.id === 'lesson.matching-score' && step.type === 'fill-number')!;
    await page.goto('/');
    await openStep(page, lesson, index);
    const heading = page.getByRole('heading', { level: 1 });
    const pictures = page.getByRole('main').getByRole('img');
    const areBeside = async () => {
      const { x } = (await heading.boundingBox())!;
      for (const picture of await pictures.all()) {
        const box = (await picture.boundingBox())!;
        expect(box.x + box.width).toBeLessThanOrEqual(x);
        await expect(picture).toBeInViewport({ ratio: 1 });
      }
    };
    await expect(pictures).toHaveCount(1);
    await areBeside();
    await answerWrong(page, step);
    await expect(pictures).toHaveCount(2);
    for (const words of ['Not correct', 'Hint:']) await expect(page.getByText(words)).toBeInViewport();
    await expect(heading).toBeInViewport({ ratio: 1 });
    await areBeside();
  });
});

test('a lesson and a symbol stay under Bookmarks', async ({ page }) => {
  await page.goto('/course/vectors/arrows/one-of-many');
  await page.getByRole('button', { name: /^Bookmark/ }).tap();
  await page.getByRole('link', { name: 'Library' }).tap();
  await page.getByRole('button', { name: 'plus sign' }).tap();
  await page.getByRole('dialog').getByRole('button', { name: /^Bookmark/ }).tap();
  await page.getByRole('dialog').getByRole('button', { name: 'Close' }).tap();
  await page.getByRole('link', { name: 'Bookmarks' }).tap();
  await expect(page.getByRole('main')).toContainText('Entries and subscripts');
  await expect(page.getByRole('main')).toContainText('plus sign');
  // They are saved a moment later.
  await expect(async () => {
    await page.reload();
    await expect(page.getByRole('main')).toContainText('plus sign', { timeout: 1500 });
  }).toPass();
  // Without its bookmark the tile is gone, so the focus goes to the heading.
  await page.getByRole('button', { name: 'plus sign' }).tap();
  await page.getByRole('dialog').getByRole('button', { name: /^Bookmark/ }).tap();
  await page.getByRole('dialog').getByRole('button', { name: 'Close' }).tap();
  await expect(page.getByRole('heading', { name: 'Bookmarks', level: 1 })).toBeFocused();
});

test('on an iPhone on its side, nothing lies below the notch, and all five tabs are in sight', async ({ page, browserName }) => {
  test.skip(browserName !== 'chromium', 'Only Chrome can be told where a notch is.');
  await page.setViewportSize({ width: 852, height: 340 });
  const insets = { top: 0, bottom: 21, left: 59, right: 59 };
  await (await page.context().newCDPSession(page)).send('Emulation.setSafeAreaInsetsOverride', { insets });
  for (const path of ['', 'course', 'lab/slopes', 'formula', 'lesson/steps-to-the-right']) {
    await page.goto(`/${path}`);
    await page.getByRole('heading', { level: 1 }).first().waitFor();
    for (const control of await page.getByRole('link').or(page.getByRole('button')).filter({ visible: true }).all()) {
      const box = (await control.boundingBox())!;
      const name = `${path}: ${(await control.getAttribute('aria-label')) ?? (await control.textContent())}`;
      expect(box.x, name).toBeGreaterThanOrEqual(59);
      expect(box.x + box.width, name).toBeLessThanOrEqual(852 - 59);
    }
    for (const tab of await page.getByRole('navigation', { name: 'Main' }).getByRole('link').all()) await expect(tab).toBeInViewport({ ratio: 1 });
  }
});
