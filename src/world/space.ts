/**
 * Where everything hangs. Understanding is standing in the right place: a shard with its place H in the formula hangs at P = A + (H − A) · a, so
 * from the spot A all lit shards line up, at any depth a. Each view (formula, level, unit, lesson) has its own spot, and moving between them is a flight.
 * The shaders do the same calculation; this copy serves the still picture and the finger.
 */
import type { Box, Shard } from './glass.ts';

export type Vec = readonly [number, number, number];
/** How strongly the picture is magnified at distance 1. */
export const FOCUS = 1.9;

export interface Pose {
  /** The spot from which everything lines up. */
  readonly spot: Vec;
  /** Where the eye really is. */
  readonly eye: Vec;
  /** Moves the middle of the view on the screen, in half widths. */
  readonly shift: readonly [number, number];
  /** How far a shard drifts away while it is not lit. */
  readonly drift: number;
  /** 1: what is not lit is a galaxy. 0: it hangs around its letter. */
  readonly galaxy: number;
  /** Turbulence during a flight. */
  readonly storm: number;
}
export interface Screen {
  readonly width: number;
  readonly height: number;
}
/** Half a phone screen, in pixels. On a wide screen the formula does not fill the width. */
export const half = ({ width, height }: Screen) => Math.min(width, height * 0.62) / 2;

/** The same numbers every time, so that a shard is found where it was yesterday. */
function chances(seed: number) {
  let a = seed;
  return () => {
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export const ROW = 64;
/** The light that shapes the letters comes from above, a little from the left. The same as in the shader. */
const SLOPE = [-0.5, 0.86] as const;
/** Unlit pieces that the page is about stay closer to their letter. The same number as in the shader. */
const TIGHT = 0.22;
/** Rows of the texture that `spread` fills. */
export const ROWS = 96;
/** How near other pieces count for the edge of a letter, in units of the formula. About three pieces. */
const EDGE = 0.045;
/** For each shard, how much it lies at the edge of its letter and in which direction: from 0 in the middle to 1. So a letter can catch light as one body. */
export function edges(shards: readonly Shard[]): readonly (readonly [number, number])[] {
  return shards.map(({ x, y }) => {
    let [dx, dy, count] = [0, 0, 0];
    for (const other of shards) {
      const [a, b] = [x - other.x, y - other.y];
      if (a * a + b * b > EDGE * EDGE) continue;
      dx += a;
      dy += b;
      count += 1;
    }
    const strength = 2.2 / (EDGE * count);
    const length = Math.max(1, Math.hypot(dx, dy) * strength);
    return [(dx * strength) / length, (dy * strength) / length];
  });
}
/** A galaxy in the order of the course: the first step is in the middle, the last one far outside. In units of the distance to the eye. */
function galaxyAt(share: number, isOther: boolean, chance: () => number): Vec {
  const wild = () => chance() + chance() + chance() - 1.5;
  const turn = 2 * Math.PI * (0.18 + 1.05 * share ** 0.6) + (isOther ? Math.PI : 0);
  const reach = 0.03 + 0.47 * share ** 0.7;
  const [x, y] = [Math.cos(turn) * reach + 0.06 * wild(), Math.sin(turn) * reach + 0.06 * wild()];
  // The disc is tilted, so its lower half is nearer. A few pieces fly close past the eye.
  const near = chance() < 0.02 ? 0.35 + 0.2 * chance() : 0;
  return [0.95 * x + 0.12 * y, 0.46 * y - 0.16 * x, -0.8 * y + 0.05 * wild() + near];
}
/**
 * A texture of 64 by 96. For each shard its place, depth and seed; 32 rows later the way it drifts; and 32 rows later its place in the galaxy. The last
 * numbers of these two are its place at the edge of the letter.
 */
export function spread(shards: readonly Shard[]): Float32Array {
  const data = new Float32Array(ROW * ROWS * 4);
  const edge = edges(shards);
  const wide = chances(5);
  const chance = chances(11);
  shards.forEach(({ x, y }, i) => {
    const deep = chance();
    data.set([x, y, 0.74 + deep * 0.56, chance()], i * 4);
    // Most stay near their letter, so that one can guess it. A few are far out.
    const [turn, lift] = [chance() * Math.PI * 2, chance() * 2 - 1];
    const luck = chance();
    const far = luck < 0.88 ? 0.004 + 0.009 * luck : 0.06 + 0.75 * ((luck - 0.88) / 0.12) ** 2.2;
    const flat = Math.sqrt(1 - lift * lift);
    data.set([Math.cos(turn) * flat * far, Math.sin(turn) * flat * far * 1.15, lift * far * 1.3, edge[i]![0]], (i + ROW * 32) * 4);
    data.set([...galaxyAt(i / shards.length, i % 2 === 1, wide), edge[i]![1]], (i + ROW * 64) * 4);
    chance();
  });
  return data;
}

/** The spot from which a box fills a part of the screen, given in pixels. */
export function standFor(box: Box, frame: { readonly left: number; readonly top: number; readonly width: number; readonly height: number }, screen: Screen) {
  const unit = half(screen);
  const scale = Math.min(frame.width / unit / box.width, frame.height / unit / box.height);
  return {
    spot: [box.x, box.y, FOCUS / scale] as Vec,
    shift: [(frame.left + frame.width / 2 - screen.width / 2) / unit, (screen.height / 2 - frame.top - frame.height / 2) / unit] as const,
  };
}

/** Where a shard is on the screen, in pixels, and how large one unit of the formula is there. */
export function onScreen(home: Float32Array, id: number, lit: number, near: number, { spot, eye, shift, drift, galaxy }: Pose, screen: Screen) {
  const [h, d, g] = [id * 4, (id + ROW * 32) * 4, (id + ROW * 64) * 4];
  // They leave one after the other.
  const gone = Math.min(1, Math.max(0, galaxy * 2 - home[h + 3]!)) * (1 - lit);
  const far = gone * gone * (3 - 2 * gone);
  const between = (at: number, k: 0 | 1 | 2) => at + ((k === 2 ? 0 : spot[k]) + home[g + k]! * spot[2] - at) * far;
  const loose = (1 - lit) * drift;
  const most = Math.min(1, loose);
  const deep = 1 + (home[h + 2]! - 1) * (1 - most * 0.35);
  const away = spot[2] * loose * (1 + (TIGHT - 1) * near);
  const x = between(spot[0] + (home[h]! - spot[0]) * deep + home[d]! * away, 0);
  const y = between(spot[1] + (home[h + 1]! - spot[1]) * deep + home[d + 1]! * away, 1);
  const distance = eye[2] - between(spot[2] * (1 - deep) + home[d + 2]! * away, 2);
  const unit = half(screen);
  const size = deep + (1 - deep) * most * 0.6;
  return {
    x: screen.width / 2 + unit * ((FOCUS * (x - eye[0])) / distance + shift[0]),
    y: screen.height / 2 - unit * ((FOCUS * (y - eye[1])) / distance + shift[1]),
    unit: (unit * FOCUS * size) / distance,
    distance: distance / spot[2],
    loose,
    seed: home[h + 3]!,
    /** From -1 to 1: how much the edge of the letter here faces the light from above. */
    slope: home[d + 3]! * SLOPE[0] + home[g + 3]! * SLOPE[1],
  };
}
