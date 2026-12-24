/** Spaced review: a finished lesson comes back with one question, after longer and longer breaks. */
import { fsrs, Rating, type Card } from 'ts-fsrs';
import type { Lesson, LessonStep } from '../contracts/curriculum.ts';
import type { FsrsCardData, LearnerProgress } from '../contracts/progress.ts';
import type { LessonInfo } from './content.ts';
import { isQuestion } from './grading.ts';
import { addXp, countDay, localDate, XP_RIGHT_ANSWER } from './rewards.ts';

/** One round is short, however many lessons are due. */
export const ROUND = 5;

// Days only: nobody has to come back in ten minutes. No chance in it, so that two open tabs agree.
const scheduler = fsrs({ enable_fuzz: false, enable_short_term: false });
const NEW: FsrsCardData = {
  due: '1970-01-01T00:00:00.000Z', stability: 0, difficulty: 0, scheduled_days: 0,
  learning_steps: 0, reps: 0, lapses: 0, state: 0, last_review: null,
};

const save = (card: Card): FsrsCardData => ({
  due: card.due.toISOString(),
  stability: card.stability,
  difficulty: card.difficulty,
  scheduled_days: card.scheduled_days,
  learning_steps: card.learning_steps,
  reps: card.reps,
  lapses: card.lapses,
  state: card.state,
  last_review: card.last_review?.toISOString() ?? null,
});
const answered = (card: FsrsCardData, correct: boolean, now: Date) =>
  save(scheduler.next(card, now, correct ? Rating.Good : Rating.Again).card);

/** The card of a finished lesson. Before the first review it follows from the day the lesson was finished. */
export function cardOf(progress: LearnerProgress, lesson: LessonInfo): FsrsCardData | null {
  const node = progress.nodes[lesson.nodeId];
  if (node?.status !== 'completed' || !node.completedAt) return null;
  const saved = progress.reviews.find(({ subject }) => subject.kind === 'lesson' && subject.lessonId === lesson.id);
  return saved?.card ?? answered(NEW, true, new Date(node.completedAt));
}

const byDate = (progress: LearnerProgress, lessons: readonly LessonInfo[]) =>
  lessons
    .flatMap(lesson => {
      const card = cardOf(progress, lesson);
      return card ? [{ lesson, card }] : [];
    })
    .sort((a, b) => a.card.due.localeCompare(b.card.due));

/** The lessons for the next round, the longest waiting first. */
export const dueReviews = (progress: LearnerProgress, lessons: readonly LessonInfo[], now: Date) =>
  byDate(progress, lessons)
    .filter(({ card }) => card.due <= now.toISOString())
    .slice(0, ROUND);

/** When the next question comes back, or null while no lesson is finished. */
export const nextReviewAt = (progress: LearnerProgress, lessons: readonly LessonInfo[]) =>
  byDate(progress, lessons)[0]?.card.due ?? null;

/** Another question of the lesson each time. */
export function reviewStep(lesson: Lesson, card: FsrsCardData): LessonStep {
  const questions = lesson.steps.filter(isQuestion);
  // A lesson without a question shows its first page.
  return questions[(card.reps - 1) % questions.length] ?? lesson.steps[0];
}

export function recordReview(progress: LearnerProgress, lesson: LessonInfo, correct: boolean, now: Date): LearnerProgress {
  const card = cardOf(progress, lesson);
  if (!card) return progress;
  const others = progress.reviews.filter(({ subject }) => subject.kind !== 'lesson' || subject.lessonId !== lesson.id);
  return addXp(
    {
      ...progress,
      updatedAt: now.toISOString(),
      streak: countDay(progress.streak, localDate(now)),
      reviews: [...others, { subject: { kind: 'lesson', lessonId: lesson.id }, card: answered(card, correct, now) }],
    },
    correct ? XP_RIGHT_ANSWER : 0,
  );
}
