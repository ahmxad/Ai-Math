/** Does the sentence below a movable picture, or in the Lab, change its height while somebody uses the control? Then the button moves away under the finger. */
import { open, at } from '../a11y/lib.ts';
const { browser, page, context } = await open({ viewport: { width: 390, height: 844 }, hasTouch: true }); await context.addInitScript('window.__name = f => f'); page.setDefaultTimeout(4000);
for (const [s, n] of [['weight-and-bias', 2], ['weight-and-bias', 3], ['prediction', 8]] as const) { const res: string[] = [];
  for (const w of [320, 360, 375, 390, 412, 430, 768, 1366]) { await page.setViewportSize({ width: w, height: 844 }); await at(page, s, n); await page.waitForTimeout(150); const ys = new Set<number>(); const said = new Set<string>(); const count = await page.getByRole('button', { name: /: (more|less)$/ }).count();
    for (let b = 0; b < count; b++) { const btn = page.getByRole('button', { name: /: (more|less)$/ }).nth(b); for (let i = 0; i < 5; i++) { await btn.evaluate(e => (e as HTMLElement).click()); await page.waitForTimeout(15); ys.add(await btn.evaluate(e => Math.round(e.getBoundingClientRect().top + scrollY))); said.add(await page.locator('.picture-movable [role=status]').evaluate(e => e.textContent!)); } }
    res.push(`${w}: ${[...ys].join('/')} (${said.size} sentences)`); }
  console.log(`${s}:${n}\n   ${res.join('\n   ')}`); }
await browser.close();
