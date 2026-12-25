import { CONTRACT_VERSION } from '../contracts/curriculum.ts';
import {
  PROGRESS_SCHEMA_VERSION,
  type BadgeProgress,
  type Booster,
  type FsrsCardData,
  type LearnerProgress,
  type LessonAttempt,
  type MigrationRecord,
  type Mistake,
  type NodeProgress,
  type ProgressExport,
  type ProgressImportResult,
  type Streak,
} from '../contracts/progress.ts';
import { countDay, levelFor, localDate, pointsFor } from './rewards.ts';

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
  startNodeId: nullable(text),
  goalId: nullable(text),
  coins: count,
  streak: object<Streak>({
    currentDays: count,
    longestDays: count,
    lastActiveDate: nullable(day),
    daysLearned: count,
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
  mistakes: list(object<Mistake>({ lessonId: text, stepId: text, madeAt: instant, said: nullable(text), why: nullable(text) })),
  bookmarks: list(text),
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

/** Hands the backup to the browser as a file to download. */
export function downloadBackup(progress: LearnerProgress, now: Date): void {
  const url = URL.createObjectURL(new Blob([exportProgress(progress, now)], { type: 'application/json' }));
  const link = document.createElement('a');
  link.href = url;
  link.download = `ai-math-quest-${now.toISOString().slice(0, 10)}.json`;
  link.click();
  // Safari starts the download a moment after the click.
  setTimeout(() => URL.revokeObjectURL(url), 60_000);
}

type Fields = Record<string, unknown>;
type Failure = Extract<ProgressImportResult, { ok: false }>;

/** Each entry turns the version of its key into the next one. Never change one that was released. */
const MIGRATIONS: Readonly<Record<number, (old: Fields) => Fields>> = {
  // Version 1 made the draft final without changing a field.
  0: old => old,
  // Level 4 split one lesson into three. Whoever finished it has finished these. The attempts stay as they were.
  1: old => {
    if (!isObject(old.nodes)) return old;
    const { 'node.slope-of-a-curve': finished, ...nodes } = old.nodes;
    if (!isObject(finished) || finished.status !== 'completed') return old;
    const parts = ['node.slope-between', 'node.slope-at-a-place', 'node.derivative'];
    return { ...old, nodes: { ...Object.fromEntries(parts.map(id => [id, finished])), ...nodes } };
  },
  // Level 7 moved the second half of one lesson into a lesson of its own. Whoever finished the old one has seen both.
  2: old => {
    if (!isObject(old.nodes)) return old;
    const finished = old.nodes['node.memory-of-squares'];
    if (!isObject(finished) || finished.status !== 'completed') return old;
    return { ...old, nodes: { 'node.fair-start': finished, ...old.nodes } };
  },
  // Points and days came later than the lessons. The saved answers say what a learner has earned until now.
  3: old => {
    if (!isObject(old.streak) || !Array.isArray(old.attempts) || count(old.xp, 'xp')) return old;
    const attempts = old.attempts.filter(isObject);
    const seen = new Set<unknown>();
    const points = attempts
      .filter(({ finishedAt }) => finishedAt !== null)
      .map(({ lessonId, answers }) => {
        const isFirst = !seen.has(lessonId);
        seen.add(lessonId);
        return pointsFor(Array.isArray(answers) ? answers.filter(answer => answer?.correct === true).length : 0, isFirst);
      });
    const xp = points.reduce((sum, own) => sum + own, old.xp as number); // Checked above.
    const days = attempts
      .flatMap(({ startedAt, finishedAt }) => [startedAt, finishedAt])
      .filter(value => instant(value, '') === null)
      .map(value => localDate(new Date(value as string))); // Checked in the line before.
    const streak = [...new Set(days)].sort().reduce(countDay, { ...old.streak, daysLearned: 0 } as unknown as Streak); // The check at the end covers it.
    return { ...old, xp, level: levelFor(xp), streak, startNodeId: null };
  },
  // The notebook of mistakes came later than the answers. They say which questions were wrong at first, but not what was answered.
  4: old => {
    const mistakes = new Map<string, Fields>();
    for (const { lessonId, startedAt, answers } of Array.isArray(old.attempts) ? old.attempts.filter(isObject) : []) {
      for (const { stepId, correct } of Array.isArray(answers) ? answers.filter(isObject) : []) {
        const key = `${lessonId} ${stepId}`;
        mistakes.delete(key);
        if (correct === false) mistakes.set(key, { lessonId, stepId, madeAt: startedAt, said: null, why: null });
      }
    }
    return { ...old, goalId: null, mistakes: [...mistakes.values()] };
  },
  // Bookmarks are new.
  5: old => ({ ...old, bookmarks: [] }),
};

/** Brings progress of any known version up to date, and checks every field of the result. */
export function upgradeProgress(saved: Fields, now: Date): ProgressImportResult {
  const fail = (reason: Failure['reason'], detail: string): Failure => ({ ok: false, reason, detail });
  const from = saved.schemaVersion;
  if (typeof from === 'number' && from > PROGRESS_SCHEMA_VERSION) {
    return fail('newer-version', 'This backup was made with a newer version of the app. Update the app and try again.');
  }
  let progress = saved;
  for (let version = from as number; version < PROGRESS_SCHEMA_VERSION; version++) {
    const migrate = MIGRATIONS[version];
    if (!migrate) break; // Not a version that ever existed: the check below says so.
    const record: MigrationRecord = { fromVersion: version, toVersion: version + 1, migratedAt: now.toISOString() };
    const old = migrate(progress);
    const migrations = Array.isArray(old.migrations) ? [...old.migrations, record] : old.migrations;
    progress = { ...old, schemaVersion: version + 1, migrations };
  }
  const problem = checkProgress(progress, 'progress');
  if (problem) return fail('invalid-data', `This backup file is damaged and cannot be used (${problem}).`);
  // Every field was checked above.
  return {
    ok: true,
    progress: progress as unknown as LearnerProgress,
    migratedFrom: progress === saved ? null : (from as number),
  };
}

/** Reads a backup. The file may come from anywhere, so every field is checked. */
export function importProgress(source: string, now: Date): ProgressImportResult {
  const fail = (reason: Failure['reason']): Failure => ({
    ok: false,
    reason,
    detail: 'This file is not an AI Math Quest backup.',
  });
  let file: unknown;
  try {
    file = JSON.parse(source);
  } catch {
    return fail('not-json');
  }
  if (!isObject(file) || file.format !== 'ai-math-quest-progress' || !isObject(file.progress)) {
    return fail('wrong-format');
  }
  return upgradeProgress(file.progress, now);
}
