import { chromium } from '@playwright/test';
const b = await chromium.launch(); 
for (const forcedColors of ['none', 'active'] as const) for (const colorScheme of ['light', 'dark'] as const) { const c = await b.newContext({ forcedColors, colorScheme }); const p = await c.newPage(); const out: string[] = [];
  for (const root of ['light dark', 'dark', 'light', 'only light', 'only dark']) { await p.setContent(`<style>:root{color-scheme:${root}} p{forced-color-adjust:none;color:light-dark(rgb(1,1,1),rgb(9,9,9))} b{color:light-dark(rgb(1,1,1),rgb(9,9,9));forced-color-adjust:none;color-scheme:only light}</style><p>x</p><b>x</b>`); out.push(root + ' → ' + await p.evaluate(() => (getComputedStyle(document.querySelector('p')!).color === 'rgb(1, 1, 1)' ? 'DAY' : 'NIGHT') + (getComputedStyle(document.querySelector('b')!).color === 'rgb(1, 1, 1)' ? '/day' : '/night') + ' computed ' + getComputedStyle(document.documentElement).colorScheme)); }
  console.log(forcedColors, colorScheme, b.version(), '\n   ', out.join('\n    ')); await c.close(); }
await b.close();
