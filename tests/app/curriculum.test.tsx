/** Plays the real curriculum, to catch content that the app cannot show. */
import { flush } from 'solid-js';
import { render } from '@solidjs/web';
import { expect, test } from 'vitest';
import { StepPlayer } from '../../src/components/steps/StepPlayer.tsx';
import type { Lesson, LessonStep, VisualSpec } from '../../src/contracts/curriculum.ts';
import { curriculum } from '../../src/services/content.ts';
import { controllableIds } from '../../src/services/visuals.ts';
import { CurriculumContext } from '../../src/state/curriculum.ts';
import { fixtureLessons } from './render-app.tsx';

const DRAWN: readonly VisualSpec['kind'][] = [
  'number-line',
  'arithmetic-groups',
  'fraction',
  'equation-balance',
  'coordinate-plane',
  'vector-plane',
  'function-graph',
  'derivative-tangent',
  'gradient-descent',
  'function-machine',
  'matrix-grid',
  'probability-chart',
  'neural-network',
];

/** What is wrong with a step, in words for the person who writes lessons. */
function problems(step: LessonStep): string[] {
  const found: string[] = [];
  if (!DRAWN.includes(step.visual.kind)) found.push(`the app cannot draw ${step.visual.kind}`);
  if (step.type === 'slider-lab') {
    const ids = controllableIds(step.visual);
    for (const { id } of step.parameters) {
      if (!ids.includes(id)) found.push(`parameter ${id} moves nothing, use one of: ${ids.join(', ')}`);
    }
  }
  const root = document.createElement('div');
  document.body.append(root);
  const dispose = render(
    () => (
      <CurriculumContext value={curriculum}>
        <StepPlayer step={step} onDone={() => {}} />
      </CurriculumContext>
    ),
    root,
  );
  flush();
  if (!root.querySelector('h1')?.textContent) found.push('nothing is shown');
  if (root.querySelector('[title^=ParseError]')) found.push('a formula cannot be drawn');
  if (/NaN|undefined|Infinity/.test(root.innerHTML)) found.push('a value is missing in the picture');
  dispose();
  root.remove();
  return found;
}

const lessons = Object.values(import.meta.glob<Lesson>('../../src/content/lessons/**/*.json', { eager: true, import: 'default' }));

test.each(lessons.map(lesson => [lesson.id, lesson] as const))('the app can show every step of %s', (_, { steps }) => {
  expect(steps.flatMap(step => problems(step).map(problem => `${step.id}: ${problem}`))).toEqual([]);
});

test('the check notices a slider that moves nothing and a picture that cannot be drawn', () => {
  const slider = fixtureLessons.flatMap(({ steps }) => steps).find(step => step.type === 'slider-lab')!;
  expect(problems(slider)).toEqual(['parameter x moves nothing, use one of: value']);
  const visual = { kind: 'attention', tokens: ['a'], weights: [[1]], altText: 'x', interactive: false } as const;
  expect(problems({ id: 'step.x', type: 'story', prompt: 'Hello', body: [], visual })).toEqual([
    'the app cannot draw attention',
  ]);
});
