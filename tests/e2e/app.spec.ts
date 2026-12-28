import { lessons, openLesson, playStep } from './play.ts';
import { expect, test } from './test.ts';
import manifest from '../../src/content/manifest.json' with { type: 'json' };

const LEVELS = manifest.unitIds.map(id => id.replace('unit.', ''));

test('the home page fits a phone and its navigation can be tapped', async ({ page }) => {
  await page.goto('/');
  await expect(page.getByRole('heading', { level: 1 })).toHaveText('You will learn to read this formula.');

  const tabs = page.getByRole('navigation', { name: 'Main' }).getByRole('link');
  await expect(tabs).toHaveCount(5);
  for (const tab of await tabs.all()) expect((await tab.boundingBox())?.height).toBeGreaterThanOrEqual(44);
  const overflow = await page.evaluate(
    () => document.documentElement.scrollWidth - document.documentElement.clientWidth,
  );
  expect(overflow).toBe(0);
});

test('on the first day, the formula and one button fill the screen without scrolling, and the button offers both ways to begin', async ({ page }) => {
  for (const [width, height] of [[320, 568], [360, 640], [390, 664], [412, 732]] as const) {
    await page.setViewportSize({ width, height });
    await page.goto('/');
    const bar = await page.getByRole('navigation', { name: 'Main' }).boundingBox();
    const start = page.getByRole('button', { name: 'Start' });
    const button = await start.boundingBox();
    expect(button!.y + button!.height, `at ${width}`).toBeLessThanOrEqual(bar!.y);
    expect(await page.evaluate(() => document.documentElement.scrollHeight - innerHeight), `at ${width}`).toBe(0);
    // The formula is the page: it takes all the room above the creature.
    const formula = await page.getByRole('link', { name: /attention formula/ }).getByRole('img').boundingBox();
    expect(formula!.height, `at ${width}`).toBeGreaterThan(height * 0.35);
    await start.tap();
    for (const name of ['Start from beginning', 'Take placement test']) {
      const link = await page.getByRole('link', { name }).boundingBox();
      expect(link!.y + link!.height, `${name} at ${width}`).toBeLessThanOrEqual(height);
    }
  }
});

test('there is a summary for every level, and its symbols can be opened', async ({ page }) => {
  await page.goto('/book');
  const links = page.getByRole('main').getByRole('link', { name: /summaries/ });
  await expect(links).toHaveCount(LEVELS.length);
  expect(await links.evaluateAll(all => all.map(link => link.getAttribute('href')!))).toEqual(LEVELS.map(level => `/book/${level}`));
  await page.goto(`/book/${LEVELS[0]}`);
  await page.getByRole('button', { name: 'plus sign' }).first().tap();
  await expect(page.getByRole('dialog', { name: 'plus sign' })).toBeVisible();
});

for (const level of LEVELS)
  test(`the summary of ${level} fits a phone`, async ({ page }) => {
    await page.setViewportSize({ width: 320, height: 568 });
    await page.goto(`/book/${level}`);
    // The longest page has hundreds of formulas, which takes seconds on a busy computer.
    await expect(page.getByRole('heading', { level: 2 }).first()).toBeVisible({ timeout: 20_000 });
    expect(await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth)).toBe(0);
  });

test('text is drawn with the bundled font', async ({ page }) => {
  await page.goto('/');
  // The app reads saved progress before it draws, and `fonts.ready` is already true while there is no text.
  await expect(page.getByRole('heading', { level: 1 })).toBeVisible();
  const loaded = await page.evaluate(async () => {
    await document.fonts.ready;
    return [...document.fonts].filter(font => font.status === 'loaded').map(font => font.family);
  });
  expect(loaded.join()).toContain('Geologica');
});

test('Dexie stores and reads data in this browser', async ({ page }) => {
  await page.goto('/');
  await page.addScriptTag({ path: 'node_modules/dexie/dist/dexie.js' });
  const name = await page.evaluate(async () => {
    // The UMD build defines a global, so the test needs no hook inside the app.
    const { Dexie } = window as unknown as { Dexie: typeof import('dexie').Dexie };
    const db = new Dexie('smoke');
    db.version(1).stores({ items: 'id' });
    await db.table('items').put({ id: 1, name: 'saved' });
    db.close();
    await db.open();
    const item = (await db.table('items').get(1)) as { name: string };
    return item.name;
  });
  expect(name).toBe('saved');
});

test('progress saved by version 0 is kept and brought up to date', async ({ page }) => {
  await page.goto('/');
  await page.locator('h1').waitFor();
  const instant = '2026-12-23T08:00:00.000Z';
  const node = { mastery: 'learning', attemptCount: 1, bestScore: 1, completedAt: instant, lastPractisedAt: instant };
  const progress = {
    schemaVersion: 0, createdAt: instant, updatedAt: instant, xp: 0, level: 1, coins: 0,
    streak: { currentDays: 0, longestDays: 0, lastActiveDate: null, freezesOwned: 0, frozenDates: [] },
    boosters: [], badges: {}, claimedChests: {}, attempts: [], reviews: [], migrations: [],
    nodes: {
      [lessons[0]!.nodeId]: { status: 'completed', ...node },
      // Three lessons of level 4 replaced this one.
      'node.slope-of-a-curve': { status: 'completed', ...node },
    },
  };
  /** Writes when given a record, and returns what is saved. */
  const saved = (record?: unknown) =>
    page.evaluate(
      record =>
        new Promise<{ schemaVersion: number; progress: { nodes: object } }>((done, fail) => {
          const open = indexedDB.open('ai-math-quest');
          open.onerror = () => fail(open.error);
          open.onsuccess = () => {
            const store = open.result.transaction('progress', 'readwrite').objectStore('progress');
            if (record) store.put(record);
            const read = store.get('learner');
            read.onsuccess = () => (open.result.close(), done(read.result));
          };
        }),
      record,
    );
  await saved({ id: 'learner', schemaVersion: 0, progress });
  await page.goto('/course/list');
  await expect(page.getByText(`4 of ${lessons.length} lessons finished`)).toBeVisible();

  // The next answer writes the new version, with the old progress still in it.
  const second = lessons[1]!;
  await openLesson(page, second);
  for (const step of second.steps) {
    await playStep(page, step, false);
    if (step.type !== 'story') break;
  }
  await expect.poll(async () => (await saved()).schemaVersion).toBe(6);
  const nodes = ['node.slope-between', 'node.slope-at-a-place', 'node.derivative', lessons[0]!.nodeId, second.nodeId];
  expect(Object.keys((await saved()).progress.nodes).sort()).toEqual(nodes.sort());
});
