import { flush } from 'solid-js';
import { render } from '@solidjs/web';
import { afterEach, expect, test } from 'vitest';
import type { Expr, VisualSpec } from '../../src/contracts/curriculum.ts';
import { RichText } from '../../src/components/RichText.tsx';
import { Picture } from '../../src/components/visuals/Picture.tsx';
import { describe, formulasOf } from '../../src/services/visuals.ts';

let dispose = () => {};
afterEach(() => {
  dispose();
  document.body.innerHTML = '';
});

const x: Expr = { op: 'var', name: 'x' };
const two: Expr = { op: 'rat', num: 2, den: 1 };
const square: Expr = { op: 'pow', base: x, exponent: two };
const base = { altText: 'What the picture shows', interactive: true } as const;
const axes = { x: { min: -4, max: 4 }, y: { min: -4, max: 16 } };

/** Each picture, the button to press, and what the picture must say afterwards. */
const PICTURES: [VisualSpec, string, string][] = [
  [{ ...base, kind: 'number-line', range: { min: 0, max: 5 }, tick: 1, marks: [{ value: 3 }] }, 'Position: more', 'Now at 4'],
  [{ ...base, kind: 'number-line', range: { min: 0, max: 0.001 }, tick: 0.0001, marks: [{ value: 0.0002 }] }, 'Position: more', 'Now at 0.0003'],
  [{ ...base, kind: 'arithmetic-groups', operation: 'add', groups: [2, 3] }, 'Group 2: less', '2 plus 2 equals 4'],
  [{ ...base, kind: 'number-line', range: { min: 0, max: 1 }, tick: 0.25, numbers: 'fractions', marks: [{ value: 0.5 }] }, 'Position: more', 'Now at three quarters'],
  [{ ...base, kind: 'fraction', bars: [{ numerator: 1, denominator: 4 }] }, 'Parts: more', '2 of 4 equal parts'],
  [{ ...base, kind: 'equation-balance', variable: 'x', left: { op: 'add', args: [x, two] }, right: two }, 'x: more', 'Left 3, right 2. The left side is heavier.'],
  [{ ...base, kind: 'coordinate-plane', ...axes, points: [{ x: 1, y: 2 }] }, 'Left and right: less', '0 right, 2 up'],
  [{ ...base, kind: 'vector-plane', ...axes, vectors: [{ x: 1, y: 2, label: 'a' }] }, 'Up and down: more', '1 right, 3 up'],
  [{ ...base, kind: 'vector-plane', ...axes, score: true, vectors: [{ x: 1, y: 2, label: 'v' }, { x: 3, y: -1, label: 'u' }] }, 'Up and down: more', '1 right, 3 up. The score is 0.'],
  [{ ...base, kind: 'function-graph', ...axes, variable: 'x', functions: [{ label: 'f', expression: square }] }, 'x: more', 'At x equals 0.5 the height is 0.25'],
  [{ ...base, kind: 'derivative-tangent', ...axes, variable: 'x', at: 1, expression: square }, 'x: more', 'At x equals 1.5 the slope is 3'],
  [{ ...base, kind: 'gradient-descent', x: axes.x, variable: 'x', start: 4, learningRate: 0.25, steps: 3, expression: square }, 'Moves made: more', 'After 1 move: x equals 2, height 4'],
  [{ ...base, kind: 'function-machine', variable: 'x', input: 2, machines: [{ label: '$g$', expression: { op: 'add', args: [x, two] } }] }, 'Input: more', 'Input 3, output 5'],
  [{ ...base, kind: 'function-machine', variable: 'x', input: 2, machines: [{ label: '$g$', expression: { op: 'add', args: [x, two] } }, { label: '$f$', expression: square }] }, 'Input: less', 'Input 1, then 3, output 9'],
  [{ ...base, kind: 'matrix-grid', matrices: [{ label: '$W$', rows: [[1, 2], [3, -4]] }], selected: { row: 2 } }, 'Column: more', 'Row 2, column 2: negative 4'],
  [{ ...base, kind: 'matrix-grid', matrices: [{ label: '$v$', rows: [[5, 6, 7]] }] }, 'Place: more', 'Place 2: 6'],
  [{ ...base, kind: 'matrix-grid', matrices: [{ label: '', rows: [[1, 2], [3, 4]], rowNames: ['shop 1', 'shop 2'], columnNames: ['day 1', 'day 2'] }] }, 'Column: more', 'shop 1, day 2: 2'],
  [{ ...base, kind: 'matrix-grid', matrices: [{ label: '', rows: [[3, 70]], columnNames: ['rooms', 'floor'] }] }, 'Place: more', 'floor: 70'],
  [{ ...base, kind: 'matrix-grid', product: true, matrices: [{ label: '$W$', rows: [[1, 2], [3, -4]] }, { label: '$x$', rows: [[5], [6]] }] }, 'Row: more', '3 times 5 plus negative 4 times 6 equals negative 9'],
  [{ ...base, kind: 'matrix-grid', product: true, matrices: [{ label: '$A$', rows: [[1, 2]] }, { label: '$B$', rows: [[5, 0], [6, 1]] }] }, 'Column: more', '1 times 0 plus 2 times 1 equals 2'],
  [{ ...base, kind: 'probability-chart', outcomes: [{ label: 'rain', probability: 0.3 }, { label: 'sun', probability: 0.625 }] }, 'Outcome: more', 'sun: 0.625'],
];

test('a line that the learner turns says two heights, because one would not tell that it turns', () => {
  const line: Expr = { op: 'add', args: [{ op: 'mul', args: [{ op: 'var', name: 'w' }, x] }, { op: 'var', name: 'b' }] };
  const graph: VisualSpec = { ...base, kind: 'function-graph', ...axes, variable: 'x', functions: [{ label: 'f', expression: line }] };
  expect(describe(graph, { w: 3, b: -1 })).toBe('At $x = 0$ the height is $−1$, and at $x = 1$ it is $2$');
});

/** What a screen reader says. */
const spokenText = (element: Element) => {
  const copy = element.cloneNode(true) as Element;
  copy.querySelectorAll('[aria-hidden=true]').forEach(node => node.remove());
  return copy.textContent.replaceAll(' ', ' ').trim();
};

test.each(PICTURES)('%s can be moved without dragging, and says what it shows', (visual, button, expected) => {
  dispose = render(() => <Picture visual={visual} />, document.body);
  expect(document.querySelector('[role=img]')?.getAttribute('aria-label')).toBe('What the picture shows');
  document.querySelector<HTMLElement>(`[aria-label="${button}"]`)!.click();
  flush();
  expect(spokenText(document.querySelector('[role=status]')!)).toBe(expected);
});

test('an arrow can start where another one ends', () => {
  const vectors = [
    { x: 1, y: 2, label: 'a' },
    { x: 3, y: 1, label: 'b', from: { x: 1, y: 2 } },
  ];
  const visual = { ...base, interactive: false, kind: 'vector-plane', x: { min: 0, max: 5 }, y: { min: 0, max: 5 }, vectors } as const;
  dispose = render(() => <Picture visual={visual} />, document.body);
  const [first, second] = [...document.querySelectorAll('polygon')].map(head => head.getAttribute('points')!.split(' ')[0]!);
  const start = [...document.querySelectorAll('[data-testid=arrow-shaft]')][1]!;
  expect(`${start.getAttribute('x1')},${start.getAttribute('y1')}`).toBe(first);
  // One unit is 264 / 5 = 52.8 wide: the second arrow ends at 4 right, 3 up.
  expect(second!.split(',').map(Number)[0]).toBeCloseTo(18 + 4 * 52.8);
});

test('an arrow under a shorter one is drawn first and wide, and an opposite one is not', () => {
  const vectors = [{ x: 1, y: 1, label: 'v' }, { x: 3, y: 3, label: '3v' }, { x: -2, y: -2, label: '-2v' }];
  const visual = { ...base, interactive: false, kind: 'vector-plane', x: { min: -5, max: 5 }, y: { min: -5, max: 5 }, vectors } as const;
  dispose = render(() => <Picture visual={visual} />, document.body);
  const heads = [...document.querySelectorAll('polygon')];
  const widths = heads.map(head => head.previousElementSibling!.getAttribute('stroke-width'));
  expect(widths).toEqual(['covered', 'arrow', 'arrow'].map(name => `var(--stroke-${name})`));
  // The colour still follows the order in the lesson.
  expect(heads.map(head => head.getAttribute('fill'))).toEqual([2, 1, 3].map(n => `var(--color-series-${n})`));
});

test('a bar is as long as its chance, and an unknown one stays empty', () => {
  const outcomes = [{ label: 'rain', probability: 0.3 }, { label: 'sun', probability: null }] as const;
  dispose = render(() => <Picture visual={{ ...base, interactive: false, kind: 'probability-chart', outcomes }} />, document.body);
  const chart = document.querySelector('[role=img]')!;
  expect([...chart.querySelectorAll<HTMLElement>('[data-testid=bar-fill]')].map(bar => bar.style.width)).toEqual(['30%', '0%']);
  expect(chart.lastElementChild!.textContent).toBe('?');
});

test('an area is closed along the axis, below its own part of the curve', () => {
  const graph = { kind: 'function-graph', ...axes, variable: 'x', functions: [{ label: 'f', expression: square }] } as const;
  const paths = (visual: object) => {
    dispose = render(() => <Picture visual={{ ...base, interactive: false, ...graph, ...visual }} />, document.body);
    const found = [...document.querySelectorAll('[role=img] path, svg path')].map(path => path.getAttribute('d')!);
    dispose();
    return found;
  };
  expect(paths({}).filter(d => d.endsWith('Z'))).toHaveLength(0);
  const [area] = paths({ area: { min: 0, max: 2 } }).filter(d => d.endsWith('Z'));
  const points = [...area!.matchAll(/([\d.]+) ([\d.]+)/g)].map(([, x, y]) => [Number(x), Number(y)]);
  const [corner, start] = points.slice(-2);
  // Both corners lie on the axis, below the two ends of the curve.
  expect(corner![1]).toBe(start![1]);
  expect(corner![0]).toBeCloseTo(points.at(-3)![0]!, 0);
  expect(start![0]).toBeCloseTo(points[0]![0]!, 0);
});

test('an equation shows its letters, and links to its paper without loading anything', () => {
  const visual = {
    ...base,
    interactive: false,
    kind: 'equation',
    lines: [{ latex: 'a = b' }, { latex: '+ \\boxed{c}' }],
    letters: [{ latex: 'c', meaning: 'the last part' }],
    paper: { title: 'A paper', by: 'Someone, 2020', place: 'equation (1)', url: 'https://arxiv.org/abs/0000.00000' },
  } as const;
  dispose = render(() => <Picture visual={visual} />, document.body);
  expect(document.querySelector('[role=img]')!.getAttribute('aria-label')).toBe('What the picture shows');
  expect(document.querySelectorAll('[role=img] [data-testid=formula-block]')).toHaveLength(2);
  expect(document.querySelector('dd')!.textContent).toBe('the last part');
  const link = document.querySelector('a')!;
  expect([link.textContent, link.href, link.rel]).toEqual(['A paper', visual.paper.url, 'noopener noreferrer']);
  expect(document.querySelectorAll('img, iframe, script')).toHaveLength(0);
});

test('a picture that is not interactive has no controls and gives nothing away', () => {
  dispose = render(() => <Picture visual={{ ...PICTURES[6]![0], interactive: false }} />, document.body);
  expect(document.querySelector('[role=img]')).not.toBeNull();
  expect(document.querySelectorAll('button, input, [role=status]')).toHaveLength(0);
});

test('the mini transformer shows its tables, says which numbers are rounded, and explains an entry', () => {
  const visual = { ...base, kind: 'mini-transformer', texts: [['Mia', 'calls', 'Tom']], tables: ['s1', 'm1', 'a1'], selected: { row: 2, column: 1 } } as const;
  dispose = render(() => <Picture visual={visual} />, document.body);
  const tables = [...document.querySelectorAll('[data-testid=mini-table]')];
  expect(tables.map(table => table.textContent.includes('rounded'))).toEqual([false, false, true]);
  expect(tables[1]!.textContent).toContain('−∞');
  expect(spokenText(document.querySelector('[role=status]')!)).toMatch(/^“calls”, “Mia”: e cubed over open bracket e cubed plus .* close bracket is about 0.95$/);
  document.querySelector<HTMLElement>('[aria-label="Row: more"]')!.click();
  flush();
  expect(spokenText(document.querySelector('[role=status]')!)).toMatch(/^“Tom”, “Mia”: .* is about 0.11$/);
});

test('the row that asks is marked in the queries, and the token that is asked in the keys', () => {
  const visual = { ...base, kind: 'mini-transformer', texts: [['Mia', 'calls', 'Tom']], tables: ['q1', 'k1', 's1'], selected: { row: 2, column: 3 } } as const;
  dispose = render(() => <Picture visual={visual} />, document.body);
  const marked = [...document.querySelectorAll('[data-testid=mini-table]')].map(table => table.querySelector('[data-marked]')?.textContent);
  expect(marked).toEqual(['200−2', '2001', '602']);
});

test('the learner can give the mini transformer another text', () => {
  const visual = { ...base, kind: 'mini-transformer', texts: [['Mia', 'calls'], ['Mia', 'calls', 'Tom']], tables: ['next'] } as const;
  dispose = render(() => <Picture visual={visual} />, document.body);
  expect(spokenText(document.querySelector('[role=status]')!)).toBe('The highest probability: “Tom”, about 0.85');
  document.querySelector<HTMLElement>('[aria-label="Text: more"]')!.click();
  flush();
  expect(document.querySelector('[data-testid=mini-text]')!.textContent).toBe('“Mia calls Tom”');
  expect(spokenText(document.querySelector('[role=status]')!)).toBe('The highest probability: “.”, about 0.84');
});

test('a network shows its neurons and each weight, and a graph shows the examples', () => {
  const network = { ...base, interactive: false, kind: 'neural-network', layers: [['3', '1'], ['$h_1$']], weights: [[[2, -1]]] } as const;
  const graph = { ...base, interactive: false, kind: 'function-graph', ...axes, variable: 'x', functions: [{ label: 'f', expression: square }], points: [{ x: 1, y: 2 }, { x: 2, y: 3 }] } as const;
  dispose = render(() => <><Picture visual={network} /><Picture visual={graph} /></>, document.body);
  expect([...document.querySelectorAll('[data-testid=weight]')].map(weight => weight.textContent)).toEqual(['2', '−1']);
  expect(document.querySelectorAll('[role=img][aria-label="What the picture shows"]')).toHaveLength(2);
  expect(document.querySelectorAll('[data-testid=data-point]')).toHaveLength(2);
});

test('labels on a number line that would touch are put in two rows', () => {
  const marks = [{ value: 1, label: 'together' }, { value: 2, label: 'apart' }, { value: 8, label: 'far' }];
  dispose = render(
    () => <Picture visual={{ ...base, kind: 'number-line', range: { min: 0, max: 10 }, tick: 1, marks }} />,
    document.body,
  );
  const tops = [...document.querySelectorAll<HTMLElement>('[data-testid=mark-label]')].map(label => label.style.top);
  expect(new Set(tops).size).toBe(2);
  expect(tops[0]).toBe(tops[2]);
  expect(tops[0]).not.toBe(tops[1]);
});

test('a graph numbers the first line below zero, also when it is close to the zero', () => {
  const visual = { ...base, interactive: false, kind: 'coordinate-plane', x: { min: -3, max: 3 }, y: { min: -1, max: 9 }, points: [] } as const;
  dispose = render(() => <Picture visual={visual} />, document.body);
  const written = [...document.querySelectorAll('[data-testid=height-number]')].map(number => [number.textContent, Number(number.getAttribute('y'))] as const);
  const below = written.find(([text]) => text === '−1');
  const zero = written.find(([text]) => text === '0');
  // The digits are less than 10 pixels high.
  expect(below![1] - zero![1]).toBeGreaterThan(12);
});

test('a new word is marked as the word that is defined here', () => {
  dispose = render(() => <RichText text="The letter $x$ is a **variable**. It stands for a number." />, document.body);
  flush();
  expect(document.querySelector('dfn')!.textContent).toBe('variable');
  expect(document.body.textContent).not.toContain('*');
});

test('words with a hyphen keep their text', () => {
  dispose = render(() => <RichText text="The **z-score** of a number on the x-axis is not a one-way street." />, document.body);
  flush();
  expect(document.querySelector('dfn')!.textContent).toBe('z-score');
  expect(document.body.textContent).toBe('The z-score of a number on the x-axis is not a one-way street.');
});

test('a formula that a phone breaks into lines is one formula, and two formulas stay two', () => {
  const lines = (...all: [string, ...string[]]) => formulasOf(all.map(latex => ({ latex })) as unknown as Parameters<typeof formulasOf>[0]).map(group => group.length);
  expect(lines('L = \\sum_{(x, y) \\in \\mathcal{Z}}', '\\log \\left( p_{i=1} \\right)')).toEqual([2]);
  expect(lines('\\theta_t \\leftarrow \\theta_{t-1}', '- \\alpha \\cdot \\hat{m}_t')).toEqual([2]);
  expect(lines('h = W_0 x + \\Delta W x', '= W_0 x + BAx')).toEqual([2]);
  expect(lines('m_t \\leftarrow g_t', '\\theta_t {\\leftarrow} \\theta_{t-1}')).toEqual([1, 1]);
  expect(lines('2 + 3 = 5', 'm = \\frac{a + b}{2}')).toEqual([1, 1]);
});
