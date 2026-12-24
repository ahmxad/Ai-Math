/** What a lesson rests on, and the way to a goal. */
import type { CourseGoal, CourseMap, LessonId } from '../contracts/curriculum.ts';

/** Every lesson that this one rests on, directly or through others, without itself. */
export function restsOn(needs: CourseMap['needs'], id: LessonId): ReadonlySet<LessonId> {
  const found = new Set<LessonId>();
  const visit = (lesson: LessonId) => {
    for (const need of needs[lesson] ?? []) {
      if (found.has(need)) continue;
      found.add(need);
      visit(need);
    }
  };
  visit(id);
  found.delete(id);
  return found;
}

/** The lessons that lead to a goal, the one that reaches it last, in teaching order. */
export function pathTo<T extends { readonly id: LessonId }>(
  needs: CourseMap['needs'],
  goal: Pick<CourseGoal, 'lessonId'>,
  lessons: readonly T[],
): readonly T[] {
  const path = restsOn(needs, goal.lessonId);
  return lessons.filter(({ id }) => id === goal.lessonId || path.has(id));
}
