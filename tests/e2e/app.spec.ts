import { expect, test } from './test.ts';

test('the smoke screen works on a phone', async ({ page }) => {
  await page.goto('/');
  await expect(page.getByRole('heading', { name: 'AI Math Quest' })).toBeVisible();

  const status = page.getByRole('status');
  const button = page.getByRole('button', { name: 'Try the next x' });
  await expect(status).toHaveText('0 + 2 = 2');
  await button.tap();
  await button.tap();
  await button.focus();
  await page.keyboard.press('Enter');
  await expect(status).toHaveText('3 + 2 = 5, so x is 3');

  const box = await button.boundingBox();
  expect(box?.height).toBeGreaterThanOrEqual(44);
  const overflow = await page.evaluate(
    () => document.documentElement.scrollWidth - document.documentElement.clientWidth,
  );
  expect(overflow).toBe(0);
});

test('the formula is drawn with the bundled KaTeX font', async ({ page }) => {
  await page.goto('/');
  await expect(page.locator('.katex-html')).toBeVisible();
  const loaded = await page.evaluate(async () => {
    await document.fonts.ready;
    return [...document.fonts].filter(font => font.status === 'loaded').map(font => font.family);
  });
  expect(loaded.map(family => family.replaceAll('"', ''))).toEqual(
    expect.arrayContaining(['KaTeX_Main', 'KaTeX_Math']),
  );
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
