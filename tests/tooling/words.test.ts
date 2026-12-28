import { readFileSync } from 'node:fs';
import { expect, test } from 'vitest';
import { pattern, wordProblems } from '../../scripts/words.ts';
import type { Lesson } from '../../src/contracts/curriculum.ts';

/** Three lessons in a row, each with one text. Only the fields that the check reads. */
const lessons = (...texts: string[]) =>
  texts.map((text, i) => ({ id: `lesson.l${i}`, introducesSymbolId: null, steps: [{ id: 'step.a', type: 'story', body: [text] }] }) as unknown as Lesson);
const table = (row: string, planned = '') => `## Level 1${planned}\n\n| Word | In plain words | Lesson | Nickname | Not after it |\n|---|---|---|---|---|\n${row}\n`;
const SLOPE = '| slope | how steep | l1 | steepness | `steepness`, `start height (l2)` |';
const check = (row: string, texts: string[], planned?: string) => wordProblems(table(row, planned), lessons(...texts), []);

test.each<[name: string, row: string, texts: string[], expected: string[]]>([
  ['a word that is taught in time is fine', SLOPE, ['A line.', 'This is the **slope**.', 'Two slopes.'], []],
  ['its lesson must say it', SLOPE, ['A line.', 'A line.', 'A line.'], ['WORDS.md: no step of "l1" explains "slope" and sets it in bold']],
  ['its lesson must exist', '| slope | . | l9 | | |', ['A.', 'B.'], ['WORDS.md: "slope" names the lesson "l9", which does not exist']],
  ['it is not used too early', SLOPE, ['Two slopes.', 'The **slope**.'], ['l0#steps.a.body: uses "slope", which "l1" teaches later']],
  ['an everyday word may come earlier', '| value * | . | l1 | | |', ['Its value.', 'A **value**.'], []],
  ['the nickname is gone afterwards', SLOPE, ['Its steepness.', '**Slope**, or steepness.', 'Its steepness.'], ['l2#steps.a.body: uses "steepness"; since "l1" the word is "slope"']],
  ['an exception holds for one lesson', SLOPE, ['A.', 'The **slope**.', 'The start height.', 'The start height.'], ['l3#steps.a.body: uses "start height"; since "l1" the word is "slope"']],
  ['it says the word, but not in bold', SLOPE, ['A.', 'The slope.'], ['WORDS.md: no step of "l1" explains "slope" and sets it in bold']],
  ['only new words are in bold', SLOPE, ['A **line**.', 'The **slope**.'], ['l0#steps.a.body: "line" is in bold, but WORDS.md does not name it for this lesson']],
  ['a formula is not a word', SLOPE, ['See $slope$ here.', 'The **slope**.'], []],
])('%s', (_name, row, texts, expected) => {
  expect(check(row, texts)).toEqual(expected);
});

test('a planned level is not checked yet, but its lessons must exist', () => {
  expect(check(SLOPE, ['The slope.', 'A line.'], ' (planned)')).toEqual([]);
  expect(check('| slope | . | l9 | | |', ['A.'], ' (planned)')).toHaveLength(1);
});

test.each([
  ['axis', 'two axes'], ['matrix', 'both matrices'], ['query', 'its queries'], ['expand', 'We expanded it.'], ['derivative', 'Derivatives add.'],
  ['dot product', 'the dot-products'], ['substitute', 'by substituting'], ['index', 'two indices'], ['ReLU', 'relu'],
])('finds %s in “%s”', (word, text) => {
  expect(pattern(word).test(text)).toBe(true);
});
test.each(['determine', 'terminal', 'long-term'])('does not find term in “%s”', text => {
  expect(pattern('term').test(text)).toBe(false);
});

test('the list of the course can be read, and every word has a lesson', () => {
  const rows = readFileSync('docs/WORDS.md', 'utf8').split('\n').filter(line => /^\| (?!Word|-)/.test(line));
  expect(rows.length).toBeGreaterThan(100);
  for (const row of rows) expect(row.split('|')).toHaveLength(7);
});
