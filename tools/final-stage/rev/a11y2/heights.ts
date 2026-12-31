/** The room below every question while it stays (after a wrong answer). Each prompt is put into the h1 of one open step, so this takes seconds. */
import { open, at, lessons } from '../a11y/lib.ts';
import { renderToString } from 'katex';
const { browser, page } = await open({ viewport: { width: 683, height: 328 }, hasTouch: true }); await page.context().addInitScript('window.__name = f => f');
const all = lessons.flatMap(l => l.steps.flatMap((x, i) => (x.type !== 'story' && !(x.type === 'slider-lab' && !x.goal) ? [{ s: `${l.id.slice(7)}:${i + 1}`, html: x.prompt.replace(/\$([^$]*)\$/g, (_, t) => renderToString(t, { throwOnError: false })) }] : [])));
for (const [name, w, h] of [['1366x657 at 200 %', 683, 328], ['1280x720 at 200 %', 640, 360], ['1536x730 at 200 %', 768, 365], ['1920x969 at 300 %', 640, 323], ['phone on its side', 667, 375], ['small phone', 320, 568], ['phone', 390, 844], ['phone 412x780 at 150 %', 275, 520], ['phone 412x780 at 200 %', 206, 390]] as const) {
  await page.setViewportSize({ width: w, height: h }); await at(page, 'spreads-add', 10); await page.waitForTimeout(250);
  const got = await page.evaluate(all => { const q = document.querySelector('h1')! as HTMLElement; const free = document.querySelector('.player-foot')!.getBoundingClientRect().height + document.querySelector('header')!.getBoundingClientRect().height; return all.map(({ s, html }) => { q.innerHTML = html; return { s, room: Math.round(innerHeight - free - q.offsetHeight) }; }); }, all);
  got.sort((a, b) => a.room - b.room); const n = (m: number) => got.filter(r => r.room < m).length;
  console.log(`${name} (${w}x${h}): nothing left ${n(1)}, below 65 px ${n(65)}, below 100 px ${n(100)} of ${got.length}; median ${got[got.length >> 1]!.room}; worst ${got.slice(0, 3).map(x => `${x.s} ${x.room}`).join(', ')}`);
}
await browser.close();
