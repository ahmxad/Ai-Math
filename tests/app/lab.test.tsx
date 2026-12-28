import { readFileSync } from 'node:fs';
import { flush } from 'solid-js';
import { expect, test, vi } from 'vitest';
import type { MiniToken } from '../../src/contracts/curriculum.ts';
import { applied, areaOf, bell, chancesOf, cubic, cubicSlope, descent, draws, DROPS, firstValues, GROUPS, INSTRUMENTS, inside, MOST_DROPS, sentenceOf, shadow, shares, table, valley, valleySlope, withText, wordShares } from '../../src/services/lab.ts';
import type { Values } from '../../src/services/math.ts';
import { TOKENS, traceMini } from '../../src/services/mini-transformer.ts';
import { click, renderApp, text } from './render-app.tsx';

const sum = (numbers: readonly number[]) => numbers.reduce((all, one) => all + one, 0);
const slopeOf = (f: (x: number) => number, x: number) => (f(x + 1e-5) - f(x - 1e-5)) / 2e-5;

test('the shadow of u lies on v, and its length times the length of v is the dot product', () => {
  for (const values of [{ ux: 1.5, uy: 3.5, vx: 4, vy: 1 }, { ux: -5, uy: 2, vx: 3, vy: 3 }, { ux: 2, uy: -4, vx: -2, vy: -1 }]) {
    const { score, length, x, y } = shadow(values);
    expect(score).toBeCloseTo(values.ux * values.vx + values.uy * values.vy, 10);
    expect(length * Math.hypot(values.vx, values.vy)).toBeCloseTo(score, 10);
    expect(x * values.vy - y * values.vx).toBeCloseTo(0, 10);
    // The light falls straight down on v.
    expect((values.ux - x) * values.vx + (values.uy - y) * values.vy).toBeCloseTo(0, 10);
  }
  expect(shadow({ ux: 2, uy: 1, vx: 0, vy: 0 })).toEqual({ score: 0, length: 0, x: 0, y: 0 });
});

test('a matrix moves the grid and its areas', () => {
  const values = { a: 1.5, b: -0.5, c: 0.5, d: 1.5, move: 1 };
  expect(applied(table(values), 2, 1)).toEqual([2.5, 2.5]);
  expect(areaOf(table(values))).toBeCloseTo(2.5, 10);
  expect(table({ ...values, move: 0 })).toEqual([[1, -0], [0, 1]]);
});

test('the slopes belong to the curves', () => {
  for (const x of [-2.6, -1, 0, 0.7, 2.2]) {
    expect(cubicSlope(x)).toBeCloseTo(slopeOf(cubic, x), 5);
    expect(valleySlope(x)).toBeCloseTo(slopeOf(valley, x), 5);
  }
});

test('gradient descent rests in a valley, and jumps away when the learning rate is too large', () => {
  const small = descent({ start: 3, rate: 0.1 });
  expect(small.end).toBe('rests');
  expect(small.path[1]).toBeCloseTo(3 - 0.1 * 7.75, 10);
  expect(small.path.at(-1)).toBeCloseTo(1.93, 1);
  const other = descent({ start: -3, rate: 0.1 });
  expect(valley(other.path.at(-1)!)).toBeLessThan(valley(small.path.at(-1)!));
  expect(descent({ start: 3, rate: 1 })).toMatchObject({ end: 'gone', path: [3, -4.75] });
  for (let start = -3.2; start <= 3.2; start += 0.1) for (let rate = 0.05; rate <= 1.2; rate += 0.05) expect(descent({ start, rate }).path.every(Number.isFinite)).toBe(true);
});

test('the bell has the area 1, and 68 % of it lie within one standard deviation', () => {
  const area = (from: number, to: number) => sum(Array.from({ length: 4000 }, (_, k) => bell(from + ((k + 0.5) * (to - from)) / 4000, 1, 1.5) * ((to - from) / 4000)));
  expect(area(-14, 16)).toBeCloseTo(1, 4);
  expect(area(-0.5, 2.5)).toBeCloseTo(0.6827, 4);
  // Random numbers: many rounds together come close to it, and two rounds differ.
  const rounds = Array.from({ length: 200 }, (_, seed) => inside(draws(seed + 1)));
  expect(sum(rounds) / (200 * DROPS)).toBeCloseTo(0.6827, 1);
  expect(new Set(rounds).size).toBeGreaterThan(5);
  const all = Array.from({ length: 200 }, (_, seed) => draws(seed + 1)).flat();
  expect(sum(all) / all.length).toBeCloseTo(0, 1);
  expect(sum(all.map(z => z * z)) / all.length).toBeCloseTo(1, 1);
});

test('softmax gives shares of a whole, also for extreme settings', () => {
  // e³ / (e³ + e² + e + 1)
  expect(shares([3, 2, 1, 0], 1)[0]).toBeCloseTo(0.6439, 4);
  for (const temperature of [0.25, 1, 5]) {
    const all = shares([5, 2, 1, 0], temperature);
    expect(sum(all)).toBeCloseTo(1, 10);
    expect(all.every(share => share > 0 && share < 1)).toBe(true);
  }
  // Colder is sharper.
  expect(shares([3, 2, 1, 0], 0.25)[0]).toBeGreaterThan(shares([3, 2, 1, 0], 5)[0]!);
});

test('the shares of every word add up to 1', () => {
  for (const ending of [0, 1]) {
    const words = sentenceOf({ ending });
    words.forEach((_, word) => {
      expect(wordShares({ word, ending })).toHaveLength(words.length);
      expect(sum(wordShares({ word, ending }))).toBeCloseTo(1, 10);
    });
    // The last word decides what “they” means.
    const they = wordShares({ word: 4, ending });
    expect(words[they.indexOf(Math.max(...they))]).toBe(ending === 0 ? 'Cats' : 'sofas');
  }
});

test('the mini transformer continues a text until its sentence ends', () => {
  let written: MiniToken[] = ['Mia'];
  while (chancesOf(written)) {
    const chances = chancesOf(written)!;
    expect(sum(chances)).toBeCloseTo(1, 10);
    written = [...written, TOKENS[chances.indexOf(Math.max(...chances))]!];
  }
  expect(written.join(' ')).toBe('Mia helps Tom .');
});

test('each instrument leads to a lesson of the course', () => {
  const { needs } = JSON.parse(readFileSync('src/content/course-map.json', 'utf8'));
  expect(Object.keys(needs)).toEqual(expect.arrayContaining(INSTRUMENTS.map(({ lessonId }) => lessonId)));
});

test('the Lab shows all instruments', () => {
  renderApp('/lab');
  expect([...document.querySelectorAll('main li')].map(item => item.textContent)).toEqual(INSTRUMENTS.map(({ name, line }) => name + line));
  expect(GROUPS.flatMap(({ ids }) => ids)).toEqual(INSTRUMENTS.map(({ id }) => id));
  click('Slopes');
  expect(text('h1')).toBe('Slopes');
  click('Back to Lab');
  expect(text('h1')).toBe('Lab');
});

for (const instrument of INSTRUMENTS) {
  test(`${instrument.name} can be moved to every end of its range without a finger`, () => {
    renderApp(`/lab/${instrument.id}`);
    expect(text('h1')).toBe(instrument.name);
    const isSound = () => expect(document.body.innerHTML).not.toMatch(/NaN|Infinity|undefined/);
    isSound();
    if (instrument.parts.length > 0 && !document.querySelector('[aria-label="Exact numbers"]')) click('Numbers');
    const steppers = [...document.querySelectorAll<HTMLButtonElement>('[aria-label="Exact numbers"] button')];
    expect(steppers).toHaveLength(instrument.parts.length * 2);
    for (const button of steppers.toReversed()) {
      for (let press = 0; press < 40 && button.getAttribute('aria-disabled') !== 'true'; press++) {
        button.click();
        flush();
        isSound();
      }
      expect(button.getAttribute('aria-disabled')).toBe('true');
    }
    for (const slider of document.querySelectorAll<HTMLInputElement>('input[type=range]')) {
      for (const value of [slider.min, slider.max]) {
        slider.value = value;
        slider.dispatchEvent(new InputEvent('input', { bubbles: true }));
        flush();
        isSound();
      }
    }
  });
  test(`${instrument.name} says what it is, gives a task and names its parts`, () => {
    renderApp(`/lab/${instrument.id}`);
    const about = document.querySelector('[aria-label="Explanation"]')!;
    expect([...about.querySelectorAll('h2')].map(title => title.textContent)).toEqual(['What it is', 'Try this', 'Where AI uses it', 'Parts of the picture']);
    // They have to fit the same place on a phone.
    for (const words of [instrument.what, instrument.task, instrument.use]) expect(words.replaceAll('$', '').length).toBeLessThanOrEqual(130);
    for (const { name, text: words } of instrument.names) {
      expect(words.replaceAll('$', '').length, name).toBeLessThanOrEqual(140);
      [...about.querySelectorAll<HTMLButtonElement>('ul button')].find(button => button.textContent === name)!.click();
      flush();
      expect(text('[data-testid="lab-part"]')).toContain(`${name}.`);
    }
    // Whatever the drawing can be asked about has a name, and every name can be found.
    const drawn = new Set([...document.querySelectorAll('[data-part]')].map(part => part.getAttribute('data-part')));
    const known = new Set(instrument.names.map(({ id }) => id));
    expect([...drawn].filter(id => !known.has(id!))).toEqual([]);
    // These appear only after a move or a Play, and the learning rate is set below the picture.
    const later = ['start', 'place', 'move', 'ball', 'rate'];
    expect([...known].filter(id => !drawn.has(id) && !later.includes(id))).toEqual([]);
  });
  test(`${instrument.name} says at most two short sentences`, () => {
    for (const values of [firstValues(instrument), ...(instrument.demo ?? []).map(state => ({ ...firstValues(instrument), ...state }))]) {
      const [result, about] = instrument.says(values);
      expect(result.length).toBeLessThan(80);
      expect(about.replace(/\$[^$]*\$/g, 'x').length).toBeLessThan(100);
    }
  });
}

test('the two heads of the mini transformer look where their explanations say', () => {
  const kinds = { Mia: 'name', Tom: 'name', calls: 'verb', helps: 'verb' } as const;
  const words = Object.keys(kinds) as (keyof typeof kinds)[];
  for (const text of words.flatMap(a => words.flatMap(b => words.map(c => [a, b, c])))) {
    const { a1, a2 } = traceMini(text);
    for (const [place, word] of text.entries()) {
      const [first, second] = [a1.rows[place]!, a2.rows[place]!];
      const others = text.slice(0, place + 1).map(other => kinds[other] !== kinds[word]);
      if (others.includes(true)) expect(others[first.indexOf(Math.max(...first))], `${text.join(' ')}, ${word}`).toBe(true);
      expect(second.indexOf(Math.max(...second)), `${text.join(' ')}, ${word}`).toBe(0);
    }
  }
});

test('the way to the next instrument goes through all of them', () => {
  renderApp('/lab/vectors');
  const seen = INSTRUMENTS.map(() => {
    const name = text('h1');
    click('Next');
    return name;
  });
  expect(seen).toEqual(INSTRUMENTS.map(({ name }) => name));
  expect(text('h1')).toBe('Vectors');
  click('Previous');
  expect(text('h1')).toBe('Mini transformer');
});

test('a tap on a word changes the shares', () => {
  renderApp('/lab/attention');
  click('love');
  expect(document.querySelector('[data-testid="lab-scene"] [aria-pressed="true"]')?.textContent).toBe('love');
  expect(text('[data-testid="lab-status"]')).toContain('“love” looks most at “Cats”');
  click('they');
  expect(text('[data-testid="lab-status"]')).toContain('“they” looks most at “Cats”');
  click('Change “lazy” to “soft”');
  expect(text('[data-testid="lab-status"]')).toContain('“they” looks most at “sofas”');
});

test('a word at a time, the text grows, ends and starts again', () => {
  vi.useFakeTimers();
  renderApp('/lab/transformer');
  const add = (word: string) => {
    [...document.querySelectorAll<HTMLButtonElement>('[aria-label="Add a word"] button')].find(button => button.getAttribute('aria-label') === word)!.click();
    flush();
  };
  expect(text('[data-testid="lab-text"]')).toBe('“Mia calls”');
  add('Tom');
  add('full stop');
  expect(text('[data-testid="lab-text"]')).toBe('“Mia calls Tom.”');
  expect(text('[data-testid="lab-status"]')).toContain('The text is finished');
  add('Tom');
  expect(text('[data-testid="lab-text"]')).toBe('“Tom”');
  click('Change “Tom” to “Mia”, word 1');
  expect(text('[data-testid="lab-text"]')).toBe('“Mia”');
  click('Delete word');
  expect(text('[data-testid="lab-status"]')).toContain('Tap a word');
  expect(withText([])).toEqual({ t1: 0, t2: 0, t3: 0, t4: 0 });
  vi.useRealTimers();
});

test('an instrument that does not exist explains itself', () => {
  renderApp('/lab/none');
  expect(text('h1')).toBe('Page not found');
});

test('the ball rests only in a valley, for every start and every learning rate', () => {
  for (let start = -32; start <= 32; start++) {
    for (let rate = 1; rate <= 24; rate++) {
      const { path, end } = descent({ start: start / 10, rate: rate / 20 });
      if (end !== 'rests') continue;
      const x = path.at(-1)!;
      expect(Math.min(Math.abs(x + 2.06), Math.abs(x - 1.93)), `${start / 10} at ${rate / 20}`).toBeLessThan(0.02);
    }
  }
});

test('the words stay true in the special cases', () => {
  const says = (id: string, values: Values) => {
    const instrument = INSTRUMENTS.find(own => own.id === id)!;
    return instrument.says({ ...firstValues(instrument), ...values })[1];
  };
  expect(says('vectors', { ux: 0, uy: 0 })).toContain('$u$ has length $0$');
  // The calculation is there at a dot product of 0 too.
  expect(says('vectors', { ux: 1, uy: 0, vx: 0, vy: 2 })).toBe('$1 \\cdot 0 + 0 \\cdot 2$: right times right plus up times up. The arrows are at a right angle: no shadow.');
  expect(says('vectors', { vx: 0, vy: 0 })).toContain('$1.5 \\cdot 0 + 3.5 \\cdot 0$');
  expect(says('vectors', { ux: -5, uy: -4.7, vx: -3.2, vy: 3.4 })).toContain('less than $0.01$ long');
  expect(says('vectors', {})).toBe('$1.5 \\cdot 4 + 3.5 \\cdot 1$: right times right plus up times up. They point partly the same way.');
  expect(says('vectors', { ux: 3, uy: 0, vx: -2, vy: 0 })).toBe('$3 \\cdot (−2) + 0 \\cdot 0$: right times right plus up times up. They are exactly opposite.');
  expect(says('vectors', { ux: -4, uy: -0.2, vx: -0.2, vy: 3.9 })).toBe('$−4 \\cdot (−0.2) + (−0.2) \\cdot 3.9$: right times right plus up times up. They are almost at a right angle.');
  expect(INSTRUMENTS[4]!.play!.after({ mean: 1 }, { mean: 1, drops: 300 })).toBe(0);
  expect(says('distributions', { seed: 1, drops: 300 })).toContain(`$${inside(draws(1, MOST_DROPS).slice(0, 300))}$ of these $300$`);
  expect(says('softmax', { temperature: 0.25, s1: 5, s2: 0, s3: 0, s4: 0 })).toBe('A low temperature makes the largest share larger.');
  expect(says('matrices', { a: 1, b: 0, c: 0, d: 1 })).toBe('Every area keeps its size.');
  expect(says('matrices', { a: -1, b: 0, c: 0, d: 1 })).toBe('Every area keeps its size, and the grid is turned over.');
  expect(says('gradient-descent', { start: 1, rate: 0.05, moves: 30 })).toBe('The ball has not come to rest after $30$ moves.');
  expect(says('transformer', withText(['Mia', 'calls', 'Tom', 'helps']))).toContain('The text is full.');
});
