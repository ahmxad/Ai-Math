import { expect, test } from './test.ts';

test('the manifest and its icons are available', async ({ page, request }) => {
  await page.goto('/');
  const href = await page.locator('link[rel=manifest]').getAttribute('href');
  const manifest = await (await request.get(href ?? '')).json();
  expect(manifest).toMatchObject({ name: 'AI Math Quest', display: 'standalone', start_url: './', scope: './' });
  for (const { src } of manifest.icons) expect((await request.get(src)).ok(), src).toBe(true);
});

test('an installed app opens and works without a network', async ({ page, context }) => {
  await page.goto('/');
  await page.evaluate(() => navigator.serviceWorker.ready);
  await context.setOffline(true);

  // A fresh page and an address that is not a file: only the service worker can answer.
  const offline = await context.newPage();
  await offline.goto('/some/page');
  await expect(offline.getByRole('heading', { level: 1 })).toHaveText('This page does not exist');
  await offline.getByRole('link', { name: 'Go to the lessons' }).tap();
  await expect(offline.getByRole('heading', { level: 1 })).toHaveText('The maths behind AI, from zero');
  const fonts = await offline.evaluate(async () => {
    await document.fonts.ready;
    return [...document.fonts].filter(font => font.status === 'loaded').length;
  });
  expect(fonts).toBeGreaterThan(0);
});
