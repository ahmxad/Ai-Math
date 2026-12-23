/**
 * Runs every check side by side: `npm run check`. They do not depend on each other.
 * Prints each check's own output when it ends, and fails if any of them failed.
 * `--skip=verify:lean` leaves one out, for a machine that cannot run it. It must then run elsewhere.
 */
import { spawn } from 'node:child_process';

const ALL = [
  'typecheck',
  'check:solid',
  'test',
  'validate:content',
  'check:methods',
  'check:reviews',
  'verify:answers',
  'verify:sympy',
  'verify:lean',
  'build',
];
const skipped = process.argv.slice(2).map(argument => argument.replace(/^--skip=/, ''));
const unknown = skipped.filter(name => !ALL.includes(name));
if (unknown.length > 0) throw new Error(`There is no check called ${unknown.join(', ')}`);
const CHECKS = ALL.filter(name => !skipped.includes(name));

const seconds = since => `${((Date.now() - since) / 1000).toFixed(1)} s`;
const start = Date.now();

const run = name =>
  new Promise(done => {
    const child = spawn('npm', ['run', '--silent', name]);
    let output = '';
    child.stdout.setEncoding('utf8').on('data', text => (output += text));
    child.stderr.setEncoding('utf8').on('data', text => (output += text));
    child.on('error', error => (output += error.message));
    child.on('close', status => {
      const passed = status === 0;
      console.log(`\n=== ${name}: ${passed ? 'passed' : 'FAILED'} in ${seconds(start)}\n${output.trim()}`);
      done(passed ? [] : [name]);
    });
  });

const failed = (await Promise.all(CHECKS.map(run))).flat();
console.log(
  failed.length > 0
    ? `\nFAILED: ${failed.join(', ')}`
    : `\nAll ${CHECKS.length} checks passed in ${seconds(start)}`,
);
if (skipped.length > 0) console.log(`NOT RUN here: ${skipped.join(', ')}`);
process.exitCode = failed.length > 0 ? 1 : 0;
