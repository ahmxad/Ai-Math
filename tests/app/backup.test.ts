import { expect, test } from 'vitest';
import type { Lesson } from '../../src/contracts/curriculum.ts';
import type { LearnerProgress } from '../../src/contracts/progress.ts';
import { exportProgress, importProgress } from '../../src/services/backup.ts';
import { bookmark, finishLesson, newProgress, recordAnswer } from '../../src/services/progress.ts';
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
  // What version 3 did not have yet. The points and the day are worked out from the answers.
  Object.assign(old.progress, { xp: 0, level: 1 });
  old.progress.streak = { currentDays: 0, longestDays: 0, lastActiveDate: null, freezesOwned: 0, frozenDates: [] };
  delete old.progress.startNodeId;
  // What version 4 did not have yet.
  delete old.progress.goalId;
  delete old.progress.mistakes;
  // What version 5 did not have yet.
  delete old.progress.bookmarks;
  expect(importProgress(JSON.stringify(old), later)).toEqual({
    ok: true,
    migratedFrom: 0,
    progress: {
      ...learned,
      migrations: [
        { fromVersion: 0, toVersion: 1, migratedAt: later.toISOString() },
        { fromVersion: 1, toVersion: 2, migratedAt: later.toISOString() },
        { fromVersion: 2, toVersion: 3, migratedAt: later.toISOString() },
        { fromVersion: 3, toVersion: 4, migratedAt: later.toISOString() },
        { fromVersion: 4, toVersion: 5, migratedAt: later.toISOString() },
        { fromVersion: 5, toVersion: 6, migratedAt: later.toISOString() },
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

test('version 4 gets its notebook from the saved answers: the last first try of each question decides', () => {
  const file = JSON.parse(exportProgress(learned, now));
  file.progress.schemaVersion = 4;
  delete file.progress.goalId;
  delete file.progress.mistakes;
  const attempt = (day: string, ...answers: [string, boolean][]) => ({
    id: day, lessonId: 'lesson.adding', startedAt: `${day}T12:00:00.000Z`, finishedAt: null, score: null,
    answers: answers.map(([stepId, correct]) => ({ stepId, correct, tries: 1 })),
  });
  file.progress.attempts = [
    attempt('2026-01-01', ['step.a', false], ['step.b', false], ['step.c', true]),
    attempt('2026-01-02', ['step.a', true], ['step.c', false]),
  ];
  const result = importProgress(JSON.stringify(file), now);
  if (!result.ok) throw new Error(result.detail);
  expect(result.progress.goalId).toBeNull();
  expect(result.progress.mistakes).toEqual([
    { lessonId: 'lesson.adding', stepId: 'step.b', madeAt: '2026-01-01T12:00:00.000Z', said: null, why: null },
    { lessonId: 'lesson.adding', stepId: 'step.c', madeAt: '2026-01-02T12:00:00.000Z', said: null, why: null },
  ]);
});

test('version 5 gets an empty list of bookmarks, and a backup keeps them', () => {
  const file = JSON.parse(exportProgress(learned, now));
  file.progress.schemaVersion = 5;
  delete file.progress.bookmarks;
  expect(importProgress(JSON.stringify(file), now)).toMatchObject({ ok: true, migratedFrom: 5, progress: { bookmarks: [] } });
  const marked = bookmark(bookmark(learned, 'lesson.adding', true, now), 'symbol.sum', true, now);
  expect(importProgress(exportProgress(marked, now), now)).toMatchObject({ ok: true, progress: { bookmarks: ['lesson.adding', 'symbol.sum'] } });
  expect(bookmark(marked, 'lesson.adding', false, now).bookmarks).toEqual(['symbol.sum']);
  file.progress.schemaVersion = 6;
  file.progress.bookmarks = [7];
  expect(importProgress(JSON.stringify(file), now)).toMatchObject({ ok: false, reason: 'invalid-data' });
});

test('a version that never existed is refused', () => {
  for (const schemaVersion of [-1, 0.5, '0', null]) {
    const file = JSON.parse(exportProgress(learned, now));
    file.progress.schemaVersion = schemaVersion;
    expect(importProgress(JSON.stringify(file), now), String(schemaVersion)).toMatchObject({ ok: false, reason: 'invalid-data' });
  }
});

test('points and days of version 3 are worked out from the saved lessons', () => {
  const attempt = (lessonId: string, day: string, right: number, isFinished = true) => ({
    id: `${lessonId}@${day}`,
    lessonId,
    startedAt: `${day}T12:00:00.000Z`,
    finishedAt: isFinished ? `${day}T12:10:00.000Z` : null,
    score: null,
    answers: [0, 1, 2].map(n => ({ stepId: `step.${n}`, correct: n < right, tries: 1 })),
  });
  const file = JSON.parse(exportProgress(learned, now));
  Object.assign(file.progress, { schemaVersion: 3, xp: 0, level: 1 });
  file.progress.streak = { currentDays: 0, longestDays: 0, lastActiveDate: null, freezesOwned: 0, frozenDates: [] };
  delete file.progress.startNodeId;
  file.progress.attempts = [
    attempt('lesson.a', '2026-01-01', 3),
    attempt('lesson.a', '2026-01-02', 1),
    attempt('lesson.b', '2026-01-10', 0),
    attempt('lesson.c', '2026-01-10', 2, false),
  ];
  const result = importProgress(JSON.stringify(file), now);
  // 10 + 6 for the first time, 2 for practising again, 10 for the second lesson, nothing yet for the open one.
  expect(result).toMatchObject({
    ok: true,
    progress: {
      xp: 28,
      level: 1,
      startNodeId: null,
      nodes: learned.nodes,
      streak: { currentDays: 1, longestDays: 2, lastActiveDate: '2026-01-10', daysLearned: 3 },
    },
  });
});
