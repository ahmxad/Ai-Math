/**
 * Cuts the formula of the Attention paper into one shard of glass for each step of the course: npx tsx scripts/make-glass.ts [picture.png]
 * Writes src/assets/glass.bin. Run it again when a lesson gets or loses a step; a test compares the two.
 *
 * Each level owns the part of the formula that it teaches. Inside it, units, lessons and steps get neighbouring shards.
 * File: number of lessons (u8), steps of each lesson (u8), then for each step x and y (u16), number of corners (u8), corners (i8, i8)
 * around that point. One unit is 1/3000 of the width of the formula.
 */
import { globSync, readFileSync, writeFileSync } from 'node:fs';
import { chromium } from '@playwright/test';
import type { CourseMap, Lesson } from '../src/contracts/curriculum.ts';

const read = (path: string) => JSON.parse(readFileSync(path, 'utf8'));
const steps = new Map(globSync('src/content/lessons/**/*.json').map(path => read(path) as Lesson).map(({ id, steps }) => [id, steps.length]));
const { parts } = read('src/content/course-map.json') as CourseMap;
/** Steps by level, unit and lesson. */
const tree = [...new Set(parts.map(({ unitId }) => unitId))].map(level =>
  parts.filter(({ unitId }) => unitId === level).map(({ lessonIds }) => lessonIds.map(id => steps.get(id)!)),
);
const font = (name: string) => `data:font/woff2;base64,${readFileSync(`node_modules/katex/dist/fonts/${name}.woff2`).toString('base64')}`;

const browser = await chromium.launch({ channel: 'chromium' });
const page = await browser.newPage();
await page.setContent(`<style>@font-face{font-family:Main;src:url(${font('KaTeX_Main-Regular')})}@font-face{font-family:Math;src:url(${font('KaTeX_Math-Italic')})}</style>`);
// tsx keeps the names of functions with a helper that the page does not have.
await page.evaluate('globalThis.__name = f => f');
const { pieces, picture } = await page.evaluate(async tree => {
  await Promise.all([document.fonts.load('40px Main'), document.fonts.load('40px Math')]);
  const WIDTH = 3000;
  const HEIGHT = 2700;
  let seed = 7;
  const chance = () => {
    seed = (seed + 0x6d2b79f5) | 0;
    let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
  const canvas = document.createElement('canvas');
  canvas.width = WIDTH;
  canvas.height = HEIGHT;
  const c = canvas.getContext('2d', { willReadFrequently: true })!;
  const put = (text: string, x: number, y: number, family: string, size: number, fat: number) => {
    c.font = `${size}px ${family}`;
    c.lineWidth = fat;
    c.fillText(text, x, y);
    c.strokeText(text, x, y);
  };
  const line = (fat: number, ...points: (readonly [number, number])[]) => {
    c.lineWidth = fat;
    c.beginPath();
    points.forEach(([x, y], i) => (i ? c.lineTo(x, y) : c.moveTo(x, y)));
    c.stroke();
  };
  const word = 858;
  c.font = `${word}px Main`;
  const [soft, all] = [c.measureText('soft').width, c.measureText('softmax').width];
  const gap = 44;
  const left = (WIDTH - all - gap) / 2;
  const draw: (() => void)[] = [
    // Numbers: the fraction bar and the root.
    () => {
      c.fillRect(440, 1715, 1500, 70);
      line(66, [650, 2260], [765, 2200], [915, 2580], [1090, 1930], [1880, 1930]);
    },
    // Functions: the brackets, where something goes in.
    () => {
      for (const side of [1, -1]) {
        c.lineWidth = 82;
        c.beginPath();
        c.ellipse(side > 0 ? 500 : 1865, 1790, 370, 960, 0, side > 0 ? 2.24 : -0.9, side > 0 ? 4.04 : 0.9);
        c.stroke();
      }
    },
    // Vectors and matrices: a table that is turned.
    () => {
      put('K', 1085, 1600, 'Math', 780, 40);
      put('T', 1745, 1290, 'Main', 340, 26);
    },
    // Chance: how far the scores spread. Their variance is d with the index k.
    () => {
      put('d', 1130, 2540, 'Math', 720, 40);
      put('k', 1525, 2630, 'Math', 380, 30);
    },
    // Change: the highest and the lowest place.
    () => put('max', left + soft + gap, 690, 'Main', word, 24),
    // Learning: scores become chances.
    () => put('soft', left, 690, 'Main', word, 24),
    // Attention: what a word looks for.
    () => put('Q', 435, 1555, 'Math', 760, 40),
    // Papers: the last letter.
    () => put('V', 2315, 2120, 'Math', 870, 44),
  ];
  type Point = readonly [number, number];
  interface Piece {
    readonly x: number;
    readonly y: number;
    readonly corners: readonly Point[];
    readonly area: number;
  }

  /** Voronoi cells in a stretched space, so that they look like splinters and not like tiles. */
  function cut(count: number, paint: () => void, turn: number): Piece[] {
    c.clearRect(0, 0, WIDTH, HEIGHT);
    c.fillStyle = c.strokeStyle = '#fff';
    c.lineJoin = 'round';
    paint();
    const { data } = c.getImageData(0, 0, WIDTH, HEIGHT);
    const filled: number[] = [];
    for (let i = 0; i < WIDTH * HEIGHT; i++) if (data[i * 4 + 3]! > 127) filled.push(i);
    const [cos, sin, long] = [Math.cos(turn), Math.sin(turn), 1.55];
    const u = (i: number) => ((i % WIDTH) * cos + Math.floor(i / WIDTH) * sin) / long;
    const v = (i: number) => (Math.floor(i / WIDTH) * cos - (i % WIDTH) * sin) * long;
    const gap = Math.sqrt(filled.length / count);
    let seeds = Array.from({ length: count }, (_, n) => {
      const i = filled[Math.floor(((n + chance()) / count) * filled.length)]!;
      return [u(i), v(i)] as const;
    });
    const owner = new Int32Array(WIDTH * HEIGHT).fill(-1);
    const ROUNDS = 5;
    for (let round = 0; round < ROUNDS; round++) {
      const grid = new Map<string, number[]>();
      seeds.forEach(([a, b], n) => {
        const key = `${Math.floor(a / gap)},${Math.floor(b / gap)}`;
        grid.set(key, [...(grid.get(key) ?? []), n]);
      });
      const sum = new Float64Array(count * 3);
      const isLast = round === ROUNDS - 1;
      const near = new Map<string, number[]>();
      for (let f = 0; f < filled.length; f += isLast ? 1 : 7) {
        const i = filled[f]!;
        const [a, b] = [u(i), v(i)];
        const [ga, gb] = [Math.floor(a / gap), Math.floor(b / gap)];
        const key = `${ga},${gb}`;
        let close = near.get(key);
        if (!close) {
          close = [];
          for (let reach = 2; close.length < 3 && reach < 40; reach *= 2) {
            close = [];
            for (let q = -reach; q <= reach; q++) for (let p = -reach; p <= reach; p++) close.push(...(grid.get(`${ga + p},${gb + q}`) ?? []));
          }
          near.set(key, close);
        }
        let best = -1;
        let least = Infinity;
        for (const n of close) {
          const d = (seeds[n]![0] - a) ** 2 + (seeds[n]![1] - b) ** 2;
          if (d < least) [least, best] = [d, n];
        }
        owner[i] = best;
        sum[best * 3]! += a;
        sum[best * 3 + 1]! += b;
        sum[best * 3 + 2]! += 1;
      }
      // Half of the way only: even cells would look like a floor.
      if (!isLast) seeds = seeds.map(([a, b], n) => (sum[n * 3 + 2] ? [a + (sum[n * 3]! / sum[n * 3 + 2]! - a) * 0.75, b + (sum[n * 3 + 1]! / sum[n * 3 + 2]! - b) * 0.75] : [a, b]));
    }
    // A cell can have parts on two strokes. Each lost part goes to a neighbour.
    for (let again = 0; again < 3; again++) {
      const seen = new Uint8Array(WIDTH * HEIGHT);
      const largest = new Map<number, number[]>();
      const lost: number[][] = [];
      for (const start of filled) {
        if (seen[start]) continue;
        const own = owner[start]!;
        const part = [start];
        seen[start] = 1;
        for (let at = 0; at < part.length; at++) for (const next of [part[at]! - 1, part[at]! + 1, part[at]! - WIDTH, part[at]! + WIDTH]) if (!seen[next] && owner[next] === own) (seen[next] = 1), part.push(next);
        const best = largest.get(own);
        if (!best || part.length > best.length) {
          largest.set(own, part);
          if (best) lost.push(best);
        } else lost.push(part);
      }
      for (const part of lost) {
        const own = owner[part[0]!]!;
        const next = part.flatMap(i => [i - 1, i + 1, i - WIDTH, i + WIDTH]).map(i => owner[i]!).find(other => other >= 0 && other !== own);
        for (const i of part) owner[i] = next ?? -1;
      }
    }
    // The outline of each cell: the edges between its pixels and the others, put in a row.
    const edges = Array.from({ length: count }, () => new Map<number, number>());
    const at = (x: number, y: number) => y * (WIDTH + 1) + x;
    for (const i of filled) {
      const n = owner[i]!;
      if (n < 0) continue;
      const [x, y] = [i % WIDTH, Math.floor(i / WIDTH)];
      if (owner[i - WIDTH] !== n) edges[n]!.set(at(x, y), at(x + 1, y));
      if (owner[i + 1] !== n) edges[n]!.set(at(x + 1, y), at(x + 1, y + 1));
      if (owner[i + WIDTH] !== n) edges[n]!.set(at(x + 1, y + 1), at(x, y + 1));
      if (owner[i - 1] !== n) edges[n]!.set(at(x, y + 1), at(x, y));
    }
    return edges.map((own, n) => {
      let loop: Point[] = [];
      while (own.size) {
        const found: Point[] = [];
        let next = own.keys().next().value;
        while (next !== undefined && own.has(next)) {
          found.push([next % (WIDTH + 1), Math.floor(next / (WIDTH + 1))]);
          const to = own.get(next)!;
          own.delete(next);
          next = to;
        }
        if (found.length > loop.length) loop = found;
      }
      if (loop.length < 8) throw new Error(`Piece ${n} of ${count} is empty`);
      const simple = (points: readonly Point[], most: number): readonly Point[] => {
        const [a, b] = [points[0]!, points.at(-1)!];
        const length = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1;
        let far = 0;
        let where = 0;
        points.forEach(([x, y], i) => {
          const d = Math.abs((b[0] - a[0]) * (a[1] - y) - (a[0] - x) * (b[1] - a[1])) / length;
          if (d > far) [far, where] = [d, i];
        });
        return far > most ? [...simple(points.slice(0, where + 1), most).slice(0, -1), ...simple(points.slice(where), most)] : [a, b];
      };
      // Two corners that are far apart come first, because a closed line has no ends.
      const second = loop.reduce((best, [x, y], i) => (Math.hypot(x - loop[0]![0], y - loop[0]![1]) > Math.hypot(loop[best]![0] - loop[0]![0], loop[best]![1] - loop[0]![1]) ? i : best), 0);
      let corners: Point[] = [];
      for (let most = 2.5; most < 40; most *= 1.3) {
        corners = [...simple(loop.slice(0, second + 1), most).slice(0, -1), ...simple([...loop.slice(second), loop[0]!], most).slice(0, -1)];
        if (corners.length <= 12) break;
      }
      let [area, x, y] = [0, 0, 0];
      corners.forEach(([ax, ay], i) => {
        const [bx, by] = corners[(i + 1) % corners.length]!;
        const cross = ax * by - bx * ay;
        area += cross / 2;
        x += ((ax + bx) * cross) / 6;
        y += ((ay + by) * cross) / 6;
      });
      return { x: x / area, y: y / area, area, corners: corners.map(([px, py]): Point => [px - x / area, py - y / area]) };
    });
  }

  /** Gives neighbours to things that belong together: halves the group along its longer side, again and again. */
  type Group = number | readonly Group[];
  const sizeOf = (group: Group): number => (typeof group === 'number' ? group : group.reduce<number>((sum, part) => sum + sizeOf(part), 0));
  function share(pieces: readonly Piece[], group: Group): Piece[] {
    const along = (axis: 'x' | 'y') => Math.max(...pieces.map(piece => piece[axis])) - Math.min(...pieces.map(piece => piece[axis]));
    const axis = along('x') >= along('y') ? 'x' : 'y';
    const sorted = [...pieces].sort((a, b) => a[axis] - b[axis]);
    if (typeof group === 'number') return sorted;
    if (group.length === 1) return share(sorted, group[0]!);
    const half = Math.ceil(group.length / 2);
    const [first, second] = [group.slice(0, half), group.slice(half)];
    const border = sizeOf(first);
    return [...share(sorted.slice(0, border), first), ...share(sorted.slice(border), second)];
  }
  const TURNS = [0.35, 1.1, -0.6, 0.9, -1.0, 0.5, -0.35, 1.25];
  const cuts = tree.map((level, i) => share(cut(sizeOf(level), draw[i]!, TURNS[i]!), level));
  console.log(cuts.map(level => Math.round(level.reduce((sum, { area }) => sum + area, 0) / level.length)).join());
  // A picture to look at. Neighbouring lessons have different greys.
  c.fillStyle = '#111';
  c.fillRect(0, 0, WIDTH, HEIGHT);
  cuts.forEach((level, l) => {
    const lessons = tree[l]!.flat().flatMap((count, lesson) => Array.from({ length: count }, () => lesson));
    level.forEach(({ x, y, corners }, i) => {
      c.fillStyle = `hsl(${l * 45} ${40 + (lessons[i]! % 2) * 50}% ${45 + (lessons[i]! % 3) * 15}%)`;
      c.beginPath();
      for (const [a, b] of corners) c.lineTo(x + a * 0.94, y + b * 0.94);
      c.fill();
    });
  });
  return { pieces: cuts.flat(), picture: canvas.toDataURL('image/png') };
}, tree);
await browser.close();

const bytes: number[] = [];
const lessons = tree.flat(2);
bytes.push(lessons.length, ...lessons);
for (const { x, y, corners } of pieces) {
  bytes.push(Math.round(x) & 255, Math.round(x) >> 8, Math.round(y) & 255, Math.round(y) >> 8, corners.length);
  for (const value of corners.flat()) {
    if (Math.abs(value) > 127) throw new Error(`A shard at ${x}, ${y} is too long: ${value}`);
    bytes.push(Math.round(value) & 255);
  }
}
writeFileSync('src/assets/glass.bin', Uint8Array.from(bytes));
if (process.argv[2]) writeFileSync(process.argv[2], Buffer.from(picture.split(',')[1]!, 'base64'));
const areas = tree.map((level, i) => {
  const start = tree.slice(0, i).flat(2).reduce((sum, count) => sum + count, 0);
  const own = pieces.slice(start, start + level.flat().reduce((sum, count) => sum + count, 0));
  return `${own.length} × ${Math.round(own.reduce((sum, { area }) => sum + area, 0) / own.length)}`;
});
console.log(`${pieces.length} shards, ${bytes.length} bytes. Shards and mean area by level: ${areas.join(', ')}`);
