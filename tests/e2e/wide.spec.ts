import { openStep } from './open-step.ts';
import { lessons } from './play.ts';
import { expect, test } from './test.ts';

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
  test.use({ viewport: { width: 1280, height: 800 } });

  test('shows the picture beside the question, and the answers without scrolling', async ({ page }) => {
    const lesson = lessons.find(({ id }) => id === 'lesson.arrow-and-list')!;
    const index = lesson.steps.findIndex(({ type }) => type === 'mcq');
    await page.goto('/');
    await openStep(page, lesson, index);
    const picture = (await page.getByRole('main').getByRole('img').first().boundingBox())!;
    const heading = (await page.getByRole('heading', { level: 1 }).boundingBox())!;
    expect(picture.x + picture.width).toBeLessThanOrEqual(heading.x);
    const foot = (await page.getByTestId('main-button').boundingBox())!;
    for (const answer of await page.getByRole('radio').all()) {
      await expect(answer).toBeInViewport();
      expect((await answer.boundingBox())!.y).toBeLessThan(foot.y);
    }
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
  await expect(page.getByRole('main')).toContainText('One of many');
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
