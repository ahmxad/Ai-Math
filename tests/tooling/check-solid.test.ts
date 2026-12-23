import { spawnSync } from 'node:child_process';
import { readFileSync } from 'node:fs';
import { expect, test } from 'vitest';
import { checkSource } from '../../scripts/check-solid.ts';

const fixture = (name: string) => readFileSync(`tests/fixtures/solid/${name}`, 'utf8');

test('accepts valid Solid 2 code', () => {
  expect(checkSource(fixture('valid.tsx'), 'valid.tsx')).toEqual([]);
});

test('reports exactly the lines that use Solid 1.x', () => {
  const code = fixture('invalid.tsx');
  const marked = code.split('\n').flatMap((line, i) => (/(\/\/|\{\/\*) BAD/.test(line) ? [i + 1] : []));
  const reported = checkSource(code, 'invalid.tsx').map(violation => violation.line);
  expect(marked.length).toBeGreaterThan(40);
  expect([...new Set(reported)]).toEqual(marked);
});

test('reports code it cannot parse instead of passing it', () => {
  expect(checkSource('const = ;', 'broken.ts')[0]?.message).toMatch(/cannot parse/);
});

test('the command prints file and location, and fails', () => {
  const run = spawnSync('npx', ['tsx', 'scripts/check-solid.ts', 'tests/fixtures/solid/invalid.tsx'], {
    encoding: 'utf8',
  });
  expect(run.status).toBe(1);
  expect(run.stderr).toMatch(/tests\/fixtures\/solid\/invalid\.tsx:2:\d+ "solid-js\/web" is Solid 1\.x/);
});
