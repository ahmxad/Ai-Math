import { globSync, readFileSync } from 'node:fs';
import katex from 'katex';
import { expect, test } from 'vitest';

/** Classes that KaTeX gives to letters from the fonts that the build leaves out. */
const LEFT_OUT = /class="[^"]*\b(?:mathit|textit|mathfrak|textfrak|mathboldfrak|mathtt|texttt|mathscr|textscr|mathsf|textsf|mathboldsf|mathitsf)\b/;

test('no formula of the course needs a font that the build leaves out', () => {
  const formulas = new Set<string>();
  const collect = (value: unknown, key = ''): void => {
    if (typeof value === 'string') {
      const found = /latex/i.test(key) ? [value] : [...value.matchAll(/(?<!\\)\$((?:\\.|[^$\\])+)\$/g)].map(([, formula]) => formula!);
      found.forEach(formula => formulas.add(formula));
    } else if (value && typeof value === 'object') {
      for (const [name, part] of Object.entries(value)) collect(part, Array.isArray(value) ? key : name);
    }
  };
  for (const file of globSync('src/content/**/*.json')) collect(JSON.parse(readFileSync(file, 'utf8')));
  expect(formulas.size).toBeGreaterThan(2000);
  const bad = [...formulas].filter(formula => LEFT_OUT.test(katex.renderToString(formula, { output: 'html', throwOnError: false })));
  expect(bad).toEqual([]);
  // The check itself works.
  expect(katex.renderToString('\\mathfrak{g}', { output: 'html' })).toMatch(LEFT_OUT);
});
