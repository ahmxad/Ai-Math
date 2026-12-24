/** Paints the glass once, on a plain canvas. The base of every graphics level: it is there before WebGL starts, and it stays when WebGL fails. */
import type { Shard } from './glass.ts';
import type { Colours } from './live.ts';
import { onScreen, type Pose, type Screen, type Vec } from './space.ts';

const css = (colour: Vec, alpha = 1) => `rgb(${colour.map(v => Math.round(Math.min(1, Math.max(0, v)) * 255)).join(' ')} / ${alpha})`;
const mix = (a: Vec, b: Vec, t: number): Vec => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, a[2] + (b[2] - a[2]) * t];
const WHITE: Vec = [1, 1, 1];

export function paint(
  canvas: HTMLCanvasElement,
  shards: readonly Shard[],
  home: Float32Array,
  states: Uint8Array,
  sky: HTMLImageElement,
  { isDay, ground, tints, flashes }: Colours,
  pose: Pose,
  screen: Screen,
  quiet: readonly [number, number, number],
  /** The creature, and the sheet with its eight bodies. */
  lamp: { readonly x: number; readonly y: number; readonly size: number; readonly body: number; readonly sheet: HTMLImageElement } | null,
): void {
  const pixels = Math.min(devicePixelRatio, 2);
  const [width, height] = [Math.round(screen.width * pixels), Math.round(screen.height * pixels)];
  if (canvas.width !== width || canvas.height !== height) {
    canvas.width = width;
    canvas.height = height;
  }
  const c = canvas.getContext('2d');
  if (!c) return;
  c.setTransform(pixels, 0, 0, pixels, 0, 0);
  c.globalCompositeOperation = 'source-over';
  const scale = Math.max(screen.width / sky.naturalWidth, screen.height / sky.naturalHeight) * 1.12;
  c.drawImage(sky, (screen.width - sky.naturalWidth * scale) / 2, (screen.height - sky.naturalHeight * scale) / 2, sky.naturalWidth * scale, sky.naturalHeight * scale);

  const seen = shards
    .map((shard, id) => {
      const lit = states[id * 4]! / 255;
      const near = states[id * 4 + 1]! / 255;
      return { shard, id, lit, near, mark: states[id * 4 + 2]! / 255, level: states[id * 4 + 3]!, ...onScreen(home, id, lit, near, pose, screen) };
    })
    .filter(({ x, y, unit, distance }) => distance > 0.05 && x > -unit * 0.1 && y > -unit * 0.1 && x < screen.width + unit * 0.1 && y < screen.height + unit * 0.1)
    .sort((a, b) => b.distance - a.distance);
  type Seen = (typeof seen)[number];
  const outline = (to: CanvasRenderingContext2D, { shard: { corners }, x, y, unit, loose, seed }: Seen, size = 0.96, dx = 0, dy = 0) => {
    // A loose shard is turned away, so it looks narrower.
    const [turn, thin] = [loose * (seed * 6 - 3), 1 - Math.min(0.75, loose * seed)];
    const [cos, sin] = [Math.cos(turn), Math.sin(turn)];
    to.beginPath();
    for (let i = 0; i < corners.length; i += 2) {
      const [a, b] = [corners[i]! * unit * size * thin, -corners[i + 1]! * unit * size];
      to.lineTo(x + dx + a * cos - b * sin, y + dy + a * sin + b * cos);
    }
    to.closePath();
  };

  // The light that the glass throws: a small copy, drawn large again, is soft.
  const soft = document.createElement('canvas');
  soft.width = Math.ceil(screen.width / 5);
  soft.height = Math.ceil(screen.height / 5);
  const s = soft.getContext('2d');
  if (s) {
    s.setTransform(0.2, 0, 0, 0.2, 0, 0);
    for (const shard of seen) {
      const strength = shard.lit * (0.2 + 0.8 * shard.near);
      s.fillStyle = css(tints[shard.level]!, isDay ? 0.12 + 0.5 * strength : strength);
      if (!isDay && strength < 0.05) continue;
      outline(s, shard, isDay ? 1.05 : 1.3, isDay ? screen.width * 0.016 : 0, isDay ? screen.width * 0.027 : 0);
      s.fill();
    }
    c.imageSmoothingQuality = 'high';
    c.globalCompositeOperation = isDay ? 'multiply' : 'lighter';
    c.globalAlpha = isDay ? 0.5 : 0.4;
    c.filter = `blur(${isDay ? 5 : 6}px)`;
    c.drawImage(soft, 0, 0, screen.width, screen.height);
    if (!isDay) {
      c.filter = 'blur(30px)';
      c.drawImage(soft, 0, 0, screen.width, screen.height);
    }
    c.filter = 'none';
    c.globalAlpha = 1;
    c.globalCompositeOperation = 'source-over';
  }
  c.lineJoin = 'round';
  /** 1 when the whole formula is in view, 0 close to a few pieces. */
  const far = Math.min(1, Math.max(0, (pose.spot[2] - 0.35) / 1.05));
  for (const shard of seen) {
    const { lit, near, mark, seed, slope, x, y, unit, level } = shard;
    // The upper edge of a lit letter catches the light, its lower edge lies in the shade.
    const body = lit * slope * (0.12 + 0.24 * far);
    const own = mix(tints[level]!, WHITE, (seed - 0.5) * 0.24 + mark * 0.4 + Math.max(0, body));
    const tint = body < 0 ? mix(own, isDay ? [0.1, 0.02, 0.05] : ground, -body) : own;
    const flash = flashes[level]!;
    // Near the words nothing is left of what the page is not about.
    const low = Math.min(1, Math.max(0, (quiet[2] - 0.02 - y / screen.height) / 0.18));
    const show = near + (1 - near) * (isDay ? 0.4 : 0.35) * low;
    // Unlit glass is clear when it is near. From far away only its colour is left.
    const pale: Vec = isDay ? mix(tint, [0.8, 0.88, 0.9], 0.62 * (1 - far)) : mix(tint, [0.36, 0.56, 0.6], 0.72 * (1 - far));
    // The light comes in at one of three angles, as if the pieces were cut by hand.
    const angle = 0.4 + Math.floor(seed * 3) * 0.7;
    const [across, down] = [Math.cos(angle) * unit * 0.05, Math.sin(angle) * unit * 0.05];
    const fill = c.createLinearGradient(x - across, y - down, x + across, y + down);
    if (isDay) {
      fill.addColorStop(0, css(mix(mix(pale, WHITE, 0.35), mix(tint, WHITE, 0.16), lit), (0.16 + 0.72 * lit) * show));
      fill.addColorStop(1, css(mix(mix(pale, [0, 0.05, 0.08], 0.16), mix(tint, flash, 0.06), lit), (0.2 + 0.74 * lit) * show));
    } else {
      fill.addColorStop(0, css(mix(mix(ground, pale, 0.42), mix(tint, WHITE, 0.22), lit), show * (0.65 + 0.35 * lit)));
      fill.addColorStop(1, css(mix(mix(ground, pale, 0.2), mix(tint, ground, 0.34 - 0.2 * (1 - far)), lit), show * (0.65 + 0.35 * lit)));
    }
    outline(c, shard);
    c.fillStyle = fill;
    c.fill();
    // The slanted rim: light on one side, a breath of the other colour of the glass on the other.
    outline(c, shard, 0.88);
    c.lineWidth = Math.min(1.4, Math.max(0.4, unit * 0.004));
    // From far away many lines would turn a letter into a net.
    c.globalAlpha = 1 - 0.55 * far * lit;
    c.strokeStyle = !isDay && lit > 0.5 && seed < 0.88 ? css(mix(tint, ground, 0.5), show * 0.7) : seed > 0.45 ? css(mix(mix(pale, tint, lit), WHITE, 0.3 + 0.42 * lit), show * (0.42 + 0.2 * lit)) : css(mix(mix(pale, tint, Math.max(lit, isDay ? 0.7 : 0)), flash, 0.35 * lit), show * (0.4 + 0.16 * lit));
    c.stroke();
    c.globalAlpha = 1;
  }
  // The buttons on top stand on calmer ground, as in the live glass.
  const top = c.createLinearGradient(0, 0, 0, screen.height * 0.1);
  top.addColorStop(0, css(ground, 0.62));
  top.addColorStop(1, css(ground, 0));
  c.fillStyle = top;
  c.fillRect(0, 0, screen.width, screen.height * 0.1);
  // Words can stand on the glass from here on, so it is darker.
  const calm = c.createLinearGradient(0, (quiet[2] - 0.03) * screen.height, 0, (quiet[2] + 0.05) * screen.height);
  calm.addColorStop(0, css(ground, 0));
  calm.addColorStop(1, css(ground, 0.66));
  c.fillStyle = calm;
  c.fillRect(0, (quiet[2] - 0.03) * screen.height, screen.width, screen.height);
  // Below the picture there is plain ground, where words stand.
  const fade = c.createLinearGradient(0, quiet[0] * screen.height, 0, Math.max(quiet[0] + 0.001, quiet[1]) * screen.height);
  fade.addColorStop(0, css(ground, 0));
  fade.addColorStop(1, css(ground));
  c.fillStyle = fade;
  c.fillRect(0, quiet[0] * screen.height, screen.width, screen.height);
  if (!lamp) return;
  const { x, y, size, body, sheet } = lamp;
  const glow = c.createRadialGradient(x, y, 0, x, y, size);
  glow.addColorStop(0, isDay ? css([0, 0.05, 0.08], 0.16) : css(mix(tints[body]!, [1, 0.8, 0.5], 0.5), 0.55));
  glow.addColorStop(1, css(isDay ? [0, 0.05, 0.08] : tints[body]!, 0));
  c.save();
  // By day it throws a flat shadow, at night it gives light.
  if (isDay) c.setTransform(pixels, 0, 0, pixels * 0.16, 0, (y + size * 0.4 - y * 0.16) * pixels);
  c.fillStyle = glow;
  c.fillRect(x - size, y - size, size * 2, size * 2);
  c.restore();
  const cell = sheet.naturalHeight;
  c.drawImage(sheet, body * cell, 0, cell, cell, x - size / 2, y - size / 2, size, size);
}
