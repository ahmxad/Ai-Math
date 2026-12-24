import { expect, test } from 'vitest';
import type { PlacementGroup, PlacementTest } from '../../src/contracts/curriculum.ts';
import { placementNow } from '../../src/services/placement.ts';

const group = (name: string): PlacementGroup => ({
  id: name,
  title: name,
  startNodeId: `node.${name}`,
  passPoints: 2,
  questions: [1, 2, 3].map(n => ({ lessonId: `lesson.${name}` as const, stepId: `step.${n}` as const })) as unknown as PlacementGroup['questions'],
});
const placement: PlacementTest = { groups: [group('a'), group('b')], allPassedStartNodeId: 'node.end' };
/** The question that is shown after these answers, or where to start. */
const after = (...answers: boolean[]) => {
  const now = placementNow(placement, answers);
  return now.kind === 'question' ? `${now.group.id} ${now.question.stepId}` : now.startNodeId;
};

test('it starts with the first question of the first topic', () => {
  expect(after()).toBe('a step.1');
});

test('two right answers finish a topic, and one slip costs only one more question', () => {
  expect(after(true)).toBe('a step.2');
  expect(after(true, true)).toBe('b step.1');
  expect(after(true, false)).toBe('a step.3');
  expect(after(false, true, true)).toBe('b step.1');
});

test('it ends at the first topic that needs a lesson', () => {
  expect(after(false, false)).toBe('node.a');
  expect(after(true, false, false)).toBe('node.a');
  expect(after(true, true, false, false)).toBe('node.b');
});

test('whoever knows everything starts behind the last topic', () => {
  expect(after(true, true, true, true)).toBe('node.end');
  expect(placementNow(placement, [true, true, true, true])).toMatchObject({ stoppedAt: null, passed: placement.groups });
});
