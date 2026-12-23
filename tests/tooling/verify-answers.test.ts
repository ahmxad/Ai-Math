import { spawnSync } from 'node:child_process';
import { mkdtempSync, readFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { expect, test } from 'vitest';

const verify = (...args: string[]) =>
  spawnSync('.venv/bin/python', ['scripts/verify-answers.py', ...args], { encoding: 'utf8' });

const questionIds = (dir: string): string[] => {
  const { steps, rules } = JSON.parse(readFileSync(`${dir}/lessons/checks.json`, 'utf8'));
  return [...steps.map((step: { id: string }) => step.id), ...rules.map((_: unknown, index: number) => `rules/${index}`)];
};

test.concurrent('proves every valid answer', () => {
  const run = verify('--strict', 'tests/fixtures/answers/valid');
  expect(run.stderr).toBe('');
  // Two of the fixture steps have nothing to calculate.
  expect(run.stdout).toContain(`passed: ${questionIds('tests/fixtures/answers/valid').length - 2} answer(s)`);
  expect(run.status).toBe(0);
});

test.concurrent('rejects every invalid answer and says where it is', () => {
  const dir = 'tests/fixtures/answers/invalid';
  const run = verify(dir);
  const rejected = [...run.stderr.matchAll(/question (\S+)/g)].map(match => match[1]);
  expect(rejected).toEqual(questionIds(dir));
  expect(run.stderr).toContain(
    'error lessons/checks.json\n' +
      '  unit unit.fixture, lesson lesson.invalid, question step.wrong-sum\n' +
      '  expected 6, verification gives 5\n',
  );
  expect(run.status).toBe(1);
});

test.concurrent('covers boss battles, the placement test and book examples', () => {
  const run = verify('tests/fixtures/content/valid');
  expect(run.stdout).toContain('passed: 10 answer(s)');
});

test.concurrent('empty content passes normally and fails in strict mode', () => {
  const empty = mkdtempSync(join(tmpdir(), 'empty-content-'));
  expect(verify(empty).status).toBe(0);
  expect(verify('--strict', empty).status).toBe(1);
});

test.concurrent('refuses to run outside the project .venv', () => {
  const run = spawnSync('python3', ['scripts/verify-answers.py'], { encoding: 'utf8' });
  expect(run.status).toBe(1);
  expect(run.stderr).toContain('npm run setup');
});

test.concurrent('random numbers catch a wrong formula without any algebra', () => {
  const code = [
    'import runpy, sympy as sp',
    'verifier = runpy.run_path("scripts/verify-answers.py")',
    'x = sp.Symbol("x", real=True)',
    'verifier["try_numbers"](x * 2, x + x)',
    'try:',
    '    verifier["try_numbers"](x**2, x**2 + sp.Rational(1, 10**9))',
    'except verifier["Mismatch"]:',
    '    print("caught")',
  ].join('\n');
  expect(spawnSync('.venv/bin/python', ['-c', code], { encoding: 'utf8' })).toMatchObject({ stdout: 'caught\n', stderr: '' });
});
