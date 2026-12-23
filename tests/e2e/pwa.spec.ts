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
  await offline.goto('/some/lesson');
  await expect(offline.getByRole('heading', { name: 'AI Math Quest' })).toBeVisible();
  await offline.getByRole('button', { name: 'Try the next x' }).tap();
  await expect(offline.getByRole('status')).toHaveText('1 + 2 = 3');
  const fonts = await offline.evaluate(async () => {
    await document.fonts.ready;
    return [...document.fonts].filter(font => font.status === 'loaded').length;
  });
  expect(fonts).toBeGreaterThan(0);
});
