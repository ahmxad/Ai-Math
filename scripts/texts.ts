/**
 * Every text that a learner reads, as plain lines for editing, and safely back into the JSON:
 *
 *   npm run texts -- export <file.txt> <what ...>    what: a lesson slug (with the symbols it teaches and its summary), or a path in src/content
 *   npm run texts -- apply <file.txt ...>            writes changed lines back. An unknown line is an error, and nothing else can change
 *   npm run texts -- measure [commit]                the numbers that parts B, D and E of docs/FINAL-STAGE.md are judged by, for each level
 *
 * A line is `where<TAB>text`. `@` names the JSON file, `#` is a comment. The paragraphs of a body, and the lines of an example, are joined with ` || `. An empty
 * `misconception` is taken out.
 */
import { execFileSync } from 'node:child_process';
import { globSync, readFileSync, writeFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import type { Expr, Lesson, LessonStep } from '../src/contracts/curriculum.ts';
import { isQuestion } from '../src/services/grading.ts';
import { evaluate } from '../src/services/math.ts';

type Json = string | number | boolean | null | Json[] | { [key: string]: Json };
const CONTENT = 'src/content';
const PARAGRAPH = ' || ';

/** Fields that are not read by anybody. A formula tree (`op`) is skipped as a whole. */
const SILENT = new Set(
  ('id unitId nodeId lessonId sectionId symbolId kind type operation numbers notation url variable check verification foundIn texts tables order answers contractVersion rules needs explains ' +
    'prerequisiteLessonIds introducesSymbolId usesSymbolIds namesSymbolIds bookSectionIds relatedSymbolIds lessonIds symbolIds leftPairId rightPairId criterion values parameterId startNodeId stepId allPassedStartNodeId nodes').split(' '),
);
const PREFIX = /^(?:step|objective|section|part|goal)\./;

const nameOf = (value: Json, index: number) =>
  value !== null && typeof value === 'object' && !Array.isArray(value) && typeof value.id === 'string' ? value.id.replace(PREFIX, '') : String(index);
/** Paragraphs: their number may change. Every other list keeps its length. */
const isBody = (key: string, value: Json): value is string[] =>
  (key === 'body' || key === 'lines') && Array.isArray(value) && value.every(item => typeof item === 'string');

function lines(value: Json, path: string[] = []): string[] {
  if (typeof value === 'string') return [`${path.join('.')}\t${value}`];
  if (value === null || typeof value !== 'object') return [];
  if (isBody(path.at(-1) ?? '', value)) return [`${path.join('.')}\t${value.join(PARAGRAPH)}`];
  if (Array.isArray(value)) return value.flatMap((item, index) => [...comment(item), ...lines(item, [...path, nameOf(item, index)])]);
  if ('op' in value) return [];
  return Object.entries(value).flatMap(([key, child]) => (SILENT.has(key) ? [] : lines(child, [...path, key])));
}

/** What the writer has to know and cannot change here. */
function comment(item: Json): string[] {
  if (item === null || typeof item !== 'object' || Array.isArray(item)) return [];
  const number = (expr: Json | undefined) => evaluate(expr as unknown as Expr);
  if (typeof item.type === 'string' && 'prompt' in item) {
    const { visual, answer } = item as { visual?: { kind: string; interactive: boolean }; answer?: Json };
    return [`# ${item.type}${answer ? `, answer ${number(answer)}` : ''}, picture: ${visual ? `${visual.kind}${visual.interactive ? ', movable' : ''}` : 'none'}`];
  }
  if (item.correct === true) return ['# the right choice'];
  if (item.isError === true) return ['# the wrong row'];
  if ('value' in item && 'feedback' in item && !('label' in item)) return [`# for the answer ${number(item.value)}`];
  if ('order' in item) return [`# for the order ${(item.order as string[]).join(' ')}`];
  if ('leftPairId' in item) return [`# for ${item.leftPairId} with ${item.rightPairId}`];
  return [];
}

const read = (path: string): Json => JSON.parse(readFileSync(path, 'utf8'));
const lessonPaths = globSync(`${CONTENT}/lessons/**/*.json`);

function filesFor(what: string): string[] {
  if (what.endsWith('.json')) return [`${CONTENT}/${what}`];
  const path = lessonPaths.find(path => path.endsWith(`/${what}.json`));
  if (!path) throw new Error(`There is no lesson ${what}`);
  const lesson = read(path) as unknown as Lesson;
  return [path, ...[lesson.introducesSymbolId, ...(lesson.namesSymbolIds ?? [])].flatMap(id => (id ? [`${CONTENT}/glossary/${id.replace('symbol.', '')}.json`] : []))];
}

/** Follows one line to its place, and puts the text there. */
function put(json: Json, path: string, text: string) {
  const keys = path.split('.');
  let at = json;
  const child = (value: Json, key: string): [Json, string | number] => {
    if (Array.isArray(value)) {
      const index = value.findIndex((item, index) => nameOf(item, index) === key);
      if (index < 0) throw new Error(`${path}: there is no ${key}`);
      return [value, index];
    }
    if (value === null || typeof value !== 'object' || !(key in value)) throw new Error(`${path}: there is no ${key}`);
    return [value, key];
  };
  for (const key of keys.slice(0, -1)) {
    const [box, index] = child(at, key);
    at = (box as Record<string | number, Json>)[index]!;
  }
  const last = keys.at(-1)!;
  if (last === 'misconception' && at !== null && typeof at === 'object' && !Array.isArray(at)) {
    if (text === '') delete at.misconception;
    // The reason stands between the explanation and the hint.
    else Object.assign(at, (({ explanation, hint }) => (delete at.explanation, delete at.misconception, delete at.hint, { explanation, misconception: text, hint }))(at as Record<string, Json>));
    return;
  }
  const [box, index] = child(at, last);
  const old = (box as Record<string | number, Json>)[index]!;
  // Some labels are empty on purpose.
  if (text.trim() === '' && old !== '') throw new Error(`${path}: the text is empty`);
  (box as Record<string | number, Json>)[index] = isBody(last, old) ? text.split(PARAGRAPH) : text;
}

const words = (text: string) => text.replace(/\$[^$]*\$/g, 'x').split(/\s+/).filter(Boolean).length;
const sentences = (text: string) => text.split(/(?<=[.!?])\s+/).filter(Boolean);

/** All texts of a step: what is said before an answer, and what is said after it. */
function texts(step: LessonStep) {
  const own = lines(step as unknown as Json).filter(line => !line.startsWith('#')).map(line => line.split('\t') as [string, string]);
  const isAfter = (path: string) => /feedback|Feedback|whyCorrect/.test(path);
  return {
    before: own.filter(([path]) => !isAfter(path) && !path.startsWith('visual') && path !== 'latex').map(([, text]) => text),
    after: own.filter(([path]) => isAfter(path)),
  };
}

function measure(commit: string | undefined) {
  const at = (path: string) => (commit ? execFileSync('git', ['show', `${commit}:${path}`], { encoding: 'utf8', maxBuffer: 1e8 }) : readFileSync(path, 'utf8'));
  const list = commit ? execFileSync('git', ['ls-tree', '-r', '--name-only', commit, `${CONTENT}/lessons`], { encoding: 'utf8' }).split('\n').filter(path => path.endsWith('.json')) : lessonPaths;
  const lessons = list.map(path => JSON.parse(at(path)) as Lesson);
  const { unitIds } = JSON.parse(at(`${CONTENT}/manifest.json`)) as { unitIds: string[] };
  const rows = unitIds.map((unitId, level) => {
    const steps = lessons.filter(lesson => lesson.unitId === unitId).flatMap(lesson => lesson.steps);
    const all = steps.map(texts);
    const before = all.flatMap(({ before }) => before.flatMap(text => text.split(PARAGRAPH)));
    const after = all.flatMap(({ after }) => after);
    const said = sentences(before.join(' '));
    const everything = [...before, ...after.map(([, text]) => text)].join(' ');
    const count = (pattern: RegExp) => everything.match(pattern)?.length ?? 0;
    const questions = steps.filter(isQuestion);
    return {
      level,
      'words in steps': words(before.join(' ')),
      'words in feedback': words(after.map(([, text]) => text).join(' ')),
      'sentences of 6 words or fewer, %': Math.round((100 * said.filter(text => words(text) <= 6).length) / said.length),
      '"You may have"': after.filter(([path, text]) => path.endsWith('misconception') && text.startsWith('You may have')).length,
      'stand, stands': count(/\bstands?\b/gi),
      chance: count(/\bchances?\b/gi),
      table: count(/\btables?\b/gi),
      questions: questions.length,
      'only an empty line': questions.filter(({ visual }) => visual?.kind === 'number-line' && !visual.interactive && visual.marks.length === 0).length,
      'no picture': questions.filter(({ visual }) => !visual).length,
    };
  });
  console.table(rows);
}

/** Every text of a file with its place, for the check of the words. */
export const textsOf = (file: object) =>
  lines(file as unknown as Json)
    .filter(line => !line.startsWith('#'))
    .map(line => ({ path: line.slice(0, line.indexOf('\t')), text: line.slice(line.indexOf('\t') + 1) }));

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  const [command, ...args] = process.argv.slice(2);
  if (command === 'export' && args.length > 1) {
    const [out, ...wanted] = args as [string, ...string[]];
    writeFileSync(out, `${wanted.flatMap(filesFor).map(path => [`@ ${path}`, ...lines(read(path))].join('\n')).join('\n\n')}\n`);
  } else if (command === 'apply' && args.length > 0) {
    const changed = new Map<string, Json>();
    const problems: string[] = [];
    for (const file of args) {
      let path = '';
      for (const line of readFileSync(file, 'utf8').split('\n')) {
        if (line.startsWith('@ ')) path = line.slice(2).trim();
        if (line.trim() === '' || /^[@#]/.test(line)) continue;
        const tab = line.indexOf('\t');
        if (!changed.has(path)) changed.set(path, read(path));
        try {
          if (tab < 0) throw new Error(`no tab in "${line.slice(0, 60)}"`);
          put(changed.get(path)!, line.slice(0, tab), line.slice(tab + 1).trimEnd());
        } catch (error) {
          problems.push(`${path}: ${(error as Error).message}`);
        }
      }
    }
    if (problems.length > 0) throw new Error(`Nothing is written:\n${problems.slice(0, 20).join("\n")}\n${problems.length} in all`);
    for (const [path, json] of changed) writeFileSync(path, `${JSON.stringify(json, null, 2)}\n`);
    console.log(`${changed.size} files written`);
  } else if (command === 'measure') measure(args[0]);
  else throw new Error('Usage: export, apply or measure. See the top of scripts/texts.ts');

}
