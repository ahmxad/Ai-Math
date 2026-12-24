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
/** Unlit pieces that the page is about stay closer to their letter. The same number as in the shader. */
const TIGHT = 0.22;
/** A texture of 64 by 64: for each shard its place, depth and seed, and 32 rows later the way it drifts. */
export function spread(shards: readonly Shard[]): Float32Array {
  const data = new Float32Array(ROW * ROW * 4);
  const chance = chances(11);
  shards.forEach(({ x, y }, i) => {
    const deep = chance();
    data.set([x, y, 0.74 + deep * 0.56, chance()], i * 4);
    // Most stay near their letter, so that one can guess it. A few are far out.
    const [turn, lift] = [chance() * Math.PI * 2, chance() * 2 - 1];
    const luck = chance();
    const far = luck < 0.88 ? 0.004 + 0.009 * luck : 0.06 + 0.75 * ((luck - 0.88) / 0.12) ** 2.2;
    const flat = Math.sqrt(1 - lift * lift);
    data.set([Math.cos(turn) * flat * far, Math.sin(turn) * flat * far * 1.15, lift * far * 1.3, chance()], (i + ROW * (ROW / 2)) * 4);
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
export function onScreen(home: Float32Array, id: number, lit: number, near: number, { spot, eye, shift, drift }: Pose, screen: Screen) {
  const [h, d] = [id * 4, (id + ROW * (ROW / 2)) * 4];
  const loose = (1 - lit) * drift;
  const most = Math.min(1, loose);
  const deep = 1 + (home[h + 2]! - 1) * (1 - most * 0.35);
  const away = spot[2] * loose * (1 + (TIGHT - 1) * near);
  const x = spot[0] + (home[h]! - spot[0]) * deep + home[d]! * away;
  const y = spot[1] + (home[h + 1]! - spot[1]) * deep + home[d + 1]! * away;
  const distance = eye[2] - (spot[2] * (1 - deep) + home[d + 2]! * away);
  const unit = half(screen);
  const size = deep + (1 - deep) * most * 0.6;
  return {
    x: screen.width / 2 + unit * ((FOCUS * (x - eye[0])) / distance + shift[0]),
    y: screen.height / 2 - unit * ((FOCUS * (y - eye[1])) / distance + shift[1]),
    unit: (unit * FOCUS * size) / distance,
    distance: distance / spot[2],
    loose,
    seed: home[h + 3]!,
  };
}
