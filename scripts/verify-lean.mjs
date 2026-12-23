/**
 * Checks the formal proofs in formal/: `npm run verify:lean [-- project directory]`.
 *
 * Passes only if Lean's kernel accepted a complete proof of every claim in claims.json:
 *   1. versions are pinned to matching stable releases;
 *   2. no project file contains a proof hole or a way around the kernel;
 *   3. every file builds without errors or warnings;
 *   4. leanchecker replays the compiled proofs through the kernel once more;
 *   5. each claim's theorem depends on nothing but Lean's three standard axioms;
 *   6. each claim points at content that exists.
 */
import { spawn } from 'node:child_process';
import { readdirSync, readFileSync } from 'node:fs';
import { homedir } from 'node:os';
import { delimiter, join, relative, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const REPO = resolve(import.meta.dirname, '..');
const STANDARD_AXIOMS = new Set(['propext', 'Classical.choice', 'Quot.sound']);
const FORBIDDEN =
  /\b(sorry|sorryAx|admit|axiom|native_decide|ofReduceBool|ofReduceNat|trustCompiler|skipKernelTC|addDeclWithoutChecking|unsafe|implemented_by|extern|run_cmd|run_elab|run_meta|warningAsError)\b/g;
const STABLE = /^v\d+\.\d+\.\d+$/;

/** Each kernel replay needs up to 1.5 GB, so only a few run at once. */
const PARALLEL_JOBS = 3;

class VerificationError extends Error {}

/** Blanks out comments and strings but keeps line breaks, so reported line numbers stay right. */
export function stripLean(source) {
  let out = '';
  let depth = 0;
  for (let i = 0; i < source.length; ) {
    const pair = source.slice(i, i + 2);
    if (pair === '/-') {
      depth++;
      i += 2;
    } else if (depth > 0) {
      if (pair === '-/') depth--;
      if (source[i] === '\n') out += '\n';
      i += pair === '-/' ? 2 : 1;
    } else if (pair === '--') {
      while (i < source.length && source[i] !== '\n') i++;
    } else if (source[i] === '"') {
      const literal = /^"(?:[^"\\]|\\[\s\S])*"?/.exec(source.slice(i))[0];
      out += '""' + literal.replace(/[^\n]/g, '');
      i += literal.length;
    } else {
      out += source[i++];
    }
  }
  return out;
}

export function forbiddenConstructs(source) {
  return stripLean(source)
    .split('\n')
    .flatMap((line, i) => [...line.matchAll(FORBIDDEN)].map(match => ({ line: i + 1, word: match[1] })));
}

function checkPins(formal) {
  const toolchain = readFileSync(join(formal, 'lean-toolchain'), 'utf8').trim();
  const lean = toolchain.replace('leanprover/lean4:', '');
  if (!STABLE.test(lean)) throw new VerificationError(`lean-toolchain must name a stable release, not "${toolchain}"`);
  const mathlib = /name = "mathlib"[^[]*?rev = "([^"]*)"/.exec(readFileSync(join(formal, 'lakefile.toml'), 'utf8'))?.[1];
  const locked = JSON.parse(readFileSync(join(formal, 'lake-manifest.json'), 'utf8')).packages.find(
    entry => entry.name === 'mathlib',
  )?.inputRev;
  if (mathlib !== lean || locked !== lean) {
    throw new VerificationError(`Lean ${lean}, Mathlib ${mathlib} and lake-manifest.json ${locked} must be the same release`);
  }
  return lean;
}

function checkSources(formal) {
  const files = readdirSync(join(formal, 'AiMath'), { recursive: true, encoding: 'utf8' })
    .filter(path => path.endsWith('.lean'))
    .sort();
  const problems = files.flatMap(path =>
    forbiddenConstructs(readFileSync(join(formal, 'AiMath', path), 'utf8')).map(
      ({ line, word }) => `AiMath/${path}:${line}: "${word}" is not allowed in accepted proofs`,
    ),
  );
  if (files.length === 0) problems.push('there are no proof files in AiMath/');
  if (problems.length > 0) throw new VerificationError(problems.join('\n'));
  return files.map(path => `AiMath.${path.replace(/\.lean$/, '').replaceAll('/', '.')}`);
}

function mathlibImports(formal, module) {
  const source = stripLean(readFileSync(join(formal, `${module.replaceAll('.', '/')}.lean`), 'utf8'));
  return [...source.matchAll(/^(?:public )?(?:meta )?import (?:all )?(Mathlib\S*)/gm)].map(match => match[1]);
}

function contentIds(dir) {
  const ids = new Set();
  const collect = value => {
    if (typeof value !== 'object' || value === null) return;
    if (typeof value.id === 'string') ids.add(value.id);
    Object.values(value).forEach(collect);
  };
  for (const path of readdirSync(dir, { recursive: true, encoding: 'utf8' })) {
    if (path.endsWith('.json')) collect(JSON.parse(readFileSync(join(dir, path), 'utf8')));
  }
  return ids;
}

export function claimProblems(claims, knownContentIds) {
  const problems = [];
  const seen = new Set();
  if (claims.length === 0) problems.push('claims.json lists no claims');
  for (const claim of claims) {
    const { id, statement, theorem, contentIds: linked } = claim;
    if (!/^claim\.[a-z0-9]+(-[a-z0-9]+)*$/.test(id)) problems.push(`"${id}" must look like "claim.lower-case-words"`);
    if (seen.has(id)) problems.push(`duplicate claim "${id}"`);
    seen.add(id);
    if (typeof statement !== 'string' || statement === '') problems.push(`${id}: needs a statement`);
    // Only plain names: this text is placed in a Lean file.
    if (!/^AiMath(\.[A-Za-z_][A-Za-z0-9_']*)+$/.test(theorem)) problems.push(`${id}: "${theorem}" is not a theorem name in AiMath`);
    if (!Array.isArray(linked)) problems.push(`${id}: needs a contentIds list`);
    else for (const target of linked) if (!knownContentIds.has(target)) problems.push(`${id}: content "${target}" does not exist`);
  }
  return problems;
}

async function verify(formal, content) {
  const lean = checkPins(formal);
  const modules = checkSources(formal);
  const claims = JSON.parse(readFileSync(join(formal, 'claims.json'), 'utf8'));
  const problems = claimProblems(claims, contentIds(content));
  if (problems.length > 0) throw new VerificationError(problems.join('\n'));

  const env = { ...process.env, PATH: `${process.env.PATH}${delimiter}${join(homedir(), '.elan/bin')}` };
  /** Resolves with the output of a successful command. */
  const lake = (args, input = '') =>
    new Promise((done, fail) => {
      const run = spawn('lake', args, { cwd: formal, env });
      let output = '';
      run.stdout.setEncoding('utf8').on('data', text => (output += text));
      run.stderr.setEncoding('utf8').on('data', text => (output += text));
      run.on('error', error =>
        fail(error.code === 'ENOENT' ? new VerificationError('Lean is not installed. See docs/FORMAL-VERIFICATION.md') : error),
      );
      run.on('close', status =>
        status === 0 ? done(output) : fail(new VerificationError(`lake ${args.join(' ')} failed:\n${output}`)),
      );
      run.stdin.on('error', () => {}); // The command ended early; `close` reports why.
      run.stdin.end(input);
    });

  // Without the downloaded cache, lake would silently spend hours compiling Mathlib.
  const imports = [...new Set(modules.flatMap(name => mathlibImports(formal, name)))];
  if (imports.length > 0) {
    await lake(['build', '--no-build', ...imports]).catch(error => {
      if (!error.message.startsWith('lake build')) throw error;
      throw new VerificationError('Mathlib is not (fully) downloaded. Run: cd formal && lake exe cache get');
    });
  }
  await lake(['build', '--wfail']);

  const program = [
    ...modules.map(name => `import ${name}`),
    // `theorem`: a definition with the same name would prove nothing.
    'open Lean Elab Command in',
    'elab "#claim " n:ident : command => do',
    '  let some (.thmInfo _) := (← getEnv).find? n.getId | throwError "{n.getId} is not a theorem"',
    '  let axioms ← liftCoreM (collectAxioms n.getId)',
    '  IO.println s!"{n.getId}: {axioms.toList}"',
    ...claims.map(claim => `#claim ${claim.theorem}`),
  ].join('\n');
  let report = '';
  const jobs = [
    async () => (report = await lake(['env', 'lean', '--stdin'], program)),
    ...modules.map(name => () => lake(['env', 'leanchecker', name])),
  ];
  const worker = async () => {
    for (let job = jobs.shift(); job; job = jobs.shift()) await job();
  };
  await Promise.all(Array.from({ length: PARALLEL_JOBS }, worker));

  for (const { id, theorem } of claims) {
    const axioms = report.split('\n').find(line => line.startsWith(`${theorem}: [`));
    if (!axioms) throw new VerificationError(`${id}: Lean did not report on ${theorem}:\n${report}`);
    const names = axioms.slice(theorem.length + 3, -1).split(', ').filter(Boolean);
    const extra = names.filter(name => !STANDARD_AXIOMS.has(name));
    if (extra.length > 0) throw new VerificationError(`${id}: ${theorem} depends on unproved ${extra.join(', ')}`);
  }

  const unlinked = claims.filter(claim => claim.contentIds.length === 0).length;
  console.log(`Lean ${lean} accepted ${claims.length} claim(s) in ${modules.length} module(s)`);
  if (unlinked > 0) console.log(`${unlinked} claim(s) are not linked to content yet`);
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  const formal = resolve(process.argv[2] ?? join(REPO, 'formal'));
  try {
    await verify(formal, join(REPO, 'src/content'));
  } catch (error) {
    if (!(error instanceof VerificationError)) throw error;
    console.error(error.message);
    console.error(`Lean verification failed in ${relative(process.cwd(), formal) || '.'}`);
    process.exitCode = 1;
  }
}
