/**
 * Validates `src/content`.
 *
 *   tsx scripts/validate-content.ts [--strict] [content directory]
 *
 * 1. Shape: each JSON file is type-checked by tsc against src/contracts/curriculum.ts,
 *    so the contracts stay the only schema.
 * 2. Meaning: ids, references, prerequisite graph, formulas, answer keys.
 * 3. Words: docs/content/WORDS.md, for the content of the app.
 *
 * Whether the answers are mathematically right is scripts/verify-answers.py's job.
 */
import { execFile } from 'node:child_process';
import { existsSync, mkdtempSync, readdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join, relative, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import katex from 'katex';
import type {
  Badge,
  BookChapter,
  BossBattle,
  CourseMap,
  CurriculumManifest,
  Lesson,
  LessonStep,
  MapNode,
  PlacementTest,
  SearchWords,
  SymbolEntry,
  Unit,
  VisualSpec,
} from '../src/contracts/curriculum.ts';
import { restsOn } from '../src/services/course-map.ts';
import { isQuestion } from '../src/services/grading.ts';
import { symbolsIn } from '../src/services/text.ts';
import { unspokenCommands } from '../src/services/speech.ts';
import { wordProblems } from './words.ts';

const REPO = resolve(import.meta.dirname, '..');

/** The contract type each content file must satisfy, by location. */
const FILE_TYPES: readonly (readonly [pattern: RegExp, type: string])[] = [
  [/^manifest\.json$/, 'CurriculumManifest'],
  [/^placement-test\.json$/, 'PlacementTest'],
  [/^course-map\.json$/, 'CourseMap'],
  [/^search-words\.json$/, 'SearchWords'],
  [/^units\/.+\.json$/, 'Unit'],
  [/^lessons\/.+\.json$/, 'Lesson'],
  [/^bosses\/.+\.json$/, 'BossBattle'],
  [/^book\/.+\.json$/, 'BookChapter'],
  [/^glossary\/.+\.json$/, 'SymbolEntry'],
  [/^badges\/.+\.json$/, 'Badge'],
];

/** LaTeX commands that arrange or style a formula rather than carry meaning. */
const LAYOUT_COMMANDS = new Set(
  (
    'frac dfrac tfrac text textbf mathrm mathbf mathit mathbb mathcal boldsymbol operatorname ' +
    'left right big Big bigg Bigg begin end quad qquad displaystyle textstyle phantom hspace ' +
    'underbrace overbrace color textcolor dots boxed'
  ).split(' '),
);

const ID_PATTERN = /^[a-z]+\.[a-z0-9]+(-[a-z0-9]+)*$/;

interface ContentFile {
  readonly path: string;
  readonly type: string;
  readonly text: string;
  readonly data: unknown;
}

/** One entity and where it was found. */
interface Located<T> {
  readonly file: string;
  readonly data: T;
}

export interface ValidationResult {
  readonly problems: readonly string[];
  readonly fileCount: number;
}

export async function validateContent(contentDir: string, strict = false, words?: string): Promise<ValidationResult> {
  const problems: string[] = [];
  const files = loadFiles(contentDir, problems);
  problems.push(...(await checkShapes(files)));
  // The checks below trust the contract types, so they only run on well-shaped content.
  if (problems.length === 0) problems.push(...checkMeaning(files));
  if (problems.length === 0 && words !== undefined) {
    const all = <T>(type: string) => files.filter(file => file.type === type).map(({ data }) => data as T);
    const lessons = new Map(all<Lesson>('Lesson').map(lesson => [lesson.nodeId, lesson]));
    const inOrder = all<CurriculumManifest>('CurriculumManifest').flatMap(({ nodes }) => nodes.flatMap(({ id }) => lessons.get(id) ?? []));
    problems.push(...wordProblems(words, inOrder, all<SymbolEntry>('SymbolEntry')));
  }
  if (strict) {
    for (const [, type] of FILE_TYPES) {
      // Boss battles are possible, but the course has none by choice.
      if (type !== 'BossBattle' && !files.some(file => file.type === type)) {
        problems.push(`strict: no ${type} content has been authored`);
      }
    }
  }
  return { problems, fileCount: files.length };
}

function loadFiles(contentDir: string, problems: string[]): ContentFile[] {
  if (!existsSync(contentDir)) {
    problems.push(`${contentDir}: content directory does not exist`);
    return [];
  }
  const files: ContentFile[] = [];
  const paths = readdirSync(contentDir, { recursive: true, encoding: 'utf8' })
    .filter(path => path.endsWith('.json'))
    .sort();
  for (const path of paths) {
    const type = FILE_TYPES.find(([pattern]) => pattern.test(path))?.[1];
    if (type === undefined) {
      problems.push(`${path}: not a recognised content location, see src/content/README.md`);
      continue;
    }
    const text = readFileSync(join(contentDir, path), 'utf8');
    try {
      files.push({ path, type, text, data: JSON.parse(text) });
    } catch (error) {
      problems.push(`${path}: invalid JSON: ${(error as Error).message}`);
    }
  }
  return files;
}

/** Type-checks `const content: Lesson = <file text>`; the text starts on line 1, so tsc's line numbers are the file's. */
async function checkShapes(files: readonly ContentFile[]): Promise<string[]> {
  if (files.length === 0) return [];
  const dir = mkdtempSync(join(tmpdir(), 'validate-content-'));
  try {
    const contracts = JSON.stringify(join(REPO, 'src/contracts/curriculum.ts'));
    files.forEach((file, index) => {
      const prefix = `import type { ${file.type} } from ${contracts}; export const content: ${file.type} = `;
      writeFileSync(join(dir, `f${index}.ts`), prefix + file.text);
    });
    writeFileSync(
      join(dir, 'tsconfig.json'),
      JSON.stringify({
        compilerOptions: {
          strict: true,
          noEmit: true,
          module: 'preserve',
          target: 'esnext',
          types: [],
          allowImportingTsExtensions: true,
        },
        include: ['*.ts'],
      }),
    );
    const tsc = join(REPO, 'node_modules/typescript/bin/tsc');
    const args = [tsc, '-p', dir, '--pretty', 'false'];
    const run = await new Promise<{ failed: boolean; stdout: string; stderr: string }>(done =>
      execFile(process.execPath, args, { cwd: dir }, (error, stdout, stderr) =>
        done({ failed: error !== null, stdout, stderr }),
      ),
    );
    if (!run.failed) return [];
    const problems: string[] = [];
    for (const line of run.stdout.split('\n').filter(Boolean)) {
      const match = /^.*?f(\d+)\.ts\((\d+),\d+\): error TS\d+: (.*)$/.exec(line);
      const file = match ? files[Number(match[1])] : undefined;
      if (match && file) problems.push(`${file.path}:${match[2]}: does not match ${file.type}: ${match[3]}`);
      else if (problems.length > 0) problems[problems.length - 1] += `\n${line}`;
      else problems.push(line);
    }
    if (problems.length === 0) problems.push(`tsc failed without a message: ${run.stderr}`);
    return problems;
  } finally {
    rmSync(dir, { recursive: true });
  }
}

function checkMeaning(files: readonly ContentFile[]): string[] {
  const problems: string[] = [];
  const report = (file: string, at: string, message: string) =>
    problems.push(`${file}#${at}: ${message}`);

  const pick = <T>(type: string): Located<T>[] =>
    files
      .filter(file => file.type === type)
      .map(file => ({ file: file.path, data: file.data as T }));
  const manifest = pick<CurriculumManifest>('CurriculumManifest')[0];
  const placement = pick<PlacementTest>('PlacementTest')[0];
  const courseMap = pick<CourseMap>('CourseMap')[0];
  const searchWords = pick<SearchWords>('SearchWords')[0];
  const units = pick<Unit>('Unit');
  const lessons = pick<Lesson>('Lesson');
  const bosses = pick<BossBattle>('BossBattle');
  const chapters = pick<BookChapter>('BookChapter');
  const symbols = pick<SymbolEntry>('SymbolEntry');
  const badges = pick<Badge>('Badge');
  const nodes = manifest?.data.nodes ?? [];

  // --- ids: unique across all content, whatever their kind
  const declared = new Map<string, string>();
  const declare = (id: string, file: string, at: string) => {
    const first = declared.get(id);
    if (first !== undefined) report(file, at, `duplicate id "${id}", first declared at ${first}`);
    else declared.set(id, `${file}#${at}`);
    if (!ID_PATTERN.test(id)) report(file, at, `id "${id}" must look like "kind.lower-case-words"`);
  };
  for (const { file, data } of [...units, ...bosses, ...symbols, ...badges]) declare(data.id, file, '/id');
  for (const { file, data } of lessons) {
    declare(data.id, file, '/id');
    data.objectives.forEach((objective, i) => declare(objective.id, file, `/objectives/${i}/id`));
  }
  for (const { file, data } of chapters) {
    declare(data.id, file, '/id');
    data.sections.forEach((section, i) => declare(section.id, file, `/sections/${i}/id`));
  }
  if (manifest) {
    const { file, data } = manifest;
    data.nodes.forEach((node, i) => declare(node.id, file, `/nodes/${i}/id`));
    data.branches.forEach((branch, i) => declare(branch.id, file, `/branches/${i}/id`));
    data.chests.forEach((chest, i) => declare(chest.id, file, `/chests/${i}/id`));
  }

  if (courseMap) {
    const { file, data } = courseMap;
    data.parts.forEach((part, i) => declare(part.id, file, `/parts/${i}/id`));
    data.goals.forEach((goal, i) => declare(goal.id, file, `/goals/${i}/id`));
  }

  // --- references. Id prefixes are typed, so a declared id is always of the right kind.
  const refer = (id: string, file: string, at: string) => {
    if (!declared.has(id)) report(file, at, `"${id}" does not exist`);
  };
  const referAll = (ids: readonly string[], file: string, at: string) =>
    ids.forEach((id, i) => refer(id, file, `${at}/${i}`));

  for (const { file, data } of lessons) {
    refer(data.unitId, file, '/unitId');
    refer(data.nodeId, file, '/nodeId');
    referAll(data.prerequisiteLessonIds, file, '/prerequisiteLessonIds');
    referAll(data.usesSymbolIds, file, '/usesSymbolIds');
    referAll(data.bookSectionIds, file, '/bookSectionIds');
    referAll(data.namesSymbolIds ?? [], file, '/namesSymbolIds');
    if (data.introducesSymbolId !== null) refer(data.introducesSymbolId, file, '/introducesSymbolId');
  }
  for (const { file, data } of bosses) refer(data.nodeId, file, '/nodeId');
  for (const { file, data } of symbols) referAll(data.relatedSymbolIds, file, '/relatedSymbolIds');
  for (const { file, data } of chapters) {
    refer(data.unitId, file, '/unitId');
    data.sections.forEach((section, i) => {
      referAll(section.lessonIds, file, `/sections/${i}/lessonIds`);
      referAll(section.symbolIds, file, `/sections/${i}/symbolIds`);
    });
  }
  for (const { file, data } of badges) {
    const { criterion } = data;
    if (criterion.kind === 'lesson-completed') refer(criterion.lessonId, file, '/criterion/lessonId');
    if (criterion.kind === 'unit-completed') refer(criterion.unitId, file, '/criterion/unitId');
    if (criterion.kind === 'boss-defeated') refer(criterion.bossId, file, '/criterion/bossId');
    if (criterion.kind === 'branch-completed') refer(criterion.branchId, file, '/criterion/branchId');
  }

  // --- manifest and map
  if (manifest) {
    const { file, data } = manifest;
    referAll(data.unitIds, file, '/unitIds');
    referAll(data.rootNodeIds, file, '/rootNodeIds');
    if (new Set(data.unitIds).size !== data.unitIds.length) report(file, '/unitIds', 'lists a unit twice');
    for (const unit of units) {
      if (!data.unitIds.includes(unit.data.id)) report(file, '/unitIds', `is missing "${unit.data.id}"`);
    }
    data.chests.forEach((chest, i) => {
      refer(chest.nodeId, file, `/chests/${i}/nodeId`);
      chest.rewards.forEach((reward, j) => {
        if (reward.kind === 'badge') refer(reward.badgeId, file, `/chests/${i}/rewards/${j}/badgeId`);
      });
    });
    // Content and its map node must point at each other, so nothing is orphaned or shown twice.
    const homes = new Map<string, { nodeId: string; unitId?: string }>([
      ...lessons.map(l => [l.data.id, l.data] as const),
      ...bosses.map(b => [b.data.id, b.data] as const),
      ...data.chests.map(c => [c.id, c] as const),
    ]);
    data.nodes.forEach((node, i) => {
      const at = `/nodes/${i}`;
      refer(node.unitId, file, `${at}/unitId`);
      if (node.branchId !== null) refer(node.branchId, file, `${at}/branchId`);
      const contentId = contentIdOf(node);
      refer(contentId, file, `${at}/content`);
      const home = homes.get(contentId);
      if (home && home.nodeId !== node.id) {
        report(file, `${at}/content`, `"${contentId}" says its node is "${home.nodeId}", not "${node.id}"`);
      }
      if (home?.unitId !== undefined && home.unitId !== node.unitId) {
        report(file, `${at}/unitId`, `"${contentId}" belongs to "${home.unitId}"`);
      }
    });
    const shown = new Set(data.nodes.map(contentIdOf));
    for (const id of homes.keys()) {
      if (!shown.has(id)) report(file, '/nodes', `no map node shows "${id}"`);
    }
    checkGraph(data, (at, message) => report(file, at, message));
  } else if (lessons.length + bosses.length > 0) {
    problems.push('manifest.json: required as soon as lessons or boss battles exist');
  }

  const ancestors = ancestorLessons(nodes);
  for (const { file, data } of lessons) {
    data.prerequisiteLessonIds.forEach((id, i) => {
      if (declared.has(id) && !ancestors(data.nodeId).has(id)) {
        report(file, `/prerequisiteLessonIds/${i}`, `"${id}" does not come before this lesson on the map`);
      }
    });
  }

  if (courseMap) checkCourseMap(courseMap.data, lessons, nodes, (at, message) => report(courseMap.file, at, message));
  if (searchWords) {
    const { file, data } = searchWords;
    Object.keys(data.lessons).forEach(id => refer(id, file, `/lessons/${id}`));
    Object.keys(data.symbols).forEach(id => refer(id, file, `/symbols/${id}`));
    for (const symbol of symbols) {
      if (!(symbol.data.id in data.symbols)) report(file, '/symbols', `is missing "${symbol.data.id}"`);
    }
  }

  // --- symbols: listed by the lesson that shows them, and taught before
  const entries = symbols.map(({ data }) => data);
  const taughtBy = new Map(lessons.flatMap(({ data }) => [data.introducesSymbolId, ...(data.namesSymbolIds ?? [])].map(id => [id, data.id])));
  for (const { file, data } of lessons) {
    const listed = new Set([data.introducesSymbolId, ...(data.namesSymbolIds ?? []), ...data.usesSymbolIds]);
    const shown = new Set([...formulasIn(data, '')].flatMap(({ latex }) => symbolsIn(latex ?? '', entries)));
    for (const { id } of shown) if (!listed.has(id)) report(file, '/usesSymbolIds', `shows "${id}" but does not list it`);
    data.usesSymbolIds.forEach((id, i) => {
      const teacher = taughtBy.get(id);
      if (!teacher || !ancestors(data.nodeId).has(teacher)) {
        report(file, `/usesSymbolIds/${i}`, `no lesson before this one teaches "${id}"`);
      }
    });
  }
  for (const { file, data } of lessons) {
    const shown = [...formulasIn(data.steps, '')].map(({ latex }) => latex);
    data.rules?.forEach((rule, i) => {
      if (!shown.includes(rule.latex)) report(file, `/rules/${i}`, `no step shows "${rule.latex}"`);
    });
  }

  // --- answer keys
  const checkSteps = (steps: readonly LessonStep[], file: string, at: (i: number) => string) => {
    const seen = new Set<string>();
    steps.forEach((step, i) => {
      if (seen.has(step.id)) report(file, `${at(i)}/id`, `duplicate step id "${step.id}" in this file`);
      seen.add(step.id);
      if (!ID_PATTERN.test(step.id)) report(file, `${at(i)}/id`, `"${step.id}" must look like "step.lower-case-words"`);
      for (const message of stepProblems(step)) report(file, at(i), message);
    });
  };
  for (const { file, data } of [...lessons, ...bosses]) checkSteps(data.steps, file, i => `/steps/${i}`);
  for (const { file, data } of bosses) {
    if (data.requiredCorrect < 1 || data.requiredCorrect > data.steps.length) {
      report(file, '/requiredCorrect', `must be between 1 and ${data.steps.length}`);
    }
  }

  if (placement) {
    const { file, data } = placement;
    const order = nodes.flatMap(({ id, content }) => (content.kind === 'lesson' ? [id] : []));
    const starts = [...data.groups.map(({ startNodeId }) => startNodeId), data.allPassedStartNodeId].map(id => order.indexOf(id));
    starts.forEach((start, g) => {
      const at = g < data.groups.length ? `/groups/${g}/startNodeId` : '/allPassedStartNodeId';
      if (start < 0) report(file, at, 'is not the node of a lesson');
      else if (g === 0 && start !== 0) report(file, at, 'must be the first lesson, so that a complete beginner can always start');
      else if (g > 0 && start <= starts[g - 1]!) report(file, at, 'must come after the start of the topic before it');
    });
    data.groups.forEach((group, g) => {
      group.questions.forEach(({ lessonId, stepId }, q) => {
        const at = `/groups/${g}/questions/${q}`;
        const lesson = lessons.find(({ data }) => data.id === lessonId)?.data;
        const step = lesson?.steps.find(({ id }) => id === stepId);
        const place = order.indexOf(lesson?.nodeId ?? 'node.none');
        if (!step || !isQuestion(step)) report(file, at, `"${lessonId}" has no question "${stepId}"`);
        else if (place < starts[g]! || place >= starts[g + 1]!) report(file, at, `"${lessonId}" does not belong to this topic`);
      });
      if (group.passPoints < 1 || group.passPoints > group.questions.length) {
        report(file, `/groups/${g}/passPoints`, `must be between 1 and ${group.questions.length}`);
      }
    });
  }

  // --- formulas
  const decoded = new Set(symbols.flatMap(({ data }) => [data.latex, ...(data.foundIn ?? [])].flatMap(commandsIn)));
  for (const { path, data, type } of files) {
    for (const { latex, at } of formulasIn(data, '')) {
      if (latex === null) {
        report(path, at, 'unbalanced "$"; write a literal dollar sign as "\\$"');
        continue;
      }
      try {
        katex.renderToString(latex, { throwOnError: true, strict: 'error', trust: false });
      } catch (error) {
        report(path, at, `invalid LaTeX "${latex}": ${(error as Error).message}`);
        continue;
      }
      for (const command of unspokenCommands(latex)) {
        report(path, at, `"${command}" has no spoken form, add it to src/services/speech.ts`);
      }
      if (type === 'SymbolEntry') continue;
      for (const command of commandsIn(latex)) {
        if (!decoded.has(command)) report(path, at, `symbol "\\${command}" has no Symbol Decoder entry`);
      }
    }
  }
  return problems;
}

/** Every lesson is in one part, in teaching order, and rests only on earlier ones that teach every symbol it shows. */
function checkCourseMap(
  { parts, needs, explains, goals }: CourseMap,
  lessons: readonly Located<Lesson>[],
  nodes: readonly MapNode[],
  report: (at: string, message: string) => void,
) {
  const order = nodes.flatMap(({ content }) => (content.kind === 'lesson' ? [content.lessonId] : []));
  const placed = parts.flatMap(({ lessonIds }) => lessonIds);
  if (placed.join() !== order.join()) {
    const wrong = order.findIndex((id, i) => placed[i] !== id);
    report('/parts', `must hold every lesson once, in the order of the map; "${order[wrong] ?? placed[order.length]}" is not in its place`);
  }
  const byId = new Map(lessons.map(({ data }) => [data.id, data]));
  parts.forEach(({ unitId, lessonIds }, i) => {
    if (lessonIds.some(id => byId.get(id)?.unitId !== unitId)) report(`/parts/${i}/lessonIds`, `all must belong to "${unitId}"`);
  });
  for (const id of Object.keys(needs)) if (!byId.has(id as Lesson['id'])) report(`/needs/${id}`, 'is not a lesson');
  const taughtBy = new Map(lessons.flatMap(({ data }) => [data.introducesSymbolId, ...(data.namesSymbolIds ?? [])].map(id => [id, data.id])));
  for (const [place, id] of order.entries()) {
    const own = needs[id];
    if (!own) {
      report('/needs', `is missing "${id}"`);
      continue;
    }
    const late = own.filter(need => !order.slice(0, place).includes(need));
    if (late.length > 0) {
      report(`/needs/${id}`, `"${late[0]}" does not come before this lesson`);
      continue;
    }
    const path = restsOn(needs, id);
    for (const symbol of byId.get(id)?.usesSymbolIds ?? []) {
      const teacher = taughtBy.get(symbol);
      if (explains[id]?.includes(symbol)) continue;
      if (teacher && teacher !== id && !path.has(teacher)) report(`/needs/${id}`, `shows "${symbol}", but does not rest on "${teacher}"`);
    }
  }
  for (const [id, own] of Object.entries(explains)) {
    const used = byId.get(id as Lesson['id'])?.usesSymbolIds;
    for (const symbol of own) if (!used?.includes(symbol)) report(`/explains/${id}`, `does not show "${symbol}"`);
  }
  goals.forEach(({ lessonId }, i) => {
    if (!byId.has(lessonId)) report(`/goals/${i}/lessonId`, `"${lessonId}" does not exist`);
  });
}

function contentIdOf({ content }: MapNode): string {
  if (content.kind === 'lesson') return content.lessonId;
  return content.kind === 'boss' ? content.bossId : content.chestId;
}

function checkGraph(manifest: CurriculumManifest, report: (at: string, message: string) => void) {
  const { nodes, rootNodeIds, branches } = manifest;
  const byId = new Map(nodes.map(node => [node.id, node]));
  const roots = new Set(rootNodeIds);
  if (nodes.length > 0 && roots.size === 0) report('/rootNodeIds', 'at least one root node is required');

  nodes.forEach((node, i) => {
    const at = `/nodes/${i}/prerequisites`;
    if (roots.has(node.id) && node.prerequisites.length > 0) {
      report(at, `root node "${node.id}" must not have prerequisites`);
    }
    if (!roots.has(node.id) && node.prerequisites.length === 0) {
      report(at, `"${node.id}" has no prerequisites but is not listed in rootNodeIds`);
    }
    for (const id of node.prerequisites) {
      const prerequisite = byId.get(id);
      if (!prerequisite) report(at, `prerequisite "${id}" of "${node.id}" does not exist`);
      else if (prerequisite.branchId !== null && prerequisite.branchId !== node.branchId) {
        report(at, `"${node.id}" depends on "${id}", which is on the optional branch "${prerequisite.branchId}"`);
      }
    }
  });

  for (const cycle of findCycles(byId)) report('/nodes', `prerequisite cycle: ${cycle.join(' -> ')}`);

  // A node unlocks once all its prerequisites are complete; repeat until nothing new unlocks.
  const unlocked = new Set<string>(roots);
  for (let before = -1; before !== unlocked.size; ) {
    before = unlocked.size;
    for (const node of nodes) {
      if (node.prerequisites.length > 0 && node.prerequisites.every(id => unlocked.has(id))) {
        unlocked.add(node.id);
      }
    }
  }
  nodes.forEach((node, i) => {
    if (!unlocked.has(node.id)) report(`/nodes/${i}`, `"${node.id}" can never be unlocked`);
  });

  branches.forEach((branch, i) => {
    const members = nodes.filter(node => node.branchId === branch.id);
    if (!members.some(node => node.prerequisites.some(id => byId.get(id)?.branchId === null))) {
      report(`/branches/${i}`, `no node connects branch "${branch.id}" to the core path`);
    }
  });
}

function findCycles(byId: ReadonlyMap<string, MapNode>): string[][] {
  const cycles: string[][] = [];
  const done = new Set<string>();
  const path: string[] = [];
  const visit = (id: string) => {
    const start = path.indexOf(id);
    if (start >= 0) {
      cycles.push([...path.slice(start), id]);
      return;
    }
    if (done.has(id)) return;
    path.push(id);
    for (const next of byId.get(id)?.prerequisites ?? []) visit(next);
    path.pop();
    done.add(id);
  };
  for (const id of byId.keys()) visit(id);
  return cycles;
}

/** Returns a function giving every lesson that must be completed before a node. */
function ancestorLessons(nodes: readonly MapNode[]) {
  const byId = new Map<string, MapNode>(nodes.map(node => [node.id, node]));
  return (nodeId: string): ReadonlySet<string> => {
    const seen = new Set<string>();
    const queue = [...(byId.get(nodeId)?.prerequisites ?? [])] as string[];
    for (let id = queue.pop(); id !== undefined; id = queue.pop()) {
      if (seen.has(id)) continue;
      seen.add(id);
      queue.push(...(byId.get(id)?.prerequisites ?? []));
    }
    const lessons = [...seen].flatMap(id => byId.get(id)?.content ?? []);
    return new Set(lessons.flatMap(content => (content.kind === 'lesson' ? [content.lessonId] : [])));
  };
}

/** Checks what the picture of a table takes for granted. */
function matrixProblems({ matrices, product, selected }: Extract<VisualSpec, { kind: 'matrix-grid' }>): string[] {
  const problems: string[] = [];
  const [first, second] = matrices;
  const width = first.rows[0].length;
  if (matrices.some(({ rows }) => rows.some(row => row.length === 0 || row.length !== rows[0].length))) {
    problems.push('all rows of a table must be equally long');
  }
  if (matrices.some(({ rows, rowNames = rows, columnNames = rows[0] }) => rowNames.length !== rows.length || columnNames.length !== rows[0].length)) {
    problems.push('a table needs one name for each row, or one for each column');
  }
  if (product && (matrices.length !== 2 || width !== second?.rows.length)) {
    problems.push('a product needs two tables, and as many columns in the first as rows in the second');
  }
  const columns = product ? (second?.rows[0].length ?? 0) : width;
  for (const [chosen, size] of [[selected?.row, first.rows.length], [selected?.column, columns]] as const) {
    if (chosen !== undefined && !(Number.isInteger(chosen) && chosen >= 1 && chosen <= size)) problems.push('the selected row or column does not exist');
  }
  return problems;
}

/** A weight without its line, or a line without its weight, would be left out of the picture without a word. */
function networkProblems({ layers, weights }: Extract<VisualSpec, { kind: 'neural-network' }>): string[] {
  const fits = weights?.every((table, gap) => table.length === layers[gap + 1]?.length && table.every(row => row.length === layers[gap]!.length));
  return !weights || (fits && weights.length === layers.length - 1) ? [] : ['the weights must have a row for each neuron and a column for each input'];
}

/** Only the chances for the next token say something about a text as a whole. */
function miniProblems({ texts, tables, interactive }: Extract<VisualSpec, { kind: 'mini-transformer' }>): string[] {
  return texts.length > 1 && !(interactive && tables.at(-1) === 'next') ? ['several texts need an interactive picture that ends with "next"'] : [];
}

/** Checks what the picture of an equation takes for granted. */
function equationProblems({ lines, letters, interactive }: Extract<VisualSpec, { kind: 'equation' }>): string[] {
  const problems: string[] = [];
  if (interactive) problems.push('an equation cannot be moved');
  if (letters?.length === 0) problems.push('leave out `letters` when there are none');
  if (lines.filter(({ latex }) => latex.includes('\\boxed')).length > 1) problems.push('only one part of an equation can be marked');
  return problems;
}

/** Checks that a step has one unambiguous answer key, and a machine check if it is calculable. */
function stepProblems(step: LessonStep): string[] {
  const problems: string[] = [];
  const needsMachineCheck = 'is calculable, so it needs a machine-checkable answer specification';
  const uniqueIds = (items: readonly { readonly id: string }[], what: string) => {
    if (new Set(items.map(item => item.id)).size !== items.length) problems.push(`${what} ids must be unique`);
  };
  if (step.visual?.kind === 'matrix-grid') problems.push(...matrixProblems(step.visual));
  if (step.visual?.kind === 'equation') problems.push(...equationProblems(step.visual));
  if (step.visual?.kind === 'mini-transformer') problems.push(...miniProblems(step.visual));
  if (step.visual?.kind === 'neural-network') problems.push(...networkProblems(step.visual));
  switch (step.type) {
    case 'story':
    case 'fill-number': // Its `check` is mandatory in the contract.
      break;
    case 'mcq':
      uniqueIds(step.choices, 'choice');
      if (step.choices.filter(choice => choice.correct).length !== 1) {
        problems.push('exactly one choice must be correct');
      }
      if (step.verification.kind === 'machine') {
        if (step.choices.some(choice => choice.value === undefined)) {
          problems.push('every choice needs a `value` when verification is "machine"');
        }
      } else if (step.choices.every(choice => isArithmetic(choice.label))) {
        problems.push(needsMachineCheck);
      }
      break;
    case 'tap-build': {
      uniqueIds(step.tokens, 'token');
      const labels = new Map(step.tokens.map(token => [token.id, token.label]));
      const used = [...step.answers, ...step.mistakes.map(mistake => mistake.order)].flat();
      for (const id of new Set(used)) if (!labels.has(id)) problems.push(`token "${id}" does not exist`);
      const accepted = new Set(step.answers.map(order => order.join('\n')));
      if (step.mistakes.some(mistake => accepted.has(mistake.order.join('\n')))) {
        problems.push('an accepted answer is also listed as a mistake');
      }
      if (step.verification.kind === 'machine' && step.mistakes.some(mistake => mistake.check === undefined)) {
        problems.push('every mistake needs a `check`, or null when it says nothing, when verification is "machine"');
      }
      if (step.verification.kind === 'conceptual' && isCalculation(step.answers[0].map(id => labels.get(id)).join(' '))) {
        problems.push(needsMachineCheck);
      }
      break;
    }
    case 'match-pairs': {
      uniqueIds(step.pairs, 'pair');
      const ids = new Set(step.pairs.map(pair => pair.id));
      for (const { leftPairId, rightPairId } of step.mistakes) {
        if (!ids.has(leftPairId) || !ids.has(rightPairId) || leftPairId === rightPairId) {
          problems.push(`mistake "${leftPairId}" with "${rightPairId}" is not a wrong match of existing pairs`);
        }
      }
      if (step.verification.kind === 'pairs') {
        if (step.pairs.some(pair => pair.leftValue === undefined || pair.rightValue === undefined)) {
          problems.push('every pair needs `leftValue` and `rightValue` when verification is "pairs"');
        }
      } else if (step.pairs.some(pair => isArithmetic(pair.left) && isArithmetic(pair.right))) {
        problems.push(needsMachineCheck);
      }
      break;
    }
    case 'slider-lab':
      uniqueIds(step.parameters, 'parameter');
      for (const id of [
        ...(step.goal?.targets.map(target => target.parameterId) ?? []),
        ...(step.goal?.mistakes.flatMap(mistake => Object.keys(mistake.values)) ?? []),
      ]) {
        if (!step.parameters.some(parameter => parameter.id === id)) problems.push(`goal parameter "${id}" does not exist`);
      }
      break;
    case 'spot-error':
      uniqueIds(step.lines, 'line');
      if (step.lines.filter(line => line.isError).length !== 1) problems.push('exactly one line must be the error');
      if (step.verification.kind === 'lines') {
        if (step.lines.some(line => line.check === undefined || (line.isError && line.corrected.check === undefined))) {
          problems.push('every line and the correction need a `check` when verification is "lines"');
        }
      } else if (step.lines.some(line => isCalculation(line.latex))) {
        problems.push(needsMachineCheck);
      }
      break;
  }
  return problems;
}

/** Only numbers and arithmetic signs, for example `7`, `$\frac{1}{2}$` or `2 × 3`. */
function isArithmetic(label: string): boolean {
  const plain = label.replace(/\\(?:frac|times|cdot|div|left|right)|[${}\s]/g, '');
  return /\d/.test(plain) && /^[\d.,/%+\-−×÷*^()=]+$/.test(plain);
}

// shortcut: a heuristic for calculable questions marked conceptual, a reviewer still reads each rationale.
function isCalculation(text: string): boolean {
  return isArithmetic(text) || (text.includes('=') && /\d/.test(text));
}

function commandsIn(latex: string): string[] {
  return [...latex.matchAll(/\\([A-Za-z]+)/g)].flatMap(([, name = '']) =>
    LAYOUT_COMMANDS.has(name) ? [] : [name],
  );
}

/** Yields each formula: whole `latex` fields, and `$...$` inside other text. `null` marks unbalanced `$`. */
function* formulasIn(value: unknown, at: string): Generator<{ latex: string | null; at: string }> {
  if (typeof value === 'string') {
    if (at.endsWith('/latex')) {
      yield { latex: value, at };
      return;
    }
    const parts = value.split(/(?<!\\)\$/);
    if (parts.length % 2 === 0) yield { latex: null, at };
    else for (let i = 1; i < parts.length; i += 2) yield { latex: parts[i] ?? '', at };
  } else if (typeof value === 'object' && value !== null) {
    for (const [key, child] of Object.entries(value)) yield* formulasIn(child, `${at}/${key}`);
  }
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  const args = process.argv.slice(2);
  const strict = args.includes('--strict');
  const other = args.find(arg => !arg.startsWith('--'));
  const dir = resolve(other ?? join(REPO, 'src/content'));
  const { problems, fileCount } = await validateContent(dir, strict, other ? undefined : readFileSync(join(REPO, 'docs/content/WORDS.md'), 'utf8'));
  for (const problem of problems) console.error(`error ${problem}`);
  const where = relative(process.cwd(), dir) || '.';
  if (problems.length > 0) {
    console.error(`Content validation failed: ${problems.length} problem(s) in ${where}`);
    process.exitCode = 1;
  } else if (fileCount === 0) {
    console.log(`No curriculum content in ${where} yet, nothing to validate.`);
  } else {
    console.log(`Content validation passed: ${fileCount} file(s) in ${where}`);
  }
}
