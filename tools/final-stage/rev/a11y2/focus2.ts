/** The pages without the frame, the map, and pages that keep a link that was used. */
import { open, byId, at } from '../a11y/lib.ts';
import { playStep, answerRight, mainButton } from '../../../../tests/e2e/play.ts';
const { browser, page } = await open({ viewport: { width: 390, height: 844 }, hasTouch: true });
const who = () => page.evaluate(() => { const a = document.activeElement!; const r = a.getBoundingClientRect(); return `${a.tagName.toLowerCase()} "${a === document.body ? '' : (a.getAttribute('aria-label') ?? a.textContent ?? '').trim().replace(/\s+/g, ' ').slice(0, 50)}" top ${Math.round(r.top)} | h1 "${document.querySelector('h1')?.textContent?.slice(0, 40)}" scrollY ${Math.round(scrollY)} ${location.pathname} pad "${document.documentElement.style.scrollPaddingTop}"`; });
const go = async (name: string, act: () => Promise<unknown>) => { try { await act(); } catch (e) { console.log(name, 'FAILED', String(e).split('\n')[0]); return; } await page.waitForTimeout(500); console.log(`${name.padEnd(40)} → ${await who()}`); };
const enter = (sel: string, n = 0) => async () => { const l = page.locator(sel).nth(n); await l.focus({ timeout: 3000 }); await page.keyboard.press('Enter'); };
page.setDefaultTimeout(4000);
const show = async (path: string) => { await page.goto(path); await page.locator('h1').first().waitFor(); await page.waitForTimeout(700); const links = await page.locator('main a[href], main button').evaluateAll(l => l.slice(0, 40).map(a => `${a.getAttribute('href') ?? 'button'}:${(a.getAttribute('aria-label') ?? a.textContent ?? '').trim().slice(0, 25)}`)); console.log('\n', path, links.join(' · ').slice(0, 900)); };
await show('/course/map/fractions'); 
await go('map: first link', enter('main a[href^="/course/map/"]', 0));
await go('map: another', enter('main a[href^="/course/map/"]', 1));
await show('/course/numbers/the-line/steps-to-the-right');
await go('about: last course link', async () => { const n = await page.locator('main a[href^="/course/"]').count(); await enter('main a[href^="/course/"]', n - 1)(); });
await show('/course/numbers/the-line');
await go('about → lesson', async () => { await page.goto('/course/numbers/the-line/steps-to-the-right'); await page.waitForTimeout(500); await enter('main a[href^="/lesson/"]')(); });
await go('lesson: close', enter('a[aria-label^="Close"], header a.icon-button'));
await show('/placement'); await show('/practice'); await show('/formula'); await show('/review'); await show('/repeat');
// The end of a lesson.
const l = byId('steps-to-the-right'); await at(page, 'steps-to-the-right', l.steps.length); const last = l.steps.at(-1)!;
await answerRight(page, last); await page.waitForTimeout(500);
await go('last Continue', () => mainButton(page).press('Enter'));
console.log(await page.locator('a[href], button').evaluateAll(l => l.map(a => `${a.getAttribute('href') ?? 'button'}:${(a.getAttribute('aria-label') ?? a.textContent ?? '').trim().slice(0, 25)}`)));
await go('end → first link in main', enter('main a[href]'));
await browser.close();
