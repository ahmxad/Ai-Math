/**
 * Prepares this checkout for development: `npm run setup`.
 *
 * Installs only into ./node_modules and ./.venv, so every worktree sets itself up
 * independently. Safe to run again at any time.
 */
import { spawnSync } from 'node:child_process';
import { existsSync, readFileSync } from 'node:fs';
import { resolve } from 'node:path';

const repo = resolve(import.meta.dirname, '..');
const venvPython = resolve(repo, '.venv/bin/python');
const MIN_PYTHON = [3, 10];

function fail(message) {
  console.error(`setup: ${message}`);
  process.exit(1);
}

function run(command, args) {
  console.log(`\n> ${command} ${args.join(' ')}`);
  const { status, error } = spawnSync(command, args, { cwd: repo, stdio: 'inherit' });
  if (error) fail(`cannot run ${command}: ${error.message}`);
  if (status !== 0) fail(`${command} exited with status ${status}`);
}

/** Version of a Python interpreter as [major, minor], or null if it does not run. */
function pythonVersion(python) {
  const { status, stdout } = spawnSync(python, ['-c', 'import sys; print(*sys.version_info[:2])'], {
    encoding: 'utf8',
  });
  return status === 0 ? stdout.trim().split(' ').map(Number) : null;
}

const { engines } = JSON.parse(readFileSync(resolve(repo, 'package.json'), 'utf8'));
const required = engines.node.replace('>=', '').split('.').map(Number);
const current = process.versions.node.split('.').map(Number);
if (current[0] < required[0] || (current[0] === required[0] && current[1] < required[1])) {
  fail(`Node.js ${engines.node} is required, this is ${process.version}. See README.md, "Local setup"`);
}

const version = pythonVersion('python3');
if (!version) fail('python3 was not found');
if (version[0] !== MIN_PYTHON[0] || version[1] < MIN_PYTHON[1]) {
  fail(`Python ${MIN_PYTHON.join('.')} or newer is required, python3 is ${version.join('.')}`);
}

run('npm', ['ci']);

if (existsSync(resolve(repo, '.venv')) && !pythonVersion(venvPython)) {
  fail('.venv exists but its Python does not run. Delete .venv and run setup again');
}
if (!existsSync(venvPython)) run('python3', ['-m', 'venv', '.venv']);
run(venvPython, ['-m', 'pip', 'install', '--disable-pip-version-check', '--requirement', 'requirements-dev.txt']);
run(venvPython, ['scripts/verify-answers.py', '--smoke']);

console.log(`\nSetup complete: Node.js ${process.version}, Python ${version.join('.')}.`);
