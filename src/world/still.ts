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
  readonly quiet: readonly [number, number, number, number];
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
  const [skyLeft, skyTop] = [screen.width / 2 - wide * (0.5 + pose.spot[0] * 0.055 + 0.02 * zoom), screen.height / 2 - wide * (0.75 - pose.spot[1] * 0.055)];
  // It goes on as its own mirror image on both sides, as far as the screen is wide.
  for (let turn = Math.floor(-skyLeft / wide); skyLeft + turn * wide < screen.width; turn++) {
    c.save();
    c.translate(skyLeft + (turn + (turn % 2 ? 1 : 0)) * wide, skyTop);
    c.scale(turn % 2 ? -1 : 1, 1);
    c.drawImage(sky, 0, 0, wide, wide * 1.5);
    c.restore();
  }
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
  const outline = (to: CanvasPath, { shard: { corners }, x, y, unit }: Seen, size = 0.965 + 0.03 * far) => {
    for (let i = 0; i < corners.length; i += 2) to[i ? 'lineTo' : 'moveTo'](x + corners[i]! * unit * size, y - corners[i + 1]! * unit * size);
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

  /** Where the light is, in the space of the shader, with the distance of the eye as the unit. */
  const middle = half(screen);
  const place = (x: number, y: number, distance: number): Vec => [
    (((x - screen.width / 2) / middle - pose.shift[0]) * distance) / FOCUS,
    (((screen.height / 2 - y) / middle - pose.shift[1]) * distance) / FOCUS,
    1 - distance,
  ];
  const light: Vec = isDay ? [-0.62, 0.95, 1.9] : lamp ? place(lamp.x, lamp.y, 0.58) : place(screen.width / 2 - 0.45 * middle, screen.height / 2 - 0.9 * middle, 0.58);
  /** Where the light throws a point of the formula: on a wall behind it, as in the shader. */
  const wall = isDay ? -0.24 + 0.15 * Math.min(1, pose.spot[2] / 1.4) : -0.75;
  const spread = (wall - light[2]) / -light[2];
  const onWall = spread / (1 - wall);
  const thrownTo = ([x, y]: readonly [number, number]): readonly [number, number] => {
    const at = place(x, y, 1);
    const reach = (middle * FOCUS) / (1 - wall);
    return [
      screen.width / 2 + middle * pose.shift[0] + (light[0] + (at[0] - light[0]) * spread) * reach,
      screen.height / 2 - middle * pose.shift[1] - (light[1] + (at[1] - light[1]) * spread) * reach,
    ];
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
    thrown.fillStyle = isDay ? '#fff' : '#000';
    thrown.fillRect(0, 0, screen.width, screen.height);
    const tones = new Map<string, Path2D>();
    for (const shard of seen) {
      const strength = shard.lit * (0.25 + 0.75 * shard.near);
      if (!isDay && strength < 0.05) continue;
      const tint = tints[shard.level]!;
      const tone = isDay ? css(mix(mix(WHITE, [0.9, 0.925, 0.93], 0.4 + 0.6 * shard.near), mix(WHITE, power(tint, 0.72), 0.8), strength)) : css(tint, strength);
      const [x, y] = thrownTo([shard.x, shard.y]);
      outline(toneOf(tones, tone), { ...shard, x, y, unit: shard.unit * onWall }, 1.05);
    }
    fill(thrown, tones);
    c.imageSmoothingQuality = 'high';
    // A small blur and a wide one, in pixels of the small picture.
    const layers = isDay
      ? ([[0.5 + 0.7 * far, 0.85 - 0.59 * far, 'multiply'], [3, 0.55 - 0.25 * far, 'multiply']] as const)
      : ([[5, 1 - far, 'sky'], [1.2, 0.07 * (1 - far), 'lighter'], [5, 0.09 * (1 - far), 'lighter']] as const);
    for (const [size, alpha, way] of layers) {
      if (alpha === 0) continue;
      blurred.filter = `blur(${size}px)`;
      blurred.clearRect(0, 0, screen.width, screen.height);
      blurred.drawImage(thrown.canvas, 0, 0);
      if (way === 'sky') {
        // The gas shines where the light meets it.
        blurred.filter = 'none';
        blurred.globalCompositeOperation = 'multiply';
        blurred.drawImage(canvas, 0, 0, blurred.canvas.width, blurred.canvas.height);
        blurred.globalCompositeOperation = 'source-over';
      }
      c.globalCompositeOperation = way === 'sky' ? 'lighter' : way;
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
  /** The tone of lit glass close up: the calculation of the shader for the middle of a piece. */
  const closeUp = ({ x, y, distance, slope }: Seen, seed: number, tint: Vec): Vec => {
    const at = place(x, y, distance);
    const away = Math.hypot(light[0] - at[0], light[1] - at[1], light[2] - at[2]);
    const through = 0.5 + (0.5 * (light[2] - at[2])) / away;
    if (isDay) {
      const pane = times(power(tint, 1.05 + 0.35 * seed - 0.15 * slope), 0.92 + 0.3 * through);
      return [0, 1, 2].map(k => pane[k]! + 0.12 * tint[k]! ** 2) as unknown as Vec;
    }
    const near = 1 / (1 + 1.9 * away * away);
    const glow = near / (1 + 0.9 * near);
    const core = (0.52 + 0.48 * through) * 0.9;
    const pale = mix(tint, WHITE, 0.35);
    const own = [0, 1, 2].map(k => {
      const thrown = tint[k]! * (0.16 + (0.42 + 0.62 * glow) * core) + pale[k]! * core ** 6 * glow * 0.34;
      return thrown * (0.78 + 0.44 * seed) * 0.74 + tint[k]! * ((0.26 + 0.2 * seed) * 0.8 + (0.12 + 0.55 * core * core) * heat * 0.35);
    }) as unknown as Vec;
    // The lamp is reflected where it stands in front of the glass.
    const seen = Math.hypot(at[0], at[1], distance);
    const spark = Math.max(0, ((light[0] - at[0]) * at[0] + (light[1] - at[1]) * at[1] + (light[2] - at[2]) * distance) / (away * seen)) ** 38 * (0.35 + 0.9 * glow);
    const shown = power(times(own, 1 / Math.max(1, ...own)), 1 + 0.75 * seed).map((v, k) => v * 1.12 + 0.14 * slope + spark * [1, 0.95, 0.85][k]!) as unknown as Vec;
    const most = Math.max(...shown, 0.001);
    return times(shown, 1 + ((1 - Math.exp(-1.7 * most)) / most - 1) * smooth(0.6, 1.1, most));
  };
  for (const shard of seen) {
    const { lit, near, mark, x, y, unit, level } = shard;
    const [seed, slope] = [step(shard.seed, 0.25), step(shard.slope, 0.4)];
    const [tint, flash] = [tints[level]!, flashes[level]!];
    // Near the words nothing is left of what the page is not about.
    const seam = Math.min(2.6, Math.max(0.6, unit * 0.003));
    const show = near + (1 - near) * (isDay ? 0.42 : 0.3 + 0.55 * lit) * smooth(quiet[2] - 0.02, quiet[2] - 0.2, y / screen.height) * quiet[3];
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
    const deep = power(tint, isDay ? 1.2 + 0.35 * seed - 0.7 * slope : 1.2 * (0.86 + 0.62 * seed - 0.3 * slope));
    const calm = mix(times(deep, isDay ? 1.02 + 0.08 * slope : 0.94 - 0.4 * Math.max(0, -slope) * far + 0.3 * heat), WHITE, (isDay ? 0.05 : 0.3 * Math.max(0, slope) ** 1.5) * far + mark * 0.3);
    if (isFar) {
      draw(css(calm, show), '', 0);
      continue;
    }
    const cut = power(tint, 1 + (seed - 0.5) * 0.7);
    const own = mix(closeUp(shard, seed, mix(cut, [cut[2], cut[0], cut[1]], 0.1 * (((seed * 7.13) % 1) - 0.5) + 0.02).map(v => Math.max(0, v)) as unknown as Vec), calm, far);
    // The light comes in at one of three angles, as if the pieces were cut by hand.
    const angle = 0.4 + Math.floor(seed * 3) * 0.7;
    const [across, down] = [Math.cos(angle) * unit * 0.05, Math.sin(angle) * unit * 0.05];
    const pane = c.createLinearGradient(x - across, y - down, x + across, y + down);
    pane.addColorStop(0, css(mix(own, WHITE, 0.16), show));
    pane.addColorStop(1, css(mix(own, isDay ? flash : ground, isDay ? 0.06 : 0.16), show));
    // By day the sun shines through the glass, so it colours what lies behind it.
    if (isDay) c.globalCompositeOperation = 'multiply';
    draw(pane, css(isDay ? power(tint, 1.9) : mix(times(tint, 0.3), flash, 0.08), show * 0.8 * (1 - far)), 0.95);
    c.globalCompositeOperation = 'source-over';
  }
  fill(c, letters);
  // In Full, bright glass glows over its edges.
  if (isRich && !isDay && thrown && blurred) {
    const tones = new Map<string, Path2D>();
    for (const shard of seen) if (shard.lit > 0.5) outline(toneOf(tones, css(tints[shard.level]!, 0.25 + 0.75 * shard.near)), shard);
    thrown.clearRect(0, 0, screen.width, screen.height);
    fill(thrown, tones);
    c.globalCompositeOperation = 'lighter';
    for (const [size, alpha] of [[1.2, 0.16 + 0.06 * heat], [5, 0.2 + 0.3 * heat]] as const) {
      blurred.filter = `blur(${size}px)`;
      blurred.clearRect(0, 0, screen.width, screen.height);
      blurred.drawImage(thrown.canvas, 0, 0);
      c.globalAlpha = alpha;
      c.drawImage(blurred.canvas, 0, 0, screen.width, screen.height);
    }
    c.globalAlpha = 1;
    c.globalCompositeOperation = 'source-over';
  }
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
