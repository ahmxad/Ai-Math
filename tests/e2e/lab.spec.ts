import { expect, test } from './test.ts';

test('an instrument can be moved at once on a small phone, with a finger and with the keyboard', async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 568 });
  await page.goto('/');
  await page.getByRole('link', { name: 'Lab' }).tap();
  await expect(page.getByRole('heading', { level: 1 })).toHaveText('Vectors');
  await expect(page.getByText('The score is 8')).toBeVisible();
  const bar = await page.getByRole('navigation', { name: 'Main' }).boundingBox();
  const right = page.getByRole('main').getByRole('button').nth(1);
  const button = await right.boundingBox();
  expect(button!.y + button!.height).toBeLessThanOrEqual(bar!.y);
  await right.tap();
  await expect(page.getByText('The score is 10')).toBeVisible();
  await right.press('Enter');
  await expect(page.getByText('The score is 12')).toBeVisible();
});

test('the downloads say that the whole course is stored, and that stays true without a network', async ({ page, context }) => {
  await page.goto('/settings/downloads');
  await expect(page.getByText('The whole course works offline.')).toBeVisible({ timeout: 30_000 });
  await context.setOffline(true);
  await page.reload();
  await expect(page.getByText('The whole course works offline.')).toBeVisible();
});
