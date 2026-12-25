/** The shards of the formula, one for each step of the course. Written by scripts/make-glass.ts, which explains the file. */
import type { CourseMap, CoursePart, LessonId } from '../contracts/curriculum.ts';
import url from '../assets/glass.bin?url';

export interface Shard {
  /** From −1 to 1 across the formula; y points up. */
  readonly x: number;
  readonly y: number;
  /** Corners around that point: x, y, x, y, … */
  readonly corners: Float32Array;
}
/** A run of shards that belong together, `from` included and `to` not. */
export interface Run {
  readonly from: number;
  readonly to: number;
}
export interface Box {
  readonly x: number;
  readonly y: number;
  readonly width: number;
  readonly height: number;
}

const HALF = 1500;
const MIDDLE = 1350;

export interface Glass {
  readonly shards: readonly Shard[];
  /** Steps of each lesson, in the order of the course. */
  readonly counts: readonly number[];
}

export function readGlass(file: ArrayBuffer): Glass {
  const view = new DataView(file);
  const lessons = view.getUint8(0);
  const counts = Array.from({ length: lessons }, (_, index) => view.getUint8(1 + index));
  const shards: Shard[] = [];
  for (let at = 1 + lessons; at < file.byteLength; ) {
    const [x, y, corners] = [view.getUint16(at, true), view.getUint16(at + 2, true), view.getUint8(at + 4)];
    shards.push({
      x: (x - HALF) / HALF,
      y: (MIDDLE - y) / HALF,
      corners: Float32Array.from({ length: corners * 2 }, (_, i) => (view.getInt8(at + 5 + i) / HALF) * (i % 2 ? -1 : 1)),
    });
    at += 5 + corners * 2;
  }
  return { shards, counts };
}

let glass: Promise<Glass> | undefined;
/** Loaded once. A failed load is tried again at the next call. */
export const loadGlass = (): Promise<Glass> =>
  (glass ??= fetch(url)
    .then(answer => (answer.ok ? answer.arrayBuffer() : Promise.reject(new Error(`glass: ${answer.status}`))))
    .then(readGlass)
    .catch(error => {
      glass = undefined;
      throw error;
    }));

/** Where the shards of each lesson and unit are. */
export interface Places {
  readonly lesson: (id: LessonId) => Run;
  readonly part: (part: Pick<CoursePart, 'lessonIds'>) => Run;
  readonly level: (unitId: CoursePart['unitId']) => Run;
  /** The lesson and the step that a shard stands for. */
  readonly at: (shard: number) => { readonly lessonId: LessonId; readonly step: number };
}
export function placesOf({ parts }: Pick<CourseMap, 'parts'>, counts: readonly number[]): Places {
  const runs = new Map<LessonId, Run>();
  let from = 0;
  parts.flatMap(({ lessonIds }) => lessonIds).forEach((id, index) => runs.set(id, { from, to: (from += counts[index] ?? 0) }));
  const lesson = (id: LessonId) => runs.get(id) ?? { from: 0, to: 0 };
  const part: Places['part'] = ({ lessonIds }) => ({ from: lesson(lessonIds[0]).from, to: lesson(lessonIds.at(-1)!).to });
  return {
    lesson,
    part,
    level(unitId) {
      const own = parts.filter(candidate => candidate.unitId === unitId);
      return own.length ? { from: part(own[0]!).from, to: part(own.at(-1)!).to } : { from: 0, to: 0 };
    },
    at(shard) {
      const [lessonId, run] = [...runs].find(([, { to }]) => shard < to) ?? [...runs].at(-1)!;
      return { lessonId, step: shard - run.from };
    },
  };
}

/** The smallest box around some shards. */
export function boxOf(shards: readonly Shard[], { from, to }: Run, isIn: (id: number) => boolean = () => true): Box {
  let [left, right, low, high] = [Infinity, -Infinity, Infinity, -Infinity];
  for (let id = from; id < to; id++) {
    if (!isIn(id)) continue;
    const { x, y, corners } = shards[id]!;
    for (let i = 0; i < corners.length; i += 2) {
      left = Math.min(left, x + corners[i]!);
      right = Math.max(right, x + corners[i]!);
      low = Math.min(low, y + corners[i + 1]!);
      high = Math.max(high, y + corners[i + 1]!);
    }
  }
  return { x: (left + right) / 2, y: (low + high) / 2, width: right - left, height: high - low };
}
