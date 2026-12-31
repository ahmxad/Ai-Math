import { open } from './lib.ts';
const { browser, page } = await open({ viewport: { width: Number(process.argv[2] ?? 1366), height: 768 } });
const who = () => page.evaluate(() => { const e = document.activeElement!; return `${e.tagName} "${(e.getAttribute('aria-label') ?? e.textContent ?? '').trim().slice(0, 50)}" scrollY=${Math.round(scrollY)} live=[${[...document.querySelectorAll('[role=status],[aria-live]')].map(x => x.textContent!.trim().slice(0, 40)).filter(Boolean).join('|')}]`; });
const go = async (from: string, link: RegExp, note = '') => {
  await page.goto(from); await page.locator('h1').first().waitFor({ state: 'attached' }); await page.waitForTimeout(700);
  const l = page.getByRole('link', { name: link }).last(); await l.focus(); await page.keyboard.press('Enter'); await page.waitForTimeout(700);
  console.log(`${from} → ${link}${note}\n   url ${page.url().replace('http://localhost:4195', '')} title «${await page.title()}»\n   focus ${await who()}`);
  await page.keyboard.press('Tab'); console.log(`   after Tab: ${await who()}`);
};
await go('/course', /Level 2/); await go('/course/numbers', /Multiplication/); await go('/', /^Practice/); await go('/book', /Vectors/);
await go('/book/vectors', /^Matrices$/, ' (anchor)'); await go('/settings', /Backup/); await go('/course/map', /Leads|sign|Fractions|Division|Decimals|Multiplication/); await go('/course', /^Goal/);
await page.goto('/course/goals'); await page.waitForTimeout(500); await page.goBack(); await page.waitForTimeout(500); console.log('back:', await who());
await browser.close();
