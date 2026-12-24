/** The course as a whole: things no single lesson file can show. */
import { globSync, readFileSync } from 'node:fs';
import { expect, test } from 'vitest';
import type { Lesson, LessonStepType, SymbolEntry } from '../../src/contracts/curriculum.ts';
import { symbolsIn, formulasIn } from '../../src/services/text.ts';

const read = <T>(pattern: string): T[] =>
  globSync(`src/content/${pattern}`).map(path => JSON.parse(readFileSync(path, 'utf8')) as T);
const lessons = read<Lesson>('lessons/**/*.json');
const symbols = read<SymbolEntry>('glossary/*.json');

test('the lessons use all seven step types', () => {
  const used = new Set(lessons.flatMap(({ steps }) => steps.map(({ type }) => type)));
  const all: LessonStepType[] = ['story', 'mcq', 'tap-build', 'match-pairs', 'fill-number', 'slider-lab', 'spot-error'];
  expect([...used].sort()).toEqual(all.sort());
});

test('every lesson lists the symbols its formulas show', () => {
  const missing = lessons.flatMap(lesson => {
    const listed = [lesson.introducesSymbolId, ...(lesson.namesSymbolIds ?? []), ...lesson.usesSymbolIds];
    const shown = new Set(lesson.steps.flatMap(formulasIn).flatMap(latex => symbolsIn(latex, symbols)));
    return [...shown].filter(({ id }) => !listed.includes(id)).map(({ id }) => `${lesson.id}: ${id}`);
  });
  expect(missing).toEqual([]);
});
