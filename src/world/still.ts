/**
 * Paints the glass once, on a plain canvas. The base of every graphics level: it is there before WebGL starts, and it stays when WebGL fails.
 * The tones are those of `shaders.ts`, so that nobody sees when the live glass takes over. `tools/stage-5c/same.mjs` measures the difference.
 */
import type { Shard } from './glass.ts';
import type { Colours } from './live.ts';
import { FOCUS, half, onScreen, type Pose, type Screen, type Vec } from './space.ts';

const css = (colour: Vec, alpha = 1) => `rgb(${colour.map(v => Math.round(Math.min(1, Math.max(0, v)) * 255)).join(' ')} / ${alpha})`;
const mix = (a: Vec, b: Vec, t: number): Vec => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, a[2] + (b[2] - a[2]) * t];
const times = (a: Vec, k: number): Vec => [a[0] * k, a[1] * k, a[2] * k];
const power = (a: Vec, k: number): Vec => [a[0] ** k, a[1] ** k, a[2] ** k];
const smooth = (from: number, to: number, v: number) => {
  const t = Math.min(1, Math.max(0, (v - from) / (to - from)));
  return t * t * (3 - 2 * t);
};
const WHITE: Vec = [1, 1, 1];
const BLACK: Vec = [0, 0, 0];
/** The thrown light is painted this many times smaller, because it is soft anyway. */
const SOFT = 5;

export interface Painting {
  readonly shards: readonly Shard[];
  readonly home: Float32Array;
  /** For each shard: lit, near, marked, level. */
  readonly states: Uint8Array;
  readonly sky: HTMLImageElement;
  readonly colours: Colours;
  readonly pose: Pose;
  readonly screen: Screen;
  readonly quiet: readonly [number, number, number];
  readonly heat: number;
  /** Bright glass has a glow around it, as in Full. */
  readonly isRich: boolean;
  /** The creature, and the sheet with its eight bodies. */
  readonly lamp: { readonly x: number; readonly y: number; readonly size: number; readonly body: number; readonly sheet: HTMLImageElement } | null;
}

export function paint(canvas: HTMLCanvasElement, { shards, home, states, sky, colours: { isDay, ground, tints, flashes }, pose, screen, quiet, heat, isRich, lamp }: Painting): void {
  const pixels = Math.min(devicePixelRatio, 2);
  const [width, height] = [Math.round(screen.width * pixels), Math.round(screen.height * pixels)];
  if (canvas.width !== width || canvas.height !== height) {
    canvas.width = width;
    canvas.height = height;
  }
  const c = canvas.getContext('2d');
  if (!c) return;
  c.setTransform(pixels, 0, 0, pixels, 0, 0);
  c.fillStyle = css(ground);
  c.fillRect(0, 0, screen.width, screen.height);
  // The sky lies where the shader puts it.
  const zoom = Math.log2(FOCUS / pose.spot[2]);
  const wide = half(screen) / (0.3 - 0.012 * zoom);
  c.drawImage(sky, screen.width / 2 - wide * (0.5 + pose.spot[0] * 0.055 + 0.02 * zoom), screen.height / 2 - wide * (0.75 - pose.spot[1] * 0.055), wide, wide * 1.5);
  /** 1 when the whole formula is in view, 0 close to a few pieces. */
  const far = smooth(0.35, 1.4, pose.spot[2]);
  if (!isDay) {
    // Behind the glass it is darker.
    const [x, y, across, down] = [screen.width / 2, quiet[0] * 0.52 * screen.height, 0.62 * screen.width, Math.max(0.12, quiet[0] * 0.46) * screen.height];
    c.save();
    c.translate(x, y);
    c.scale(across, down);
    const shade = c.createRadialGradient(0, 0, 0, 0, 0, 2);
    for (let i = 0; i <= 8; i++) shade.addColorStop(i / 8, css(BLACK, (0.45 + 0.25 * heat) * Math.exp(-1.1 * (i / 4) ** 2)));
    c.fillStyle = shade;
    c.fillRect(-2, -2, 4, 4);
    c.restore();
  }

  const seen = shards
    .map((shard, id) => ({ shard, lit: states[id * 4]! / 255, near: states[id * 4 + 1]! / 255, mark: states[id * 4 + 2]! / 255, level: states[id * 4 + 3]!, ...onScreen(home, id, pose, screen) }))
    .filter(({ x, y, unit, distance }) => distance > 0.05 && x > -unit * 0.1 && y > -unit * 0.1 && x < screen.width + unit * 0.1 && y < screen.height + unit * 0.1)
    .sort((a, b) => b.distance - a.distance);
  type Seen = (typeof seen)[number];
  const outline = (to: CanvasPath, { shard: { corners }, x, y, unit }: Seen, size = 0.965 + 0.03 * far, dx = 0, dy = 0) => {
    for (let i = 0; i < corners.length; i += 2) to[i ? 'lineTo' : 'moveTo'](x + dx + corners[i]! * unit * size, y + dy - corners[i + 1]! * unit * size);
    to.closePath();
  };
  /** Shapes of one tone are drawn in one go. That is what makes a page change quick on a weak phone. */
  const fill = (to: CanvasRenderingContext2D, tones: ReadonlyMap<string, Path2D>) => {
    for (const [tone, path] of tones) {
      to.fillStyle = tone;
      to.fill(path);
    }
  };
  const toneOf = (tones: Map<string, Path2D>, tone: string) => {
    const known = tones.get(tone);
    if (known) return known;
    const path = new Path2D();
    tones.set(tone, path);
    return path;
  };

  // The light that the glass throws, and by day its shadow.
  const small = () => {
    const own = document.createElement('canvas');
    own.width = Math.ceil(screen.width / SOFT);
    own.height = Math.ceil(screen.height / SOFT);
    return own.getContext('2d');
  };
  const [thrown, blurred] = [small(), small()];
  if (thrown && blurred) {
    thrown.setTransform(1 / SOFT, 0, 0, 1 / SOFT, 0, 0);
    if (isDay) {
      thrown.fillStyle = '#fff';
      thrown.fillRect(0, 0, screen.width, screen.height);
    }
    const tones = new Map<string, Path2D>();
    for (const shard of seen) {
      const strength = shard.lit * (0.25 + 0.75 * shard.near);
      if (!isDay && strength < 0.05) continue;
      const tint = tints[shard.level]!;
      const tone = isDay ? css(mix(mix(WHITE, [0.9, 0.925, 0.93], 0.4 + 0.6 * shard.near), mix(tint, WHITE, 0.3), strength)) : css(tint, strength);
      outline(toneOf(tones, tone), shard, isDay ? 1.05 : 1.2, isDay ? shard.unit * 0.055 : 0, isDay ? shard.unit * 0.085 : 0);
    }
    fill(thrown, tones);
    c.imageSmoothingQuality = 'high';
    c.globalCompositeOperation = isDay ? 'multiply' : 'lighter';
    // A small blur and a wide one, in pixels of the small picture.
    for (const [size, alpha] of isDay ? ([[1.2, 0.62 - 0.36 * far], [3, 0.55 - 0.25 * far]] as const) : ([[1.2, (isRich ? 0.2 + 0.06 * heat : 0) + 0.3 * (1 - far)], [5, (isRich ? 0.2 + 0.3 * heat : 0) + 0.25 * (1 - far)]] as const)) {
      blurred.filter = `blur(${size}px)`;
      blurred.clearRect(0, 0, screen.width, screen.height);
      blurred.drawImage(thrown.canvas, 0, 0);
      c.globalAlpha = alpha;
      c.drawImage(blurred.canvas, 0, 0, screen.width, screen.height);
    }
    c.globalAlpha = 1;
    c.globalCompositeOperation = 'source-over';
  }

  c.lineJoin = 'round';
  // From far away the pieces do not cover each other, and a few steps of light and dark are enough.
  const isFar = far > 0.7;
  const step = (value: number, size: number) => (isFar ? Math.round(value / size) * size : value);
  const letters = new Map<string, Path2D>();
  for (const shard of seen) {
    const { lit, near, mark, x, y, unit, level } = shard;
    const [seed, slope] = [step(shard.seed, 0.25), step(shard.slope, 0.4)];
    const [tint, flash] = [tints[level]!, flashes[level]!];
    // Near the words nothing is left of what the page is not about.
    const seam = Math.min(2.6, Math.max(0.6, unit * 0.003));
    const show = near + (1 - near) * (isDay ? 0.42 : 0.3 + 0.55 * lit) * smooth(quiet[2] - 0.02, quiet[2] - 0.2, y / screen.height);
    if (show < 0.01) continue;
    const cool = mix(isDay ? [0.39, 0.49, 0.54] : [0.55, 0.69, 0.75], tint, isDay ? 0.08 : 0.12);
    const glimmer = mark * (1 - lit) * (isDay ? -0.1 : 0.42);
    /** Fills the piece, at once or together with all others of its tone, and draws its slanted side when it is near enough to be seen. */
    const draw = (tone: string | CanvasGradient, side: string, size: number) => {
      if (typeof tone === 'string' && isFar) return outline(toneOf(letters, tone), shard);
      c.beginPath();
      outline(c, shard);
      c.fillStyle = tone;
      c.fill();
      c.beginPath();
      outline(c, shard, size);
      c.lineWidth = seam;
      c.strokeStyle = side;
      c.stroke();
    };
    if (lit < 0.5) {
      const tone = times(cool, isDay ? 0.98 + 0.08 * (seed - 0.5) - 0.08 * slope : 0.86 + 0.05 * (seed - 0.5) + 0.06 * slope);
      const shown: Vec = [tone[0] + tint[0] * glimmer, tone[1] + tint[1] * glimmer, tone[2] + tint[2] * glimmer];
      // From far away one calm tone. Close up the sky shows through.
      draw(css(shown, show * (far + (1 - far) * (isDay ? 0.12 : 0.24))), css(mix(cool, isDay ? tint : WHITE, isDay ? 0.3 : 0.2), show * (isDay ? 0.4 : 0.34) * (1 - far)), 0.9);
      continue;
    }
    // Every pane is cut from another part of the sheet: some are deep, some are pale. The upper edge of a letter catches the light, its lower edge lies in the shade.
    const deep = power(tint, isDay ? 1.2 + 0.35 * seed - (0.15 + 0.55 * far) * slope + (1 - far) * (0.2 + 0.9 * seed) : 1.2 * (0.86 + 0.62 * seed - 0.3 * slope) - 0.25 * (1 - far));
    const own = mix(times(deep, isDay ? 1.02 + 0.08 * slope : 0.94 - 0.4 * Math.max(0, -slope) * far + 0.3 * heat), WHITE, (isDay ? 0.05 : 0.3 * Math.max(0, slope) ** 1.5) * far + mark * 0.3);
    if (isFar) {
      draw(css(own, show), '', 0);
      continue;
    }
    // The light comes in at one of three angles, as if the pieces were cut by hand.
    const angle = 0.4 + Math.floor(seed * 3) * 0.7;
    const [across, down] = [Math.cos(angle) * unit * 0.05, Math.sin(angle) * unit * 0.05];
    const pane = c.createLinearGradient(x - across, y - down, x + across, y + down);
    pane.addColorStop(0, css(mix(own, WHITE, 0.16), show));
    pane.addColorStop(1, css(mix(own, isDay ? flash : ground, isDay ? 0.06 : 0.16), show));
    draw(pane, css(isDay ? power(tint, 1.9) : mix(times(tint, 0.3), flash, 0.08), show * 0.8 * (1 - far)), 0.95);
  }
  fill(c, letters);
  /** Plain ground from one height to the next, both from 0 to 1. The curve is that of the shader. */
  const cover = (from: number, to: number, most: number) => {
    const fade = c.createLinearGradient(0, from * screen.height, 0, to * screen.height);
    for (let i = 0; i <= 6; i++) fade.addColorStop(i / 6, css(ground, most * smooth(0, 6, i)));
    c.fillStyle = fade;
    if (from < to) c.fillRect(0, from * screen.height, screen.width, screen.height);
    else c.fillRect(0, 0, screen.width, from * screen.height);
  };
  // The buttons on top stand on calmer ground, words can stand on the glass from the third height on, and below the picture there is only ground.
  cover(0.1, 0, 0.62);
  cover(quiet[2] - 0.03, quiet[2] + 0.05, 0.66);
  cover(quiet[0], Math.max(quiet[0] + 0.001, quiet[1]), 1);
  if (!lamp) return;
  const { x, y, size, body, sheet } = lamp;
  const glow = c.createRadialGradient(x, y, 0, x, y, size);
  const warm = isDay ? ([0, 0.05, 0.08] as const) : mix(tints[body]!, [1, 0.8, 0.5], 0.6);
  for (let i = 0; i <= 6; i++) glow.addColorStop(i / 6, css(warm, isDay ? 0.16 * (1 - i / 6) : 0.42 * Math.exp(-9 * (i / 6) ** 2) + 0.1 * Math.exp((-2.6 * i) / 6) * (1 - i / 6)));
  c.save();
  // By day it throws a flat shadow, at night it gives light.
  if (isDay) c.setTransform(pixels, 0, 0, pixels * 0.16, 0, (y + size * 0.4 - y * 0.16) * pixels);
  c.fillStyle = glow;
  c.fillRect(x - size, y - size, size * 2, size * 2);
  c.restore();
  const cell = sheet.naturalHeight;
  c.drawImage(sheet, body * cell, 0, cell, cell, x - size / 2, y - size / 2, size, size);
}
