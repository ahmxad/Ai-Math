/** Points, levels, days and badges. They only ever grow: nothing here can take something away. */
import type { Badge } from '../contracts/curriculum.ts';
import type { LearnerProgress, LocalDate, Streak } from '../contracts/progress.ts';
import type { LessonInfo } from './content.ts';
import { doneIn } from './journey.ts';

export const XP_FIRST_FINISH = 10;
export const XP_RIGHT_ANSWER = 2;

/** Points needed to reach a level: 0, 50, 150, 300, 500 ... Each level takes 50 points more than the one before. */
export const xpForLevel = (level: number) => 25 * level * (level - 1);

/** The other way round: the largest level whose points are reached. */
export const levelFor = (xp: number) => Math.floor((1 + Math.sqrt(1 + (4 * xp) / 25)) / 2);

/** What one lesson brings. Practising again counts too. */
export const pointsFor = (rightAnswers: number, isFirstFinish: boolean) =>
  rightAnswers * XP_RIGHT_ANSWER + (isFirstFinish ? XP_FIRST_FINISH : 0);

export function addXp(progress: LearnerProgress, points: number): LearnerProgress {
  const xp = progress.xp + points;
  return { ...progress, xp, level: levelFor(xp) };
}

/** The calendar day where the learner is. */
export const localDate = (now: Date): LocalDate =>
  [now.getFullYear(), now.getMonth() + 1, now.getDate()].map(part => String(part).padStart(2, '0')).join('-');

const daysBetween = (from: LocalDate, to: LocalDate) => Math.round((Date.parse(to) - Date.parse(from)) / 86_400_000);
/** One day off never ends a row of days. */
const LARGEST_GAP = 2;

/** Counts a day on which the learner answered something. A second answer on the same day changes nothing. */
export function countDay(streak: Streak, today: LocalDate): Streak {
  const gap = streak.lastActiveDate === null ? Infinity : daysBetween(streak.lastActiveDate, today);
  // The clock was ahead and is right again. Go on from today, or no day would count until then.
  if (gap < -1) return { ...streak, lastActiveDate: today };
  // The day before today can be a journey to another time zone.
  if (gap <= 0) return streak;
  const currentDays = gap <= LARGEST_GAP ? streak.currentDays + 1 : 1;
  return {
    ...streak,
    currentDays,
    longestDays: Math.max(streak.longestDays, currentDays),
    lastActiveDate: today,
    daysLearned: streak.daysLearned + 1,
  };
}

/** The row of days that is still going on, or 0. The app says nothing about one that ended. */
export function daysInARow({ lastActiveDate, currentDays }: Streak, today: LocalDate): number {
  const gap = lastActiveDate === null ? Infinity : daysBetween(lastActiveDate, today);
  return gap >= -1 && gap <= LARGEST_GAP ? currentDays : 0;
}

export interface BadgeState {
  readonly badge: Badge;
  readonly current: number;
  readonly target: number;
  readonly isEarned: boolean;
}

export function badgeState(badge: Badge, progress: LearnerProgress, lessons: readonly LessonInfo[]): BadgeState {
  const { criterion } = badge;
  const countOf = (own: readonly LessonInfo[]) => ({ current: doneIn(progress, { lessons: own }), target: own.length });
  const count = () => {
    switch (criterion.kind) {
      case 'lesson-completed':
        return countOf(lessons.filter(({ id }) => id === criterion.lessonId));
      case 'unit-completed':
        return countOf(lessons.filter(({ unitId }) => unitId === criterion.unitId));
      case 'lessons-completed':
        return { current: doneIn(progress, { lessons }), target: criterion.count };
      case 'days-learned':
        return { current: progress.streak.daysLearned, target: criterion.days };
      default:
        return { current: 0, target: 1 };
    }
  };
  const { current, target } = count();
  // A badge stays earned when a later version adds lessons to a level.
  const isEarned = Boolean(progress.badges[badge.id]?.unlockedAt) || (target > 0 && current >= target);
  return { badge, current: Math.min(current, target), target, isEarned };
}

/** Writes down every badge that was reached, with the time. */
export function earnBadges(
  progress: LearnerProgress,
  badges: readonly Badge[],
  lessons: readonly LessonInfo[],
  now: Date,
): LearnerProgress {
  const reached = badges
    .filter(({ id }) => !progress.badges[id]?.unlockedAt)
    .map(badge => badgeState(badge, progress, lessons))
    .filter(({ isEarned }) => isEarned)
    .map(({ badge, current, target }) => [badge.id, { current, target, unlockedAt: now.toISOString() }]);
  return reached.length ? { ...progress, badges: { ...progress.badges, ...Object.fromEntries(reached) } } : progress;
}

/** What the last finished round of a lesson brought: its points, and the badges that came with it. */
export function rewardsOf(progress: LearnerProgress, lesson: Pick<LessonInfo, 'id' | 'nodeId'>, badges: readonly Badge[]) {
  const attempt = progress.attempts.findLast(({ lessonId, finishedAt }) => lessonId === lesson.id && finishedAt);
  if (!attempt) return { points: 0, badges: [], isFirst: false };
  const isFirst = progress.nodes[lesson.nodeId]?.completedAt === attempt.finishedAt;
  return {
    isFirst,
    points: pointsFor(attempt.answers.filter(({ correct }) => correct).length, isFirst),
    badges: badges.filter(({ id }) => progress.badges[id]?.unlockedAt === attempt.finishedAt),
  };
}

/** What the learner has done in these lessons: the answers of the last finished round of each, and all points that they brought. */
export function resultsOf(progress: LearnerProgress, lessons: readonly Pick<LessonInfo, 'id' | 'nodeId'>[]) {
  const sum = { right: 0, answers: 0, points: 0 };
  for (const { id, nodeId } of lessons) {
    const rounds = progress.attempts.filter(({ lessonId, finishedAt }) => lessonId === id && finishedAt);
    const rightIn = (round: (typeof rounds)[number] | undefined) => round?.answers.filter(({ correct }) => correct).length ?? 0;
    sum.right += rightIn(rounds.at(-1));
    sum.answers += rounds.at(-1)?.answers.length ?? 0;
    for (const round of rounds) sum.points += pointsFor(rightIn(round), progress.nodes[nodeId]?.completedAt === round.finishedAt);
  }
  return sum;
}
