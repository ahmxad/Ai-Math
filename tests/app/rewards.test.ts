import { expect, test } from 'vitest';
import type { Badge } from '../../src/contracts/curriculum.ts';
import type { Streak } from '../../src/contracts/progress.ts';
import { finishLesson, newProgress, recordAnswer } from '../../src/services/progress.ts';
import { badgeState, countDay, daysInARow, earnBadges, levelFor, localDate, resultsOf, rewardsOf, xpForLevel } from '../../src/services/rewards.ts';
import { fixtureCurriculum, fixtureLessons } from './render-app.tsx';

const now = new Date(2026, 0, 31, 9, 30);
const { lessons } = fixtureCurriculum;
const [adding, dots] = fixtureLessons;
const start: Streak = newProgress(now).streak;
const learnOn = (...days: string[]) => days.reduce(countDay, start);

test('a level starts exactly at its points, and each one takes longer', () => {
  expect([1, 2, 3, 4].map(xpForLevel)).toEqual([0, 50, 150, 300]);
  expect([0, 49, 50, 149, 150].map(levelFor)).toEqual([1, 1, 2, 2, 3]);
  for (let level = 1; level < 200; level++) {
    expect([levelFor(xpForLevel(level)), levelFor(xpForLevel(level + 1) - 1)]).toEqual([level, level]);
  }
});

test('points: for finishing a lesson the first time, and for each answer that was right at once', () => {
  let progress = newProgress(now);
  progress = recordAnswer(progress, adding!, { stepId: 'step.mcq', correct: true, tries: 1 }, now);
  progress = recordAnswer(progress, adding!, { stepId: 'step.fill', correct: false, tries: 3 }, now);
  expect(progress.xp).toBe(0);
  progress = finishLesson(progress, adding!, now);
  expect(progress.xp).toBe(12);
  progress = recordAnswer(progress, adding!, { stepId: 'step.mcq', correct: true, tries: 1 }, now);
  expect(finishLesson(progress, adding!, now).xp).toBe(14);
});

test('days: once a day, a day off is fine, and a longer break takes nothing away', () => {
  expect(learnOn('2026-01-30', '2026-01-30')).toMatchObject({ currentDays: 1, daysLearned: 1 });
  expect(learnOn('2026-01-30', '2026-01-31', '2026-02-02')).toMatchObject({ currentDays: 3, daysLearned: 3 });
  const back = learnOn('2026-01-30', '2026-01-31', '2026-03-01');
  expect(back).toMatchObject({ currentDays: 1, longestDays: 2, daysLearned: 3 });
  // One day back: a journey to another time zone.
  expect(countDay(back, '2026-02-28')).toBe(back);
  // Clocks change on this night in Europe, so the day has 23 hours.
  expect(learnOn('2026-03-28', '2026-03-29', '2026-03-30').currentDays).toBe(3);
});

test('a clock that was ahead does not stop the days from counting', () => {
  const ahead = learnOn('2026-01-30', '2030-01-01');
  expect(daysInARow(ahead, '2026-02-01')).toBe(0);
  const back = countDay(ahead, '2026-02-01');
  expect(back).toMatchObject({ lastActiveDate: '2026-02-01', daysLearned: 2 });
  expect(countDay(back, '2026-02-02')).toMatchObject({ daysLearned: 3, lastActiveDate: '2026-02-02' });
});

test('a row of days that ended is not shown, and nothing else changes', () => {
  const streak = learnOn('2026-01-29', '2026-01-30', '2026-01-31');
  expect(daysInARow(streak, '2026-02-02')).toBe(3);
  expect(daysInARow(streak, '2026-02-03')).toBe(0);
  expect(daysInARow(start, '2026-02-03')).toBe(0);
});

test('a day is the calendar day of the learner', () => {
  expect(localDate(new Date(2026, 8, 5, 23, 59))).toBe('2026-09-05');
  expect(localDate(new Date(2026, 8, 6, 0, 1))).toBe('2026-09-06');
});

test('badges: counted from the progress, written down once, and never lost', () => {
  const badge = (criterion: Badge['criterion']): Badge => ({ id: 'badge.x', title: 'X', description: 'X', criterion });
  const ofUnit = badge({ kind: 'unit-completed', unitId: adding!.unitId });
  const one = finishLesson(newProgress(now), adding!, now);
  const own = lessons.filter(({ unitId }) => unitId === adding!.unitId);
  expect(badgeState(ofUnit, one, lessons)).toMatchObject({ current: 1, target: own.length, isEarned: false });
  expect(badgeState(badge({ kind: 'lesson-completed', lessonId: adding!.id }), one, lessons).isEarned).toBe(true);
  expect(badgeState(badge({ kind: 'lesson-completed', lessonId: dots!.id }), one, lessons).isEarned).toBe(false);
  expect(badgeState(badge({ kind: 'lessons-completed', count: 2 }), one, lessons)).toMatchObject({ current: 1, target: 2 });
  expect(badgeState(badge({ kind: 'days-learned', days: 1 }), one, lessons).isEarned).toBe(true);
  // Nothing of the course matches: not earned by accident.
  expect(badgeState(badge({ kind: 'unit-completed', unitId: 'unit.none' }), one, lessons).isEarned).toBe(false);

  const all = own.reduce((progress, { id }) => finishLesson(progress, fixtureLessons.find(lesson => lesson.id === id)!, now), one);
  const earned = earnBadges(all, [ofUnit], lessons, now);
  expect(earned.badges['badge.x']?.unlockedAt).toBe(now.toISOString());
  expect(earnBadges(earned, [ofUnit], lessons, new Date())).toBe(earned);
  // A later version adds a lesson to the level.
  const more = [...lessons, { ...lessons[0]!, id: 'lesson.new' as const, nodeId: 'node.new' as const }];
  expect(badgeState(ofUnit, earned, more).isEarned).toBe(true);
});

test('the last page shows what this round brought, not what an earlier one did', () => {
  const badge: Badge = { id: 'badge.x', title: 'X', description: 'X', criterion: { kind: 'lessons-completed', count: 1 } };
  const later = new Date(2026, 1, 1);
  const answered = recordAnswer(newProgress(now), adding!, { stepId: 'step.mcq', correct: true, tries: 1 }, now);
  const first = earnBadges(finishLesson(answered, adding!, now), [badge], lessons, now);
  expect(rewardsOf(first, adding!, [badge])).toEqual({ points: 12, badges: [badge], isFirst: true });
  const again = finishLesson(recordAnswer(first, adding!, { stepId: 'step.mcq', correct: true, tries: 1 }, later), adding!, later);
  expect(rewardsOf(again, adding!, [badge])).toEqual({ points: 2, badges: [], isFirst: false });
  expect(rewardsOf(newProgress(now), adding!, [badge])).toEqual({ points: 0, badges: [], isFirst: false });
});

test('the results of several lessons: the last round of each, and the points of all rounds', () => {
  const answer = (correct: boolean) => ({ stepId: 'step.mcq', correct, tries: correct ? 1 : 2 }) as const;
  const later = new Date(now.getTime() + 1000);
  let progress = finishLesson(recordAnswer(newProgress(now), adding!, answer(false), now), adding!, now);
  progress = finishLesson(recordAnswer(progress, adding!, answer(true), later), adding!, later);
  progress = finishLesson(recordAnswer(progress, dots!, answer(false), later), dots!, later);
  // Started again and not finished: that is no result yet.
  progress = recordAnswer(progress, dots!, answer(true), later);
  expect(resultsOf(progress, lessons)).toEqual({ right: 1, answers: 2, points: progress.xp });
  expect(resultsOf(progress, [dots!])).toEqual({ right: 0, answers: 1, points: 10 });
});
