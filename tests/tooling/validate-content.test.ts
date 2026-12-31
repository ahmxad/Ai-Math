import { spawnSync } from 'node:child_process';
import { cpSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { expect, test } from 'vitest';
import { validateContent } from '../../scripts/validate-content.ts';

const VALID = 'tests/fixtures/content/valid';

/** Validates a copy of the valid fixture after changing the value at `pointer` in `file`. */
async function problemsAfter(file: string, pointer: string, value: unknown): Promise<readonly string[]> {
  const dir = mkdtempSync(join(tmpdir(), 'content-'));
  try {
    cpSync(VALID, dir, { recursive: true });
    const path = join(dir, file);
    const data = JSON.parse(readFileSync(path, 'utf8'));
    const keys = pointer.split('/');
    const last = keys.pop() ?? '';
    const parent = keys.reduce((node, key) => node[key], data);
    if (value === undefined) delete parent[last];
    else parent[last] = value;
    writeFileSync(path, JSON.stringify(data));
    return (await validateContent(dir)).problems;
  } finally {
    rmSync(dir, { recursive: true });
  }
}

test('accepts valid content, also in strict mode', async () => {
  expect(await validateContent(VALID, true)).toEqual({ problems: [], fileCount: 14 });
});

const LESSON = 'lessons/adding.json';
const ONE_PLUS_TWO = JSON.parse(readFileSync(join(VALID, LESSON), 'utf8')).steps[3].verification.check;
const table = (...all: number[][][]) => ({
  kind: 'matrix-grid', altText: 'A table.', interactive: false, matrices: all.map(rows => ({ label: '', rows })),
});
const CONCEPTUAL = { kind: 'conceptual', rationale: 'Fixture.' };

test.concurrent.each<[name: string, file: string, pointer: string, value: unknown, expected: RegExp]>([
  // A. unique ids
  ['duplicate symbol id', 'glossary/cdot.json', 'id', 'symbol.plus', /glossary\/plus\.json#\/id: duplicate id "symbol\.plus", first declared at glossary\/cdot\.json#\/id/],
  ['duplicate lesson id', 'lessons/dots.json', 'id', 'lesson.adding', /duplicate id "lesson\.adding"/],
  ['duplicate node id', 'manifest.json', 'nodes/1/id', 'node.adding', /manifest\.json#\/nodes\/1\/id: duplicate id/],
  ['duplicate step id', LESSON, 'steps/1/id', 'step.story', /duplicate step id/],
  ['badly formed id', 'badges/first.json', 'id', 'badge.First One', /must look like/],
  // B. formulas
  ['malformed latex field', LESSON, 'steps/0/latex', '\\frac{1}{', /lessons\/adding\.json#\/steps\/0\/latex: invalid LaTeX/],
  ['malformed inline formula', LESSON, 'steps/0/prompt', 'See $x^$ here', /#\/steps\/0\/prompt: invalid LaTeX/],
  ['unbalanced dollar', LESSON, 'steps/0/prompt', 'It costs $5', /unbalanced/],
  // Pictures of tables
  ['table with uneven rows', LESSON, 'steps/0/visual', table([[1, 2], [3]]), /rows of a table must be equally long/],
  ['table with a column without a name', LESSON, 'steps/0/visual', { ...table([[1, 2]]), matrices: [{ label: '', rows: [[1, 2]], columnNames: ['rain'] }] }, /one name for each row/],
  ['tables that cannot be multiplied', LESSON, 'steps/0/visual', { ...table([[1, 2]], [[1, 2]]), product: true }, /as many columns in the first/],
  ['row that does not exist', LESSON, 'steps/0/visual', { ...table([[1, 2]]), selected: { row: 2 } }, /selected row or column does not exist/],
  // C. symbols
  ['dangling symbol', LESSON, 'usesSymbolIds', ['symbol.none'], /"symbol\.none" does not exist/],
  ['dangling related symbol', 'glossary/plus.json', 'relatedSymbolIds', ['symbol.none'], /glossary\/plus\.json#\/relatedSymbolIds\/0/],
  ['symbol without Decoder entry', LESSON, 'steps/0/latex', '\\sum x', /"\\sum" has no Symbol Decoder entry/],
  // D. prerequisite graph
  ['missing prerequisite', 'manifest.json', 'nodes/1/prerequisites', ['node.none'], /prerequisite "node\.none" of "node\.dots" does not exist/],
  ['cycle', 'manifest.json', 'nodes/1/prerequisites', ['node.boss'], /prerequisite cycle: node\.dots -> node\.boss -> node\.dots/],
  ['locked forever', 'manifest.json', 'nodes/1/prerequisites', ['node.boss'], /"node\.chest" can never be unlocked/],
  ['root with prerequisites', 'manifest.json', 'nodes/0/prerequisites', ['node.dots'], /root node "node\.adding" must not have prerequisites/],
  ['undeclared root', 'manifest.json', 'nodes/1/prerequisites', [], /"node\.dots" has no prerequisites but is not listed/],
  ['core path behind a branch', 'manifest.json', 'nodes/1/prerequisites', ['node.extra'], /which is on the optional branch "branch\.extra"/],
  ['disconnected branch', 'manifest.json', 'nodes/4/branchId', null, /no node connects branch "branch\.extra"/],
  // E. references
  ['lesson with unknown unit', LESSON, 'unitId', 'unit.none', /lessons\/adding\.json#\/unitId: "unit\.none" does not exist/],
  ['node with unknown lesson', 'manifest.json', 'nodes/0/content/lessonId', 'lesson.none', /"lesson\.none" does not exist/],
  ['lesson without a node', 'manifest.json', 'nodes/0/content/lessonId', 'lesson.dots', /no map node shows "lesson\.adding"/],
  ['prerequisite lesson that comes later', LESSON, 'prerequisiteLessonIds', ['lesson.dots'], /does not come before this lesson/],
  ['section with unknown lesson', 'book/basics.json', 'sections/0/lessonIds', ['lesson.none'], /book\/basics\.json#\/sections\/0\/lessonIds\/0/],
  ['chapter with unknown unit', 'book/basics.json', 'unitId', 'unit.none', /book\/basics\.json#\/unitId/],
  ['chest with unknown node', 'manifest.json', 'chests/0/nodeId', 'node.none', /#\/chests\/0\/nodeId/],
  ['boss with unknown node', 'bosses/first.json', 'nodeId', 'node.none', /bosses\/first\.json#\/nodeId/],
  ['badge with unknown boss', 'badges/first.json', 'criterion/bossId', 'boss.none', /badges\/first\.json#\/criterion\/bossId/],
  ['placement with unknown question', 'placement-test.json', 'groups/0/questions/0/stepId', 'step.none', /"lesson\.adding" has no question "step\.none"/],
  ['placement that asks a story', 'placement-test.json', 'groups/0/questions/0/stepId', 'step.story', /has no question "step\.story"/],
  ['placement question of another topic', 'placement-test.json', 'groups/0/questions/0', { lessonId: 'lesson.dots', stepId: 'step.which' }, /does not belong to this topic/],
  ['placement without a start from zero', 'placement-test.json', 'groups/0/startNodeId', 'node.dots', /must be the first lesson/],
  ['placement topics out of order', 'placement-test.json', 'groups/1/startNodeId', 'node.adding', /must come after the start of the topic before it/],
  ['placement that nobody can pass', 'placement-test.json', 'groups/1/passPoints', 2, /must be between 1 and 1/],
  // The course map
  ['lesson without a part', 'course-map.json', 'parts/0/lessonIds', ['lesson.adding', 'lesson.dots'], /"lesson\.extra" is not in its place/],
  ['part out of order', 'course-map.json', 'parts/0/lessonIds', ['lesson.dots', 'lesson.adding', 'lesson.extra'], /"lesson\.adding" is not in its place/],
  ['part of another unit', 'course-map.json', 'parts/0/unitId', 'unit.none', /all must belong to "unit\.none"/],
  ['lesson that rests on a later one', 'course-map.json', 'needs/lesson.adding', ['lesson.dots'], /"lesson\.dots" does not come before this lesson/],
  ['lesson that rests on nothing, but shows a symbol', 'course-map.json', 'needs/lesson.dots', [], /shows "symbol\.plus", but does not rest on "lesson\.adding"/],
  ['lesson that is missing in the course map', 'course-map.json', 'needs/lesson.dots', undefined, /is missing "lesson\.dots"/],
  ['sign that a lesson explains but does not show', 'course-map.json', 'explains', { 'lesson.adding': ['symbol.cdot'] }, /does not show "symbol\.cdot"/],
  ['goal without a lesson', 'course-map.json', 'goals/0/lessonId', 'lesson.none', /"lesson\.none" does not exist/],
  ['symbol that nobody can describe', 'search-words.json', 'symbols/symbol.plus', undefined, /is missing "symbol\.plus"/],
  // F. answer specifications
  ['missing check', LESSON, 'steps/5/check', undefined, /lessons\/adding\.json:\d+: does not match Lesson/],
  ['calculable mcq marked conceptual', LESSON, 'steps/1/verification', CONCEPTUAL, /#\/steps\/1: is calculable/],
  ['calculable build marked conceptual', LESSON, 'steps/3/verification', CONCEPTUAL, /#\/steps\/3: is calculable/],
  ['calculable pairs marked conceptual', LESSON, 'steps/4/verification', CONCEPTUAL, /#\/steps\/4: is calculable/],
  ['calculable lines marked conceptual', LESSON, 'steps/7/verification', CONCEPTUAL, /#\/steps\/7: is calculable/],
  ['choice without a value', LESSON, 'steps/1/choices/1/value', undefined, /every choice needs a `value`/],
  ['line without a check', LESSON, 'steps/7/lines/0/check', undefined, /every line and the correction need a `check`/],
  ['build mistake without a check', LESSON, 'steps/3/mistakes/0/check', undefined, /every mistake needs a `check`, or null/],
  ['symbol that is not listed', LESSON, 'introducesSymbolId', null, /shows "symbol\.plus" but does not list it/],
  ['rule that no step shows', LESSON, 'rules', [{ latex: 'a + b = b + a', check: ONE_PLUS_TWO }], /no step shows "a \+ b = b \+ a"/],
  ['unknown token in the answer', LESSON, 'steps/3/answers/0', ['three'], /token "three" does not exist/],
  // Shape, from the TypeScript contracts
  ['step without a visual', LESSON, 'steps/0/visual', undefined, /does not match Lesson/],
  ['wrong choice without feedback', LESSON, 'steps/1/choices/1/feedback', undefined, /does not match Lesson/],
  ['unknown field', LESSON, 'steps/0/colour', 'red', /does not match Lesson.*\n?.*colour/],
])('rejects %s', async (_name, file, pointer, value, expected) => {
  expect((await problemsAfter(file, pointer, value)).join('\n')).toMatch(expected);
});

test.concurrent('two correct choices are rejected', async () => {
  const correct = { id: 'b', label: '$3$', value: { op: 'rat', num: 3, den: 1 }, correct: true };
  expect((await problemsAfter(LESSON, 'steps/1/choices/1', correct)).join('\n')).toMatch(/exactly one choice/);
});

test.concurrent('rejects a symbol that no earlier lesson teaches', async () => {
  const dir = mkdtempSync(join(tmpdir(), 'content-'));
  try {
    cpSync(VALID, dir, { recursive: true });
    const file = join(dir, LESSON);
    const lesson = JSON.parse(readFileSync(file, 'utf8'));
    writeFileSync(file, JSON.stringify({ ...lesson, introducesSymbolId: null, usesSymbolIds: ['symbol.plus'] }));
    expect((await validateContent(dir)).problems.join('\n')).toMatch(/no lesson before this one teaches "symbol\.plus"/);
  } finally {
    rmSync(dir, { recursive: true });
  }
});

test('the command reports invalid content and fails', () => {
  const run = spawnSync('npx', ['tsx', 'scripts/validate-content.ts', 'tests/fixtures/content/invalid'], {
    encoding: 'utf8',
  });
  expect(run.status).toBe(1);
  expect(run.stderr).toContain('4 problem(s)');
});

test('empty content passes normally and fails in strict mode', async () => {
  const empty = mkdtempSync(join(tmpdir(), 'content-'));
  expect(await validateContent(empty)).toEqual({ problems: [], fileCount: 0 });
  expect((await validateContent(empty, true)).problems).toContain('strict: no Lesson content has been authored');
});
