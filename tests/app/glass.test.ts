import { readFileSync } from 'node:fs';
import { expect, test } from 'vitest';
import type { Lesson } from '../../src/contracts/curriculum.ts';
import { curriculum } from '../../src/services/content.ts';
import { Pace } from '../../src/services/graphics.ts';
import { boxOf, placesOf, readGlass } from '../../src/world/glass.ts';
import { onScreen, spread, standFor } from '../../src/world/space.ts';

const file = readFileSync('src/assets/glass.bin');
const glass = readGlass(file.buffer.slice(file.byteOffset, file.byteOffset + file.byteLength));
const lessons = import.meta.glob<Lesson>('../../src/content/lessons/**/*.json', { eager: true, import: 'default' });

test('there is one piece of glass for each step of the course, in the same order', () => {
  const steps = new Map(Object.values(lessons).map(lesson => [lesson.id, lesson.steps.length]));
  expect(glass.counts).toEqual(curriculum.map.parts.flatMap(({ lessonIds }) => lessonIds.map(id => steps.get(id))));
  expect(glass.shards).toHaveLength(glass.counts.reduce((a, b) => a + b, 0));
});

test('a shard is found again by the lesson and the step it stands for', () => {
  const places = placesOf(curriculum.map, glass.counts);
  for (const { id } of curriculum.lessons) {
    const { from, to } = places.lesson(id);
    expect(places.at(from)).toEqual({ lessonId: id, step: 0 });
    expect(places.at(to - 1)).toEqual({ lessonId: id, step: to - from - 1 });
  }
});

test('from the right spot, lit glass at any depth stands exactly at its place in the formula', () => {
  const run = placesOf(curriculum.map, glass.counts).lesson(curriculum.lessons[60]!.id);
  const [home, screen] = [spread(glass.shards), { width: 390, height: 844 }];
  const { spot, shift } = standFor(boxOf(glass.shards, run), { left: 40, top: 80, width: 300, height: 200 }, screen);
  // Also on the first day, when everything that is not lit is a galaxy.
  const seen = (id: number) => onScreen(home, id, 1, 1, { spot, eye: spot, shift, drift: 1, galaxy: 1, storm: 0 }, screen);
  const [a, b, c] = [run.from, run.from + 1, run.to - 1].map(id => ({ ...seen(id), shard: glass.shards[id]! }));
  // Distances on the screen have the same ratio as in the formula, although the three hang at different depths.
  const ratio = (one: typeof a, two: typeof a) => (one!.x - two!.x) / (one!.shard.x - two!.shard.x);
  expect(ratio(a, c)).toBeCloseTo(ratio(b, c), 3);
  for (const { x, y } of [a!, b!, c!]) {
    expect(x).toBeGreaterThan(39);
    expect(x).toBeLessThan(341);
    expect(y).toBeGreaterThan(79);
    expect(y).toBeLessThan(281);
  }
});

test('the galaxy has the order of the course: the first step in the middle, the last far outside', () => {
  const [home, screen] = [spread(glass.shards), { width: 390, height: 844 }];
  const { spot, shift } = standFor(boxOf(glass.shards, { from: 0, to: glass.shards.length }), { left: 20, top: 80, width: 350, height: 280 }, screen);
  const away = (from: number, to: number) => {
    const all = Array.from({ length: to - from }, (_, i) => onScreen(home, from + i, 0, 1, { spot, eye: spot, shift, drift: 1, galaxy: 1, storm: 0 }, screen)).map(({ x, y }) => Math.hypot(x - 195, y - 220));
    return all.reduce((sum, one) => sum + one, 0) / all.length;
  };
  expect(away(0, 100)).toBeLessThan(60);
  expect(away(1700, 1840)).toBeGreaterThan(2 * away(0, 100));
});

const run = <T,>(times: number, look: () => T | null) => Array.from({ length: times }, look).filter(Boolean);

test('automatic goes up once on a fast device, and never again after it had to go down', () => {
  const pace = new Pace(false);
  expect(run(36, () => pace.simple(true))).toEqual(['up']);
  expect(run(300, () => pace.full(16.7))).toEqual([]);
  // One short pause is not a slow device.
  expect(run(30, () => pace.full(40)).length + run(120, () => pace.full(16.7)).length).toBeLessThanOrEqual(1);
  expect(run(60, () => pace.full(45))).toContain('down');
  pace.fail();
  expect(run(500, () => pace.simple(true))).toEqual([]);
});

test('automatic stays simple on a device that is late too often', () => {
  const pace = new Pace(false);
  let frame = 0;
  expect(run(360, () => pace.simple(frame++ % 6 !== 0))).toEqual([]);
});
