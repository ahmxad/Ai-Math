import { execFile } from 'node:child_process';
import { mkdtempSync, readFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { expect, test } from 'vitest';

/** Not `spawnSync`: it blocks the other tests of this file while their time already runs. */
const run = (command: string, ...args: string[]) =>
  new Promise<{ status: unknown; stdout: string; stderr: string }>(done =>
    execFile(command, args, (error, stdout, stderr) => done({ status: error ? error.code : 0, stdout, stderr })),
  );
const verify = (...args: string[]) => run('.venv/bin/python', 'scripts/verify-answers.py', ...args);

const questionIds = (dir: string): string[] => {
  const { steps, rules } = JSON.parse(readFileSync(`${dir}/lessons/checks.json`, 'utf8'));
  return [...steps.map((step: { id: string }) => step.id), ...rules.map((_: unknown, index: number) => `rules/${index}`)];
};

test.concurrent('proves every valid answer', async () => {
  const result = await verify('--strict', 'tests/fixtures/answers/valid');
  expect(result.stderr).toBe('');
  // Two of the fixture steps have nothing to calculate.
  expect(result.stdout).toContain(`passed: ${questionIds('tests/fixtures/answers/valid').length - 2} answer(s)`);
  expect(result.status).toBe(0);
});

test.concurrent('rejects every invalid answer and says where it is', async () => {
  const dir = 'tests/fixtures/answers/invalid';
  const result = await verify(dir);
  const rejected = [...result.stderr.matchAll(/question (\S+)/g)].map(match => match[1]);
  expect(rejected).toEqual(questionIds(dir));
  expect(result.stderr).toContain(
    'error lessons/checks.json\n' +
      '  unit unit.fixture, lesson lesson.invalid, question step.wrong-sum\n' +
      '  expected 6, verification gives 5\n',
  );
  expect(result.status).toBe(1);
});

test.concurrent('covers boss battles, the placement test and book examples', async () => {
  const result = await verify('tests/fixtures/content/valid');
  expect(result.stdout).toContain('passed: 10 answer(s)');
});

test.concurrent('empty content passes normally and fails in strict mode', async () => {
  const empty = mkdtempSync(join(tmpdir(), 'empty-content-'));
  expect((await verify(empty)).status).toBe(0);
  expect((await verify('--strict', empty)).status).toBe(1);
});

test.concurrent('refuses to run outside the project .venv', async () => {
  const result = await run('python3', 'scripts/verify-answers.py');
  expect(result.status).toBe(1);
  expect(result.stderr).toContain('npm run setup');
});

test.concurrent('random numbers catch a wrong formula without any algebra', async () => {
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
  expect(await run('.venv/bin/python', '-c', code)).toMatchObject({ stdout: 'caught\n', stderr: '' });
});
