import { CONTRACT_VERSION } from '../contracts/curriculum.ts';
import {
  PROGRESS_SCHEMA_VERSION,
  type BadgeProgress,
  type Booster,
  type FsrsCardData,
  type LearnerProgress,
  type LessonAttempt,
  type MigrationRecord,
  type NodeProgress,
  type ProgressExport,
  type ProgressImportResult,
  type Streak,
} from '../contracts/progress.ts';

/** Returns where the first problem is, or null when the value is fine. */
type Check = (value: unknown, path: string) => string | null;

const when =
  (isValid: (value: unknown) => boolean): Check =>
  (value, path) =>
    isValid(value) ? null : path;
const isObject = (value: unknown): value is Record<string, unknown> =>
  typeof value === 'object' && value !== null && !Array.isArray(value);

const text = when(value => typeof value === 'string');
const flag = when(value => typeof value === 'boolean');
const amount = when(value => typeof value === 'number' && Number.isFinite(value) && value >= 0);
const count = when(value => Number.isSafeInteger(value) && (value as number) >= 0);
const share = when(value => typeof value === 'number' && value >= 0 && value <= 1);
const instant = when(
  value => typeof value === 'string' && /^\d{4}-\d\d-\d\dT[\d:.]+Z$/.test(value) && !Number.isNaN(Date.parse(value)),
);
const day = when(value => typeof value === 'string' && /^\d{4}-\d\d-\d\d$/.test(value));
const oneOf = (...allowed: readonly unknown[]) => when(value => allowed.includes(value));
const nullable =
  (check: Check): Check =>
  (value, path) =>
    value === null ? null : check(value, path);
const first = (problems: Iterable<string | null>) => [...problems].find(problem => problem !== null) ?? null;
const list =
  (check: Check): Check =>
  (value, path) =>
    Array.isArray(value) ? first(value.map((item, index) => check(item, `${path}[${index}]`))) : path;
const record =
  (check: Check): Check =>
  (value, path) =>
    isObject(value) ? first(Object.entries(value).map(([key, item]) => check(item, `${path}.${key}`))) : path;
/** The type makes the compiler ask for a check when a field is added to the contract. */
const object =
  <T>(fields: Readonly<Record<keyof T, Check>>): Check =>
  (value, path) =>
    isObject(value)
      ? first(Object.entries<Check>(fields).map(([key, check]) => check(value[key], `${path}.${key}`)))
      : path;

const checkProgress = object<LearnerProgress>({
  schemaVersion: oneOf(PROGRESS_SCHEMA_VERSION),
  createdAt: instant,
  updatedAt: instant,
  xp: count,
  level: count,
  coins: count,
  streak: object<Streak>({
    currentDays: count,
    longestDays: count,
    lastActiveDate: nullable(day),
    freezesOwned: count,
    frozenDates: list(day),
  }),
  boosters: list(object<Booster>({ kind: text, quantity: count, activeUntil: nullable(instant) })),
  badges: record(object<BadgeProgress>({ current: amount, target: amount, unlockedAt: nullable(instant) })),
  claimedChests: record(instant),
  nodes: record(
    object<NodeProgress>({
      status: oneOf('locked', 'available', 'in-progress', 'completed'),
      mastery: oneOf('new', 'learning', 'practised', 'mastered'),
      attemptCount: count,
      bestScore: nullable(share),
      completedAt: nullable(instant),
      lastPractisedAt: nullable(instant),
    }),
  ),
  attempts: list(
    object<LessonAttempt>({
      id: text,
      lessonId: text,
      startedAt: instant,
      finishedAt: nullable(instant),
      score: nullable(share),
      answers: list(object<LessonAttempt['answers'][number]>({ stepId: text, correct: flag, tries: count })),
    }),
  ),
  reviews: list(
    object<LearnerProgress['reviews'][number]>({
      subject: (value, path) =>
        isObject(value) && value.kind === 'lesson'
          ? text(value.lessonId, `${path}.lessonId`)
          : object<{ kind: unknown; symbolId: unknown }>({ kind: oneOf('symbol'), symbolId: text })(value, path),
      card: object<FsrsCardData>({
        due: instant,
        stability: amount,
        difficulty: amount,
        scheduled_days: amount,
        learning_steps: count,
        reps: count,
        lapses: count,
        state: oneOf(0, 1, 2, 3),
        last_review: nullable(instant),
      }),
    }),
  ),
  migrations: list(object<MigrationRecord>({ fromVersion: count, toVersion: count, migratedAt: instant })),
});

export function exportProgress(progress: LearnerProgress, now: Date): string {
  const file: ProgressExport = {
    format: 'ai-math-quest-progress',
    contractVersion: CONTRACT_VERSION,
    exportedAt: now.toISOString(),
    progress,
  };
  return JSON.stringify(file, null, 2);
}

/** Reads a backup. The file may come from anywhere, so every field is checked. */
export function importProgress(source: string): ProgressImportResult {
  const fail = (reason: Extract<ProgressImportResult, { ok: false }>['reason'], detail: string) =>
    ({ ok: false, reason, detail }) as const;
  let file: unknown;
  try {
    file = JSON.parse(source);
  } catch {
    return fail('not-json', 'This file is not an AI Math Quest backup.');
  }
  if (!isObject(file) || file.format !== 'ai-math-quest-progress' || !isObject(file.progress)) {
    return fail('wrong-format', 'This file is not an AI Math Quest backup.');
  }
  const version = file.progress.schemaVersion;
  if (typeof version === 'number' && version > PROGRESS_SCHEMA_VERSION) {
    return fail('newer-version', 'This backup was made by a newer version of the app. Update the app and try again.');
  }
  const problem = checkProgress(file.progress, 'progress');
  if (problem) return fail('invalid-data', `This backup is damaged and was not used (${problem}).`);
  // Every field was checked above.
  return { ok: true, progress: file.progress as unknown as LearnerProgress, migratedFrom: null };
}
