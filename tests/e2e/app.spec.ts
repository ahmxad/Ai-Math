import { expect, test } from './test.ts';

test('the home page fits a phone and its navigation can be tapped', async ({ page }) => {
  await page.goto('/');
  await expect(page.getByRole('heading', { level: 1 })).toHaveText('The maths behind AI, from zero');

  const tabs = page.getByRole('navigation', { name: 'Main' }).getByRole('link');
  await expect(tabs).toHaveCount(3);
  for (const tab of await tabs.all()) expect((await tab.boundingBox())?.height).toBeGreaterThanOrEqual(44);
  const overflow = await page.evaluate(
    () => document.documentElement.scrollWidth - document.documentElement.clientWidth,
  );
  expect(overflow).toBe(0);
});

test('text is drawn with the bundled font', async ({ page }) => {
  await page.goto('/');
  // The app reads saved progress before it draws, and `fonts.ready` is already true while there is no text.
  await expect(page.getByRole('heading', { level: 1 })).toBeVisible();
  const loaded = await page.evaluate(async () => {
    await document.fonts.ready;
    return [...document.fonts].filter(font => font.status === 'loaded').map(font => font.family);
  });
  expect(loaded.join()).toContain('Figtree Variable');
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
