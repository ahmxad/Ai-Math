/**
 * Checks the three directions: node prototypes/check.mjs [cloth light tape]. Needs `npx vite prototypes`.
 * Contrast against the pixels really behind each text, touch targets, sideways overflow, errors, other hosts,
 * and the whole way from Today to the right answer with the keyboard alone.
 */
import { chromium } from '@playwright/test';
const names = process.argv.slice(2).length ? process.argv.slice(2) : ['cloth', 'light', 'tape'];
const browser = await chromium.launch({ channel: 'chromium', args: ['--use-angle=gl-egl', '--ignore-gpu-blocklist'] });
const problems = new Set(); let texts = 0, targets = 0, ways = 0;
/** Runs in the page: the shown texts, with the places of their lines, and the controls. */
const look = () => {
  const shown = e => { const s = getComputedStyle(e); return s.visibility !== 'hidden' && s.display !== 'none' && Number(s.opacity) > 0.9 && !e.closest('.off'); }, texts = [], targets = [];
  const walk = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT);
  for (let node; (node = walk.nextNode());) {
    const e = node.parentElement; if (!node.data.trim() || !shown(e) || /SCRIPT|STYLE/.test(e.tagName)) continue;
    const range = document.createRange(); range.selectNodeContents(node); const s = getComputedStyle(e);
    for (const b of range.getClientRects()) if (b.bottom > 0 && b.top < innerHeight && b.width > 2) texts.push({ text: node.data.trim().slice(0, 40), colour: s.color, size: parseFloat(s.fontSize), bold: Number(s.fontWeight) >= 700, x: b.x, y: b.y + b.height * 0.2, w: b.width, h: b.height * 0.6 }); // without the empty space above and below the letters
  }
  for (const e of document.querySelectorAll('button,a,input')) { if (!shown(e)) continue; const b = e.getBoundingClientRect(); targets.push({ name: (e.getAttribute('aria-label') ?? e.textContent).slice(0, 40), w: b.width, h: b.height, x: b.x, right: b.right }); }
  return { texts, targets, wide: document.documentElement.scrollWidth > innerWidth };
};
/** Runs in the page: the contrast of each text with the pixels behind it; the worst twentieth of them is left out as noise. */
const measure = async ({ picture, texts }) => {
  const image = new Image(); image.src = `data:image/png;base64,${picture}`; await image.decode();
  const pen = Object.assign(document.createElement('canvas'), { width: image.width, height: image.height }).getContext('2d', { willReadFrequently: true }); pen.drawImage(image, 0, 0);
  const light = (r, g, b) => [r, g, b].map(v => (v /= 255) <= 0.04045 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4).reduce((a, v, i) => a + v * [0.2126, 0.7152, 0.0722][i], 0);
  return texts.map(t => {
    const x = Math.max(0, Math.floor(t.x)), y = Math.max(0, Math.floor(t.y)), w = Math.min(image.width - x, Math.ceil(t.w)), h = Math.min(image.height - y, Math.ceil(t.h)); if (w < 1 || h < 1) return { ...t, ratio: 99 };
    const ink = light(...t.colour.match(/[\d.]+/g).map(Number)), { data } = pen.getImageData(x, y, w, h), all = [];
    for (let i = 0; i < data.length; i += 4) { const back = light(data[i], data[i + 1], data[i + 2]); all.push((Math.max(ink, back) + 0.05) / (Math.min(ink, back) + 0.05)); }
    return { ...t, ratio: all.sort((a, b) => a - b)[Math.floor(all.length / 20)] };
  });
};
async function inspect(page, where) {
  const seen = await page.evaluate(look);
  await page.evaluate(() => { document.body.append(Object.assign(document.createElement('style'), { id: 'bare', textContent: '*{color:transparent!important;transition:none!important}' })); });
  const picture = (await page.screenshot({ scale: 'css' })).toString('base64');
  await page.evaluate(() => document.querySelector('#bare').remove());
  for (const t of await page.evaluate(measure, { picture, texts: seen.texts })) { texts++; const need = t.size >= 24 || (t.bold && t.size >= 18.66) ? 3 : 4.5; if (t.ratio < need) problems.add(`${where}: contrast ${t.ratio.toFixed(2)} of "${t.text}"`); }
  for (const t of seen.targets) { targets++; if (t.w < 43.9 || t.h < 43.9) problems.add(`${where}: target ${t.w.toFixed(0)}x${t.h.toFixed(0)} "${t.name}"`); if (t.name && !/ends|pulled/.test(t.name) && (t.x < -1 || t.right > page.viewportSize().width + 1)) problems.add(`${where}: "${t.name}" is cut off at the side`); }
  if (seen.wide) problems.add(`${where}: scrolls sideways`);
}
/** Presses Tab until the wanted control has the focus. */
async function tab(page, wanted, where) {
  for (let i = 0; i < 40; i++) { await page.keyboard.press('Tab'); if (await page.evaluate(w => new RegExp(w).test(document.activeElement.getAttribute('aria-label') ?? document.activeElement.textContent), wanted)) { if (!(await page.evaluate(() => { const s = getComputedStyle(document.activeElement); return s.outlineStyle !== 'none' && parseFloat(s.outlineWidth) >= 2; }))) problems.add(`${where}: no visible focus on ${wanted}`); return; } }
  problems.add(`${where}: the keyboard does not reach ${wanted}`);
}
const answer = {
  cloth: async (page, where, right) => { for (const b of right ? ['3 by 1', '2 by 5'] : ['3 by 5', '2 by 1']) { await tab(page, b, where); await page.keyboard.press('Space'); } await tab(page, '^Check$', where); await page.keyboard.press('Enter'); },
  rail: async (page, where, right) => { await tab(page, 'Where the shadow|How far the tape', where); for (let i = 0; i < (right ? 13 : 17); i++) await page.keyboard.press('ArrowRight'); await tab(page, '^(Light|Walk it)$', where); await page.keyboard.press('Enter'); },
};
for (const width of [390, 320]) await Promise.all(names.flatMap(name => [false, true].map(async other => {
  const where = `${name} ${width}${other ? ' other theme' : ''}`, page = await browser.newPage({ viewport: { width, height: width === 320 ? 568 : 844 }, reducedMotion: 'reduce' });
  page.on('pageerror', e => problems.add(`${where}: ${e.message.slice(0, 200)}`));
  page.on('console', m => ['error', 'warning'].includes(m.type()) && problems.add(`${where}: console ${m.text().slice(0, 160)}`));
  page.on('request', r => !/^(http:\/\/127\.0\.0\.1:4200|data:|blob:)/.test(r.url()) && problems.add(`${where}: asks ${r.url()}`));
  try {
    await page.goto(`http://127.0.0.1:4200/?fast${other ? '&other' : ''}#${name}/today`); await page.waitForFunction(() => document.querySelector('#stage canvas')); await page.waitForTimeout(1500);
    await inspect(page, `${where} today`);
    await page.evaluate(n => { location.hash = `${n}/level`; }, name); await page.waitForTimeout(900); await inspect(page, `${where} level`);
    await page.evaluate(n => { location.hash = `${n}/today`; }, name); await page.waitForTimeout(700);
    await tab(page, '^Start', where); await page.keyboard.press('Enter'); await page.waitForTimeout(900); await inspect(page, `${where} question`);
    for (const right of [false, true]) {
      if (right) { await page.evaluate(n => { location.hash = `${n}/today`; }, name); await page.waitForTimeout(400); await page.evaluate(n => { location.hash = `${n}/lesson`; }, name); await page.waitForTimeout(700); if (name === 'cloth') for (const b of ['3 by 5', '2 by 1']) { const block = page.getByRole('button', { name: b }); if (await block.getAttribute('aria-pressed') === 'true') await block.press('Space'); } }
      await (answer[name] ?? answer.rail)(page, where, right); await page.waitForTimeout(900);
      const said = await page.getByRole('status').textContent(); if (!said.includes(right ? 'That’s right.' : '17 is 3')) problems.add(`${where}: says "${said}" to ${right ? 13 : 17}`); else ways++;
      await inspect(page, `${where} ${right ? 'right' : 'wrong'}`);
    }
  } catch (e) { problems.add(`${where}: ${e.message.slice(0, 200)}`); }
  await page.close();
})));
await browser.close();
console.log([...problems].sort().join('\n') || 'No problems.');
console.log(`Checked ${texts} lines of text, ${targets} controls, ${ways} answers given with the keyboard.`);
process.exit(problems.size ? 1 : 0);
