/**
 * Photographs the lamp, a small creature, for devices that draw no live 3D: npx tsx scripts/make-creature.ts
 * Writes src/assets/creature-night.webp and creature-day.webp, each with the eight bodies side by side. Run it again after a change to
 * src/world/creature.ts or to the colours of the levels.
 */
import { readFileSync, writeFileSync } from 'node:fs';
import { chromium } from '@playwright/test';
import { SCREEN_VERTEX } from '../src/world/shaders.ts';
import { CREATURE_FRAGMENT } from '../src/world/creature.ts';

const SIZE = 240;
const css = readFileSync('src/styles/index.css', 'utf8');
/** `--color-level-1: light-dark(#d62a17, #ff4a2b);` or one colour for both. */
const colour = (name: string, isDay: boolean) => {
  const found = [...css.match(new RegExp(`--color-${name}: ([^;]+);`))![1]!.matchAll(/#([0-9a-f]{6})/g)].map(([, hex]) => hex!);
  const hex = isDay ? found[0]! : found.at(-1)!;
  return [0, 2, 4].map(at => parseInt(hex.slice(at, at + 2), 16) / 255);
};
const browser = await chromium.launch({ channel: 'chromium', args: ['--use-angle=gl-egl', '--ignore-gpu-blocklist'] });
const page = await browser.newPage();
for (const isDay of [false, true]) {
  const bodies = Array.from({ length: 8 }, (_, i) => ({ glass: colour(`level-${i + 1}`, isDay), flash: colour(`flash-${i + 1}`, isDay) }));
  const url = await page.evaluate(
    ({ vertex, fragment, bodies, isDay, SIZE }) => {
      const canvas = Object.assign(document.createElement('canvas'), { width: SIZE * 2, height: SIZE * 2 });
      const sheet = Object.assign(document.createElement('canvas'), { width: SIZE * 8, height: SIZE });
      const gl = canvas.getContext('webgl2', { preserveDrawingBuffer: true })!;
      const program = gl.createProgram();
      for (const [type, source] of [[gl.VERTEX_SHADER, vertex], [gl.FRAGMENT_SHADER, fragment]] as const) {
        const shader = gl.createShader(type)!;
        gl.shaderSource(shader, source);
        gl.compileShader(shader);
        gl.attachShader(program, shader);
      }
      gl.linkProgram(program);
      if (!gl.getProgramParameter(program, gl.LINK_STATUS)) throw new Error(gl.getProgramInfoLog(program) ?? '');
      gl.useProgram(program);
      const pen = sheet.getContext('2d')!;
      bodies.forEach(({ glass, flash }, body) => {
        gl.clear(gl.COLOR_BUFFER_BIT);
        gl.viewport(0, 0, SIZE * 2, SIZE * 2);
        gl.uniform2f(gl.getUniformLocation(program, 'R'), SIZE * 2, SIZE * 2);
        gl.uniform2f(gl.getUniformLocation(program, 'E'), 0.1, 0.5);
        gl.uniform1f(gl.getUniformLocation(program, 'T'), 2.2);
        gl.uniform1f(gl.getUniformLocation(program, 'L'), body);
        gl.uniform1f(gl.getUniformLocation(program, 'AWAKE'), 1);
        gl.uniform1f(gl.getUniformLocation(program, 'DAY'), isDay ? 1 : 0);
        gl.uniform3fv(gl.getUniformLocation(program, 'G'), glass);
        gl.uniform3fv(gl.getUniformLocation(program, 'F'), flash);
        gl.uniform1i(gl.getUniformLocation(program, 'STEPS'), 90);
        gl.drawArrays(gl.TRIANGLES, 0, 3);
        pen.imageSmoothingQuality = 'high';
        pen.drawImage(canvas, body * SIZE, 0, SIZE, SIZE);
      });
      return sheet.toDataURL('image/webp', 0.86);
    },
    { vertex: SCREEN_VERTEX, fragment: CREATURE_FRAGMENT, bodies, isDay, SIZE },
  );
  const file = Buffer.from(url.split(',')[1]!, 'base64');
  const name = `src/assets/creature-${isDay ? 'day' : 'night'}.webp`;
  writeFileSync(name, file);
  console.log(name, file.length, 'bytes');
}
await browser.close();
