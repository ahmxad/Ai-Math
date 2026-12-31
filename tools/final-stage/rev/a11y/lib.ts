import { chromium, type BrowserContextOptions, type Page } from '@playwright/test';
import { lessons } from '../../../../tests/e2e/play.ts';
export { lessons };
export const URL = 'http://localhost:4195';
export const OUT = 'tools/final-stage/rev/a11y';
export const byId = (slug: string) => lessons.find(l => l.id === `lesson.${slug}`)!;
export async function open(options: BrowserContextOptions = {}) {
  const browser = await chromium.launch({ args: ['--disable-gpu'] });
  const context = await browser.newContext({ baseURL: URL, reducedMotion: 'reduce', serviceWorkers: 'block', ...options });
  const page = await context.newPage();
  const errors: string[] = [];
  page.on('console', m => ['error', 'warning'].includes(m.type()) && errors.push(m.text()));
  page.on('pageerror', e => errors.push(String(e)));
  await page.goto('/progress');
  await page.locator('h1').first().waitFor();
  return { browser, context, page, errors };
}
export const at = async (page: Page, slug: string, step: number) => {
  const { openStep } = await import('../../../../tests/e2e/open-step.ts');
  await openStep(page, byId(slug), step - 1);
};
