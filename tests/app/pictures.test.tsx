import { flush } from 'solid-js';
import { render } from '@solidjs/web';
import { afterEach, expect, test } from 'vitest';
import type { Expr, VisualSpec } from '../../src/contracts/curriculum.ts';
import { Picture } from '../../src/components/visuals/Picture.tsx';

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
  [{ ...base, kind: 'arithmetic-groups', operation: 'add', groups: [2, 3] }, 'Group 2: less', '2+2=4'],
  [{ ...base, kind: 'equation-balance', variable: 'x', left: { op: 'add', args: [x, two] }, right: two }, 'x: more', 'Left 3, right 2. The left side is heavier.'],
  [{ ...base, kind: 'coordinate-plane', ...axes, points: [{ x: 1, y: 2 }] }, 'Left and right: less', '0 right, 2 up'],
  [{ ...base, kind: 'vector-plane', ...axes, vectors: [{ x: 1, y: 2, label: 'a' }] }, 'Up and down: more', '1 right, 3 up'],
  [{ ...base, kind: 'function-graph', ...axes, variable: 'x', functions: [{ label: 'f', expression: square }] }, 'x: more', 'At x=0.5 the height is 0.25'],
  [{ ...base, kind: 'derivative-tangent', ...axes, variable: 'x', at: 1, expression: square }, 'x: more', 'At x=1.5 the slope is 3'],
  [{ ...base, kind: 'gradient-descent', x: axes.x, variable: 'x', start: 4, learningRate: 0.25, steps: 3, expression: square }, 'Steps taken: more', 'After 1 step: x=2, height 4'],
];

/** Text as a reader sees it, without the hidden MathML copy of each formula. */
const visibleText = (element: Element) => {
  const copy = element.cloneNode(true) as Element;
  copy.querySelectorAll('.katex-mathml').forEach(node => node.remove());
  return copy.textContent.replaceAll(' ', ' ').trim();
};

test.each(PICTURES)('%s can be moved without dragging, and says what it shows', (visual, button, expected) => {
  dispose = render(() => <Picture visual={visual} />, document.body);
  expect(document.querySelector('[role=img]')?.getAttribute('aria-label')).toBe('What the picture shows');
  document.querySelector<HTMLElement>(`[aria-label="${button}"]`)!.click();
  flush();
  expect(visibleText(document.querySelector('[role=status]')!)).toBe(expected);
});

test('a picture that is not interactive has no controls and gives nothing away', () => {
  dispose = render(() => <Picture visual={{ ...PICTURES[6]![0], interactive: false }} />, document.body);
  expect(document.querySelector('[role=img]')).not.toBeNull();
  expect(document.querySelectorAll('button, input, [role=status]')).toHaveLength(0);
});

test('a picture that cannot be drawn yet shows its description instead', () => {
  dispose = render(() => <Picture visual={{ ...base, kind: 'neural-network', layers: [2, 1] }} />, document.body);
  expect(document.body.textContent).toBe('What the picture shows');
});
