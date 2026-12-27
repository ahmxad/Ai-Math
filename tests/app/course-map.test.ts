import { expect, test } from 'vitest';
import map from '../../src/content/course-map.json' with { type: 'json' };
import type { CourseMap, LessonId } from '../../src/contracts/curriculum.ts';
import { TOPICS } from '../../src/components/TopicPicture.tsx';
import { curriculum } from '../../src/services/content.ts';
import { pathTo, restsOn } from '../../src/services/course-map.ts';

// `validate:content` checks the file against this type.
const course = map as unknown as CourseMap;
const needs: CourseMap['needs'] = { 'lesson.a': [], 'lesson.b': ['lesson.a'], 'lesson.c': [], 'lesson.d': ['lesson.b'] };
const lessons = (['lesson.a', 'lesson.b', 'lesson.c', 'lesson.d'] satisfies LessonId[]).map(id => ({ id }));

test('a lesson rests on everything behind the lessons it needs', () => {
  expect([...restsOn(needs, 'lesson.d')].sort()).toEqual(['lesson.a', 'lesson.b']);
  expect(restsOn(needs, 'lesson.a').size).toBe(0);
});

test('the way to a goal leaves out what it does not need, and ends at the goal', () => {
  expect(pathTo(needs, { lessonId: 'lesson.d' }, lessons).map(({ id }) => id)).toEqual(['lesson.a', 'lesson.b', 'lesson.d']);
});

test('every goal of the course is nearer than the whole course before it', () => {
  for (const goal of course.goals) {
    const place = curriculum.lessons.findIndex(({ id }) => id === goal.lessonId);
    const path = pathTo(course.needs, goal, curriculum.lessons);
    expect(path.at(-1)?.id).toBe(goal.lessonId);
    expect(path.length).toBeLessThan(place + 1);
  }
});

test('a unit has four to eight lessons', () => {
  for (const { lessonIds } of course.parts) {
    expect(lessonIds.length).toBeGreaterThanOrEqual(4);
    expect(lessonIds.length).toBeLessThanOrEqual(8);
  }
});

test('every unit has a picture of its own', () => {
  expect(Object.keys(TOPICS).sort()).toEqual(course.parts.map(({ id }) => id).sort());
  expect(new Set(Object.values(TOPICS).map(([lines]) => lines)).size).toBe(course.parts.length);
});
