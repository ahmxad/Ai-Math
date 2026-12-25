/**
 * Learner progress contracts, version 1.
 *
 * Plain JSON, stored locally. This describes what is saved, not game rules: how much XP
 * a lesson gives or when a level is reached is decided elsewhere. There is deliberately
 * no energy, lives or lockout state, because practice is never restricted.
 */
import type {
  BadgeId,
  ChestId,
  CONTRACT_VERSION,
  GoalId,
  LessonId,
  NodeId,
  StepId,
  SymbolId,
} from './curriculum.ts';

/** Bump on every incompatible change to `LearnerProgress`, together with a migration in `backup.ts`. */
export const PROGRESS_SCHEMA_VERSION = 6;

/** UTC instant, for example `2026-01-31T09:30:00.000Z`. */
export type IsoDateTime = string;
/** Calendar day in the learner's own time zone, for example `2026-01-31`. */
export type LocalDate = string;

export interface Streak {
  readonly currentDays: number;
  readonly longestDays: number;
  readonly lastActiveDate: LocalDate | null;
  /** All days with at least one answer. Never gets smaller. */
  readonly daysLearned: number;
  readonly freezesOwned: number;
  /** Days a freeze kept the streak alive. */
  readonly frozenDates: readonly LocalDate[];
}

/** Optional bonus. Never required for learning. */
export interface Booster {
  readonly kind: string;
  readonly quantity: number;
  readonly activeUntil: IsoDateTime | null;
}

export interface BadgeProgress {
  readonly current: number;
  readonly target: number;
  /** `null` until unlocked. */
  readonly unlockedAt: IsoDateTime | null;
}

export type NodeStatus = 'locked' | 'available' | 'in-progress' | 'completed';
export type MasteryLevel = 'new' | 'learning' | 'practised' | 'mastered';

export interface NodeProgress {
  readonly status: NodeStatus;
  readonly mastery: MasteryLevel;
  readonly attemptCount: number;
  /** Share of correct answers, 0 to 1. `null` before the first finished attempt. */
  readonly bestScore: number | null;
  readonly completedAt: IsoDateTime | null;
  readonly lastPractisedAt: IsoDateTime | null;
}

export interface LessonAttempt {
  readonly id: string;
  readonly lessonId: LessonId;
  readonly startedAt: IsoDateTime;
  /** `null` while unfinished, so a lesson can be resumed. */
  readonly finishedAt: IsoDateTime | null;
  /** Share of correct answers, 0 to 1. */
  readonly score: number | null;
  readonly answers: readonly {
    readonly stepId: StepId;
    readonly correct: boolean;
    readonly tries: number;
  }[];
}

/** A question whose last first try was wrong. It leaves the list when a first try is right. */
export interface Mistake {
  readonly lessonId: LessonId;
  readonly stepId: StepId;
  readonly madeAt: IsoDateTime;
  /** What the learner answered, as text with formulas. `null` when it was a movement or an order, or came from an older version. */
  readonly said: string | null;
  /** What the app explained about it then. */
  readonly why: string | null;
}

/**
 * The ts-fsrs `Card`, with dates as ISO strings. `last_review` is `null` for new cards.
 * Field names follow ts-fsrs so a card converts back without a mapping table.
 */
export interface FsrsCardData {
  readonly due: IsoDateTime;
  readonly stability: number;
  readonly difficulty: number;
  readonly scheduled_days: number;
  readonly learning_steps: number;
  readonly reps: number;
  readonly lapses: number;
  /** 0 New, 1 Learning, 2 Review, 3 Relearning. */
  readonly state: 0 | 1 | 2 | 3;
  readonly last_review: IsoDateTime | null;
}

export type ReviewSubject =
  | { readonly kind: 'lesson'; readonly lessonId: LessonId }
  | { readonly kind: 'symbol'; readonly symbolId: SymbolId };

export interface ReviewItem {
  readonly subject: ReviewSubject;
  readonly card: FsrsCardData;
}

export interface MigrationRecord {
  readonly fromVersion: number;
  readonly toVersion: number;
  readonly migratedAt: IsoDateTime;
}

export interface LearnerProgress {
  readonly schemaVersion: typeof PROGRESS_SCHEMA_VERSION;
  readonly createdAt: IsoDateTime;
  readonly updatedAt: IsoDateTime;
  readonly xp: number;
  readonly level: number;
  /** Where the learner chose to start after the placement test. `null` means at the first lesson. */
  readonly startNodeId: NodeId | null;
  /** The paper that the learner wants to read. It decides which lessons are suggested. `null` means the whole course. */
  readonly goalId: GoalId | null;
  /** Earned in the app only; never bought. */
  readonly coins: number;
  readonly streak: Streak;
  readonly boosters: readonly Booster[];
  readonly badges: Readonly<Partial<Record<BadgeId, BadgeProgress>>>;
  readonly claimedChests: Readonly<Partial<Record<ChestId, IsoDateTime>>>;
  readonly nodes: Readonly<Partial<Record<NodeId, NodeProgress>>>;
  readonly attempts: readonly LessonAttempt[];
  readonly reviews: readonly ReviewItem[];
  /** The oldest first, and each question at most once. */
  readonly mistakes: readonly Mistake[];
  /** Lessons and symbols to find again, the oldest first. */
  readonly bookmarks: readonly (LessonId | SymbolId)[];
  readonly migrations: readonly MigrationRecord[];
}

/** The file a learner downloads as a backup. */
export interface ProgressExport {
  readonly format: 'ai-math-quest-progress';
  readonly contractVersion: typeof CONTRACT_VERSION;
  readonly exportedAt: IsoDateTime;
  readonly progress: LearnerProgress;
}

/**
 * Result of reading a backup. An import file is untrusted input: validate it fully,
 * migrate it if it is older, and never replace existing progress on failure.
 */
export type ProgressImportResult =
  | {
      readonly ok: true;
      readonly progress: LearnerProgress;
      readonly migratedFrom: number | null;
    }
  | {
      readonly ok: false;
      readonly reason: 'not-json' | 'wrong-format' | 'newer-version' | 'invalid-data';
      readonly detail: string;
    };
