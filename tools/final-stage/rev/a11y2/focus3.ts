/** More changes of page, with the time until the focus arrives and what Tab does next. */
import { open } from '../a11y/lib.ts';
const { browser, page } = await open({ viewport: { width: Number(process.argv[2] ?? 390), height: 844 } });
page.setDefaultTimeout(4000);
const who = () => page.evaluate(() => { const a = document.activeElement!; const r = a.getBoundingClientRect(); return `${a.tagName.toLowerCase()} "${a === document.body ? '' : (a.getAttribute('aria-label') ?? a.textContent ?? '').trim().replace(/\s+/g, ' ').slice(0, 45)}" top ${Math.round(r.top)} | h1 "${document.querySelector('h1')?.textContent?.slice(0, 40)}" «${document.title}» scrollY ${Math.round(scrollY)} ${location.pathname}`; });
const go = async (name: string, act: () => Promise<unknown>) => { try { await act(); } catch (e) { console.log(name, 'FAILED', String(e).split('\n')[0]); return; } await page.waitForTimeout(600); console.log(`${name.padEnd(36)} → ${await who()}`); };
const enter = (sel: string, n = 0) => async () => { const l = page.locator(sel).nth(n); await l.focus({ timeout: 3000 }); await page.keyboard.press('Enter'); };
const start = async (p: string) => { await page.goto(p); await page.locator('h1').first().waitFor(); await page.waitForTimeout(2300); };
await start('/lab');
for (let i = 0; i < 3; i++) { await go(`Lab instrument ${i + 1}`, enter('main a[href^="/lab/"]', i)); await go('   Tab', () => page.keyboard.press('Tab')); await go('   Back', () => page.goBack()); }
await go('instrument', enter('main a[href^="/lab/"]', 0));
console.log('  in it:', await page.locator('a[href], button').evaluateAll(l => l.map(a => `${a.getAttribute('href') ?? 'b'}:${(a.getAttribute('aria-label') ?? a.textContent ?? '').trim().slice(0, 18)}`).join(' · ')));
await go('   next instrument', enter('a[href^="/lab/"]', 0));
await go('   close', enter('a[aria-label*="lose"], a[aria-label=Back], header a'));
await start('/course/map/steps-to-the-right');
console.log('  map:', await page.locator('main a[href], main button').evaluateAll(l => l.map(a => `${a.getAttribute('href') ?? 'b'}:${(a.getAttribute('aria-label') ?? a.textContent ?? '').trim().slice(0, 28)}`).join(' · ')));
for (let i = 0; i < 4; i++) await go(`map link ${i}`, enter('main a[href^="/course/map/"]', i % 2));
await start('/course/numbers'); console.log('  level:', await page.locator('main a[href]').evaluateAll(l => l.map(a => a.getAttribute('href')).join(' · ')));
await start('/practice'); await go('topic', enter('main a[href^="/practice/topic/"]', 0));
await go('close', enter('header a'));
await go('placement', enter('main a[href="/placement"]')); await go('start test', enter('main button')); 
await go('close', enter('header a'));
await start('/nothing-here'); console.log('404', await who()); await start('/course'); await page.evaluate(() => { history.pushState(null, '', '/nowhere'); dispatchEvent(new PopStateEvent('popstate')); }); await page.waitForTimeout(500); console.log('404 inside', await who());
await browser.close();
