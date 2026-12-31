import { open, at } from './lib.ts';
for (const w of [320, 340, 344, 345, 360, 390]) { const { browser, page } = await open({ viewport: { width: w, height: 640 } }); await at(page, 'steps-to-the-left', 9); const b = await page.getByRole('button', { name: 'Previous step' }).boundingBox(); console.log(w, b!.width, b!.height); await browser.close(); }
