import { open, at } from './lib.ts';
const { browser, page } = await open({ viewport: { width: 1366, height: 768 }, colorScheme: 'light' }); await page.evaluate(() => localStorage.setItem('ai-math-quest-theme', 'light'));
await at(page, 'sharing', 10); await page.waitForTimeout(400); await page.screenshot({ path: 'tools/final-stage/rev/a11y/look-a.png' });
await at(page, 'steps-to-the-right', 7); await page.getByRole('radio').nth(1).focus(); await page.keyboard.press('Space'); await page.keyboard.press('Tab'); await page.getByTestId('main-button').press('Enter'); await page.waitForTimeout(500); await page.screenshot({ path: 'tools/final-stage/rev/a11y/look-b.png' });
await browser.close();
