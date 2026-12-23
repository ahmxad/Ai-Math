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
    progress: { ...learned, migrations: [{ fromVersion: 0, toVersion: 1, migratedAt: later.toISOString() }] },
  });
});

test('a version that never existed is refused', () => {
  for (const schemaVersion of [-1, 0.5, '0', null]) {
    const file = JSON.parse(exportProgress(learned, now));
    file.progress.schemaVersion = schemaVersion;
    expect(importProgress(JSON.stringify(file), now), String(schemaVersion)).toMatchObject({ ok: false, reason: 'invalid-data' });
  }
});
