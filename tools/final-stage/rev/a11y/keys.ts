/** Plays lessons with the keyboard alone and writes down the focus, what is announced, and controls that are covered or without a frame. */
import type { Page } from '@playwright/test';
import type { Lesson, LessonStep } from '../../../../src/contracts/curriculum.ts';
import { evaluate } from '../../../../src/services/math.ts';
import { open, byId } from './lib.ts';
const [slugs, size = '390x844', mode = 'mistakes'] = process.argv.slice(2);
const [w, h] = size.split('x').map(Number);
const { browser, page, errors } = await open({ viewport: { width: w!, height: h! } });
await page.addInitScript(() => {
  (window as any).heard = [];
  const say = (m: MutationRecord[]) => { const s = new Set<Element>(); for (const r of m) { const n = r.target instanceof Element ? r.target : r.target.parentElement; const l = n?.closest('[role=status],[aria-live]'); if (l && l.isConnected) s.add(l); } for (const l of s) (window as any).heard.push(l.textContent!.replace(/\s+/g, ' ').trim().slice(0, 140)); };
  new MutationObserver(say).observe(document, { subtree: true, childList: true, characterData: true });
});
const heard = () => page.evaluate(() => { const x = (window as any).heard; (window as any).heard = []; return x as string[]; });
const who = () => page.evaluate(() => { const e = document.activeElement as HTMLElement; const n = e.getAttribute('aria-label') ?? (e instanceof HTMLInputElement ? [...(e.labels ?? [])].map(l => l.textContent).join() : e.textContent) ?? ''; return `${e.tagName}${(e as HTMLInputElement).type ? `[${(e as HTMLInputElement).type}]` : ''} "${n.replace(/\s+/g, ' ').trim().slice(0, 60)}"`; });
const issues = new Map<string, number>();
const look = async (where: string) => {
  const p = await page.evaluate(() => {
    const e = document.activeElement as HTMLElement; if (e === document.body) return ['focus on body'];
    const box = e instanceof HTMLInputElement && e.type === 'radio' ? e.closest('label')! : e; const r = box.getBoundingClientRect(); const out: string[] = [];
    const s = getComputedStyle(box); if (e.tabIndex >= 0 && (s.outlineStyle === 'none' || parseFloat(s.outlineWidth) < 1)) out.push('no focus frame');
    let seen = 0, all = 0;
    for (const fx of [0.1, 0.5, 0.9]) for (const fy of [0.1, 0.5, 0.9]) { all++; const x = r.left + r.width * fx, y = r.top + r.height * fy; const t = document.elementFromPoint(x, y); if (t && (box.contains(t) || t.contains(box))) seen++; }
    if (seen === 0) out.push(`fully covered or off screen (top ${Math.round(r.top)} bottom ${Math.round(r.bottom)} of ${innerHeight})`); else if (seen < 5) out.push(`partly covered ${seen}/${all}`);
    return out;
  });
  for (const x of p) { const k = `${where}: ${x} @ ${await who()}`; issues.set(k, (issues.get(k) ?? 0) + 1); }
};
const tabTo = async (where: string, test: string, back = false) => {
  for (let i = 0; i < 80; i++) { if (await page.evaluate(t => document.activeElement!.matches(t), test)) return true; await page.keyboard.press(back ? 'Shift+Tab' : 'Tab'); await look(where); }
  console.log(`   !! never reached ${test}`); return false;
};
const main = '[data-testid=main-button]';
const check = async (where: string) => { await tabTo(where, main); await heard(); await page.keyboard.press('Enter'); await page.waitForTimeout(250); const s = await heard(); console.log(`   said: ${s.map(x => `«${x}»`).join(' ') || 'NOTHING'}\n   focus: ${await who()}`); await look(where); };
const again = async (where: string) => { await page.waitForTimeout(430); if ((await page.locator(main).textContent()) === 'Try again') { await page.keyboard.press('Enter'); await page.waitForTimeout(60); console.log(`   Try again → ${await who()}`); } };
const radio = async (where: string, id: string) => { await tabTo(where, 'input[type=radio]') || await tabTo(where, 'input[type=radio]', true); for (let i = 0; i < 12; i++) { const v = await page.evaluate(() => { const e = document.activeElement as HTMLInputElement; return e.checked ? e.value : null; }); if (v === id) return; await page.keyboard.press(v === null ? 'Space' : 'ArrowDown'); await look(where); } };
const play = async (step: LessonStep, where: string) => {
  const wrong = mode === 'mistakes';
  switch (step.type) {
    case 'story': break;
    case 'mcq': case 'spot-error': {
      const all = (step.type === 'mcq' ? step.choices.map(c => ({ id: c.id, ok: c.correct })) : step.lines.map(c => ({ id: c.id, ok: c.isError })));
      const bad = all.find(c => !c.ok)!;
      if (wrong) for (let i = 0; i < 2; i++) { await radio(where, bad.id); await check(where); await again(where); }
      await radio(where, all.find(c => c.ok)!.id); await check(where); break;
    }
    case 'fill-number': {
      const type = async (v: number) => { await tabTo(where, 'input[type=text]'); await page.keyboard.press('Control+A'); await page.keyboard.type(step.notation === 'decimal' ? String(v) : (() => { const n = Object.values({}); for (let d = 1; d < 200; d++) if (Math.abs(v * d - Math.round(v * d)) < 1e-9) return d === 1 ? String(Math.round(v)) : `${Math.round(v * d)}/${d}`; return String(v) + n.length; })()); await page.keyboard.press('Enter'); await page.waitForTimeout(250); };
      if (wrong) for (let i = 0; i < 2; i++) { await heard(); await type(step.mistakes[0] ? evaluate(step.mistakes[0].value) : 987); console.log(`   said: ${(await heard()).map(x => `«${x}»`).join(' ') || 'NOTHING'}\n   focus: ${await who()}`); await look(where); await again(where); }
      await heard(); await type(evaluate(step.answer)); console.log(`   said: ${(await heard()).map(x => `«${x}»`).join(' ') || 'NOTHING'}\n   focus: ${await who()}`); await look(where); break;
    }
    case 'tap-build': {
      const put = async (ids: readonly string[]) => { for (const id of ids) { await tabTo(where, `[aria-label=Parts] button[value="${id}"]`) || await tabTo(where, `[aria-label=Parts] button[value="${id}"]`, true); await heard(); await page.keyboard.press('Enter'); await page.waitForTimeout(40); } console.log(`   put ${ids.length}: focus ${await who()} said ${JSON.stringify(await heard())}`); };
      if (wrong) { await put([step.answers[0]![0]!]); await check(where); await again(where); await tabTo(where, '[aria-label="Your answer"] button'); console.log(`   on ${await who()}`); await page.keyboard.press('Enter'); await page.waitForTimeout(60); console.log(`   after removing: ${await who()} said ${JSON.stringify(await heard())}`); await look(where); await page.keyboard.press('Tab'); console.log(`   then Tab: ${await who()}`); }
      await put(step.answers[0]!); await check(where); break;
    }
    case 'match-pairs': {
      const pick = async (n: number, id: string) => { const sel = `[aria-label="${n === 0 ? 'First' : 'Second'} column"] button[value="${id}"]`; (await tabTo(where, sel)) || (await tabTo(where, sel, true)); await heard(); await page.keyboard.press('Enter'); await page.waitForTimeout(80); console.log(`   pick ${n} → focus ${await who()} said ${JSON.stringify(await heard())}`); await look(where); };
      if (wrong) for (let i = 0; i < 2; i++) { await pick(0, step.pairs[0]!.id); await pick(1, step.pairs[1]!.id); }
      for (const { id } of step.pairs) { await page.locator('h1').evaluate(e => (e as HTMLElement).focus()); await pick(0, id); await pick(1, id); } await page.waitForTimeout(200); break;
    }
    case 'slider-lab': {
      if (!step.goal) break;
      if (wrong) for (let i = 0; i < 2; i++) { await check(where); await again(where); }
      for (const { parameterId, target } of step.goal.targets) {
        const index = step.parameters.findIndex(p => p.id === parameterId); const p = step.parameters[index]!; const n = Math.round((evaluate(target) - evaluate(p.initial)) / evaluate(p.step));
        await page.evaluate(([i, more]) => ((window as any).goalButton = [...document.querySelectorAll('button[aria-label$=": less"],button[aria-label$=": more"]')][(i as number) * 2 + (more as number)])!.setAttribute('data-goal', ''), [index, n > 0 ? 1 : 0]);
        (await tabTo(where, '[data-goal]')) || (await tabTo(where, '[data-goal]', true)); for (let i = 0; i < Math.abs(n); i++) { await heard(); await page.keyboard.press('Enter'); await page.waitForTimeout(30); if (i < 2) console.log(`   move → said ${JSON.stringify(await heard())}`); }
        await page.evaluate(() => document.querySelector('[data-goal]')?.removeAttribute('data-goal'));
      }
      await check(where); break;
    }
  }
};
for (const slug of slugs!.split(',')) {
  const [name, only] = slug.split(':'); const lesson: Lesson = byId(name!);
  if (only) { const { openStep } = await import('../../../../tests/e2e/open-step.ts'); await openStep(page, lesson, Number(only) - 1); } else { await page.goto(`/lesson/${name}`); await page.locator('h1').waitFor(); }
  await page.waitForTimeout(300);
  for (let i = only ? Number(only) - 1 : 0; i < (only ? Number(only) : lesson.steps.length); i++) {
    const step = lesson.steps[i]!; const where = `${name}:${i + 1}`;
    console.log(`# ${where} ${step.type}${step.visual ? ` (${step.visual.kind}${step.visual.interactive ? ', movable' : ''})` : ''} start focus: ${await who()}`);
    await look(where); await play(step, where);
    if (!(await tabTo(where, main))) break; await page.waitForTimeout(430); const before = await page.locator('h1').textContent(); await page.keyboard.press('Enter'); await page.waitForTimeout(350);
    if ((await page.locator('h1').textContent()) === before) console.log('   !! did not go on');
  }
  console.log(`end: h1 «${await page.locator('h1').first().textContent()}» focus ${await who()} title ${await page.title()}`);
}
console.log('ISSUES\n' + [...issues].map(([k, n]) => `${n}× ${k}`).join('\n')); console.log(errors.filter(e => !e.includes('Playwright')).join('\n'));
await browser.close();
