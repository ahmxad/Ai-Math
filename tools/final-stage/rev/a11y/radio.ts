import { chromium, webkit } from '@playwright/test';
for (const type of [chromium, webkit]) {
  const b = await type.launch(); const p = await b.newPage({ viewport: { width: 320, height: 640 } });
  await p.setContent(`<div style="height:900px">x</div>${[1, 2, 3, 4].map(i => `<label style="display:flex;height:140px"><input type=radio name=a value=${i}> ${i}</label>`).join('')}<div style="height:900px"></div>`);
  await p.keyboard.press(type === webkit ? 'Alt+Tab' : 'Tab'); await p.keyboard.press('Space'); await p.waitForTimeout(300);
  const s = () => p.evaluate(() => [document.activeElement!.getAttribute('value'), Math.round(document.activeElement!.getBoundingClientRect().top), scrollY]);
  console.log(type.name(), await s());
  await p.evaluate(() => scrollTo(0, 1400)); await p.waitForTimeout(100);
  for (let i = 0; i < 4; i++) { await p.keyboard.press('ArrowDown'); await p.waitForTimeout(500); console.log(await s()); }
  await b.close();
}
