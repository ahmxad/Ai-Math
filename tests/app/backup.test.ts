import { expect, test } from 'vitest';
import type { Lesson } from '../../src/contracts/curriculum.ts';
import type { LearnerProgress } from '../../src/contracts/progress.ts';
import { exportProgress, importProgress } from '../../src/services/backup.ts';
import { finishLesson, newProgress, recordAnswer } from '../../src/services/progress.ts';
import adding from '../fixtures/content/valid/lessons/adding.json' with { type: 'json' };

const lesson = adding as unknown as Lesson; // JSON widens literals; the content validator checks this file.
const now = new Date('2026-01-31T09:30:00.000Z');
const learned: LearnerProgress = {
  ...finishLesson(recordAnswer(newProgress(now), lesson, { stepId: 'step.mcq', correct: true, tries: 1 }, now), lesson, now),
  reviews: [
    {
      subject: { kind: 'symbol', symbolId: 'symbol.plus' },
      card: {
        due: now.toISOString(), stability: 2.3, difficulty: 5, scheduled_days: 2, learning_steps: 0,
        reps: 1, lapses: 0, state: 2, last_review: null,
      },
    },
  ],
};

test('a backup restores exactly what was saved', () => {
  expect(importProgress(exportProgress(learned, now), now)).toEqual({ ok: true, progress: learned, migratedFrom: null });
});

test('files that are not backups are refused', () => {
  expect(importProgress('hello', now)).toMatchObject({ ok: false, reason: 'not-json' });
  for (const source of ['[]', 'null', '{}', '{"format":"other","progress":{}}']) {
    expect(importProgress(source, now), source).toMatchObject({ ok: false, reason: 'wrong-format' });
  }
});

test('a backup from a newer app is refused, not guessed at', () => {
  const newer = exportProgress({ ...learned, schemaVersion: 99 } as unknown as LearnerProgress, now);
  expect(importProgress(newer, now)).toMatchObject({ ok: false, reason: 'newer-version' });
});

test('damaged data is refused, and the message says where the damage is', () => {
  const damage = (change: (progress: any) => void) => { // any: the point is to break the type
    const file = JSON.parse(exportProgress(learned, now));
    change(file.progress);
    const result = importProgress(JSON.stringify(file), now);
    return result.ok ? 'accepted' : result.detail;
  };
  expect(damage(progress => delete progress.nodes)).toContain('progress.nodes');
  expect(damage(progress => (progress.nodes['node.adding'].bestScore = 7))).toContain('progress.nodes.node.adding.bestScore');
  expect(damage(progress => (progress.attempts[0].answers[0].tries = 'x'))).toContain('attempts[0].answers[0].tries');
  expect(damage(progress => (progress.attempts[0].startedAt = 'yesterday'))).toContain('attempts[0].startedAt');
  expect(damage(progress => (progress.reviews[0].subject = { kind: 'cat' }))).toContain('reviews[0].subject.kind');
  expect(damage(progress => (progress.xp = -1))).toContain('progress.xp');
});

test('a backup of version 0 is brought up to date without losing anything', () => {
  const later = new Date('2026-12-24T08:00:00.000Z');
  const old = JSON.parse(exportProgress(learned, now));
  old.contractVersion = 0;
  old.progress.schemaVersion = 0;
  expect(importProgress(JSON.stringify(old), later)).toEqual({
    ok: true,
    migratedFrom: 0,
    progress: {
      ...learned,
      migrations: [
        { fromVersion: 0, toVersion: 1, migratedAt: later.toISOString() },
        { fromVersion: 1, toVersion: 2, migratedAt: later.toISOString() },
        { fromVersion: 2, toVersion: 3, migratedAt: later.toISOString() },
      ],
    },
  });
});

test('whoever finished the lesson that was split has finished the lessons that replace it', () => {
  const migrate = (nodes: object, schemaVersion = 1) => {
    const file = JSON.parse(exportProgress(learned, now));
    file.progress.schemaVersion = schemaVersion;
    file.progress.nodes = nodes;
    const result = importProgress(JSON.stringify(file), now);
    if (!result.ok) throw new Error(result.detail);
    expect(result.progress.attempts).toEqual(learned.attempts);
    return result.progress.nodes;
  };
  const finished = learned.nodes['node.adding'];
  const started = { ...finished, status: 'in-progress', completedAt: null };
  expect(migrate({ 'node.adding': finished, 'node.slope-of-a-curve': finished })).toEqual({
    'node.adding': finished,
    'node.slope-between': finished,
    'node.slope-at-a-place': finished,
    'node.derivative': finished,
  });
  expect(migrate({ 'node.slope-of-a-curve': started })).toEqual({ 'node.slope-of-a-curve': started });
  expect(migrate({ 'node.adding': finished })).toEqual({ 'node.adding': finished });

  const squares = 'node.memory-of-squares';
  expect(migrate({ [squares]: finished }, 2)).toEqual({ [squares]: finished, 'node.fair-start': finished });
  expect(migrate({ [squares]: started }, 2)).toEqual({ [squares]: started });
});

test('a version that never existed is refused', () => {
  for (const schemaVersion of [-1, 0.5, '0', null]) {
    const file = JSON.parse(exportProgress(learned, now));
    file.progress.schemaVersion = schemaVersion;
    expect(importProgress(JSON.stringify(file), now), String(schemaVersion)).toMatchObject({ ok: false, reason: 'invalid-data' });
  }
});
