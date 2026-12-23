/** Tests the parts of the Lean check that need no Lean. `npm run verify:lean` runs the rest. */
import { expect, test } from 'vitest';
import { claimProblems, forbiddenConstructs } from '../../scripts/verify-lean.mjs';

test.each([
  ['theorem t : 1 = 2 := by\n  sorry', 2, 'sorry'],
  ['theorem t : 1 = 2 := by admit', 1, 'admit'],
  ['axiom cheat : 1 = 2', 1, 'axiom'],
  ['private axiom cheat : 1 = 2', 1, 'axiom'],
  ['theorem t : 1 = 1 := by native_decide', 1, 'native_decide'],
  ['set_option debug.skipKernelTC true', 1, 'skipKernelTC'],
  ['/- fine -/ axiom cheat : 1 = 2', 1, 'axiom'],
  ['/- outer /- inner -/ still\ncomment -/\naxiom cheat : 1 = 2', 3, 'axiom'],
  ['def s := "-- not a comment"; axiom cheat : 1 = 2', 1, 'axiom'],
  ['def s := "/-"\naxiom cheat : 1 = 2', 2, 'axiom'],
])('finds the proof hole in %j', (source, line, word) => {
  expect(forbiddenConstructs(source)).toEqual([{ line, word }]);
});

test('ignores comments, strings and longer names', () => {
  const source = '-- sorry\n/-- no axiom needed -/\ndef sorryless := "admit"\n#check axiom_free';
  expect(forbiddenConstructs(source)).toEqual([]);
});

const claim = { id: 'claim.a', statement: 'A.', theorem: 'AiMath.a', contentIds: ['lesson.a'] };

test('accepts a complete claim', () => {
  expect(claimProblems([claim], new Set(['lesson.a']))).toEqual([]);
});

test.each([
  ['unknown content', [claim], /content "lesson\.a" does not exist/],
  ['duplicate id', [claim, claim], /duplicate claim/],
  ['foreign theorem', [{ ...claim, theorem: 'Nat.add_comm' }], /not a theorem name in AiMath/],
  ['code as theorem name', [{ ...claim, theorem: 'AiMath.a\naxiom x : False' }], /not a theorem name/],
  ['missing statement', [{ ...claim, statement: '' }], /needs a statement/],
  ['no claims', [], /lists no claims/],
])('rejects %s', (_name, claims, expected) => {
  expect(claimProblems(claims, new Set()).join('\n')).toMatch(expected);
});
