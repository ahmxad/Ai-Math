/**
 * Prepares and checks the lesson gate, see docs/LESSON-STANDARD.md.
 *
 *   npm run gate -- sheets <folder> <lesson-slug ...>
 *     <slug>.questions.md   for the solver: the lesson without any answer or feedback
 *     <slug>.learner.md     for the beginner: everything a learner can read
 *     and prints what may break the standard
 *   npm run gate -- compare <lesson-slug> <answers.json>
 *     compares the answers of the solver with the answer key
 *   npm run gate -- record <commit> <solver|examiner|beginner> "<what was found>" <lesson-slug[:steps][=result] ...>
 *     saves a finished review in docs/reviews, such as: record 1a2b3c4 examiner "One Low" machine:3,5 machine:7=low
 *     without steps: the whole lesson; the step "page" is the title, the last page and the symbol help. The result is
 *     good, low, medium, high or critical, and good when left out
 *   npm run check:reviews
 *     lists every question, and for the beginner every text, that changed since its last review, and fails while there is one
 */
import { execFileSync } from 'node:child_process';
import { createHash } from 'node:crypto';
import { mkdirSync, readFileSync, readdirSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import type { Lesson, LessonStep, MistakeFeedback, SymbolEntry } from '../src/contracts/curriculum.ts';
import { gradeMcq, gradeNumber, gradePair, gradeSlider, gradeSpotError, gradeTapBuild } from '../src/services/grading.ts';
import { evaluate, parseNumber } from '../src/services/math.ts';
import { shuffle } from '../src/services/shuffle.ts';

const letter = (index: number) => String.fromCharCode(65 + index);
const REVIEWS = 'docs/reviews';
const isQuestion = (step: LessonStep) => step.type !== 'story' && !(step.type === 'slider-lab' && step.goal === null);

/** The same order every time, so that the answers can be read back. */
const choicesOf = (step: Extract<LessonStep, { type: 'mcq' }>) => shuffle(step.choices, `gate ${step.id}`);
const tokensOf = (step: Extract<LessonStep, { type: 'tap-build' }>) =>
  shuffle(step.tokens, `gate ${step.id}`, order => {
    const ids = order.map(({ id }) => id).join();
    return step.answers.some(answer => ids.startsWith(answer.join()));
  });
const rightsOf = (step: Extract<LessonStep, { type: 'match-pairs' }>) =>
  shuffle(step.pairs, `gate ${step.id}`, order => order.some((pair, index) => pair === step.pairs[index]));

function questionLines(step: LessonStep): string[] {
  switch (step.type) {
    case 'story':
      return [...step.body, ...(step.latex ? [`$$${step.latex}$$`] : [])];
    case 'mcq':
      return [...choicesOf(step).map(({ label }, i) => `${letter(i)}. ${label}`), 'ANSWER: one letter, such as "A"'];
    case 'tap-build':
      return [
        ...tokensOf(step).map(({ label }, i) => `piece ${i + 1}: ${label}`),
        'ANSWER: the pieces in order, such as [2, 1, 3]. Pieces may be left over.',
      ];
    case 'match-pairs': {
      const rights = rightsOf(step);
      return [
        ...step.pairs.map(({ left }, i) => `${i + 1}. ${left}`),
        ...rights.map(({ right }, i) => `${letter(i)}. ${right}`),
        'ANSWER: a letter for each number in order, such as ["B", "A"]',
      ];
    }
    case 'fill-number':
      return ['ANSWER: a number as text, such as "3", "-3/4" or "0.5"'];
    case 'spot-error':
      return [...step.lines.map(({ latex }, i) => `row ${i + 1}: $${latex}$`), 'ANSWER: the number of the row, and nothing else'];
    case 'slider-lab': {
      const sliders = step.parameters.map(
        ({ id, label, min, max, step: size, initial }) =>
          `slider "${id}" (${label}): from ${evaluate(min)} to ${evaluate(max)} in steps of ${evaluate(size)}, starts at ${evaluate(initial)}`,
      );
      return step.goal ? [...sliders, 'ANSWER: a number for each slider, such as {"value": 3}'] : [...sliders, '(Only to explore.)'];
    }
  }
}

/** An equation is text to read, so the reviewers get it as text. */
function equationLines({ visual }: LessonStep): string[] {
  if (visual.kind !== 'equation') return [];
  const { lines, letters = [], paper } = visual;
  return [
    ...lines.map(({ latex }) => `$$${latex}$$`),
    ...letters.map(({ latex, meaning }) => `where $${latex}$: ${meaning}`),
    ...(paper ? [`From: ${paper.by}, ${paper.place}, ${paper.title}, ${paper.url}`] : []),
  ];
}

const say = ({ explanation, misconception, hint }: MistakeFeedback) =>
  `${explanation} An easy mix-up: ${misconception} Try this: ${hint}`;

/** What the app says after an answer. */
function feedbackLines(step: LessonStep): string[] {
  switch (step.type) {
    case 'story':
      return [];
    case 'mcq':
      return choicesOf(step).map((choice, i) => `${letter(i)}: ${choice.correct ? `RIGHT. ${step.whyCorrect}` : say(choice.feedback)}`);
    case 'tap-build': {
      const text = (order: readonly string[]) => order.map(id => step.tokens.find(token => token.id === id)!.label).join(' ');
      return [
        `RIGHT: ${step.answers.map(text).join(' or ')}. ${step.whyCorrect}`,
        ...step.mistakes.map(({ order, feedback }) => `${text(order)}: ${say(feedback)}`),
        `anything else: ${say(step.fallbackFeedback)}`,
      ];
    }
    case 'match-pairs':
      return [
        `RIGHT: ${step.pairs.map(({ left, right }) => `${left} with ${right}`).join('; ')}. ${step.whyCorrect}`,
        ...step.mistakes.map(({ leftPairId, rightPairId, feedback }) => {
          const pair = (id: string) => step.pairs.find(pair => pair.id === id)!;
          return `${pair(leftPairId).left} with ${pair(rightPairId).right}: ${say(feedback)}`;
        }),
        `anything else: ${say(step.fallbackFeedback)}`,
      ];
    case 'fill-number':
      return [
        `RIGHT: ${evaluate(step.answer)}. ${step.whyCorrect}`,
        ...step.mistakes.map(({ value, feedback }) => `${evaluate(value)}: ${say(feedback)}`),
        `anything else: ${say(step.fallbackFeedback)}`,
      ];
    case 'spot-error':
      return step.lines.map(
        (line, i) => `row ${i + 1}: ${line.isError ? `RIGHT, it should be $${line.corrected.latex}$. ${step.whyCorrect}` : say(line.feedback)}`,
      );
    case 'slider-lab':
      if (!step.goal) return [];
      return [
        `RIGHT: ${step.goal.targets.map(({ parameterId, target }) => `${parameterId} at ${evaluate(target)}`).join(', ')}. ${step.goal.whyCorrect}`,
        ...step.goal.mistakes.map(({ values, feedback }) => {
          const at = Object.entries(values).map(([id, value]) => `${id} at ${evaluate(value)}`);
          return `${at.join(', ')}: ${say(feedback)}`;
        }),
        `anywhere else: ${say(step.goal.fallbackFeedback)}`,
      ];
  }
}

export function sheet(lesson: Lesson, symbols: readonly SymbolEntry[], withFeedback: boolean): string {
  const steps = lesson.steps.flatMap((step, index) => [
    `## Step ${index + 1}${isQuestion(step) ? ' (question)' : ''}`,
    step.prompt,
    `[Picture: ${step.visual.altText}${step.visual.interactive || step.type === 'slider-lab' ? ' It can be moved.' : ''}]`,
    ...equationLines(step),
    ...questionLines(step),
    ...(withFeedback && 'help' in step && step.help ? [`Only when the learner asks for help: ${step.help} (Mix-ups and "Try this" below also wait until asked.)`] : []),
    ...(withFeedback && isQuestion(step) ? ['After an answer the app says:', ...feedbackLines(step).map(line => `- ${line}`)] : []),
  ]);
  const ids = [lesson.introducesSymbolId, ...(lesson.namesSymbolIds ?? []), ...lesson.usesSymbolIds];
  const help = symbols
    .filter(({ id }) => ids.includes(id))
    .map(s => `- $${s.latex}$, ${s.name}, say "${s.spokenAs}": ${s.plainMeaning} Example: $${s.example.latex}$. ${s.example.explanation} In AI: ${s.aiUsage}`);
  const end = [
    '## Last page',
    ...lesson.objectives.map(({ statement }) => `- You can now: ${statement}`),
    ...lesson.aiApplications.map(({ title, explanation, example }) => `- ${title}: ${explanation} ${example}`),
  ];
  const parts = [`# ${lesson.metadata.title}`, lesson.metadata.summary, ...steps];
  // The symbol help and the last page may repeat a result, so the solver does not get them.
  if (withFeedback) parts.push(...end, '## Symbol help, one tap away in every step', ...help);
  return `${parts.join('\n\n')}\n`;
}

/** Null when the answer is right, otherwise what the answer key says about it. */
export function judge(step: LessonStep, answer: any): string | null { // any: it comes from a file, and a wrong shape is a wrong answer
  const grade = () => {
    switch (step.type) {
      case 'story':
        throw new Error('is not a question');
      case 'mcq':
        return gradeMcq(step, choicesOf(step)[String(answer).charCodeAt(0) - 65]?.id ?? '');
      case 'tap-build':
        return gradeTapBuild(step, answer.map((number: number) => tokensOf(step)[number - 1]?.id));
      case 'match-pairs': {
        const rights = rightsOf(step);
        const grades = step.pairs.map((pair, i) => gradePair(step, pair.id, rights[String(answer[i]).charCodeAt(0) - 65]?.id ?? ''));
        return grades.find(({ correct }) => !correct) ?? grades[0]!;
      }
      case 'fill-number':
        return gradeNumber(step, parseNumber(String(answer)) ?? NaN);
      case 'spot-error':
        return gradeSpotError(step, step.lines[answer - 1]?.id ?? '');
      case 'slider-lab':
        return gradeSlider(step.goal!, answer);
    }
  };
  try {
    const result = grade();
    return result.correct ? null : result.feedback.explanation;
  } catch (error) {
    return `cannot be read: ${(error as Error).message}`;
  }
}

/** Every string that a learner reads as a sentence. */
function textsIn(value: unknown, key = ''): string[] {
  if (typeof value === 'string') {
    return ['prompt', 'body', 'meaning', 'help', 'explanation', 'misconception', 'hint', 'whyCorrect'].includes(key) ? [value] : [];
  }
  if (typeof value !== 'object' || value === null) return [];
  return Object.entries(value).flatMap(([name, child]) => textsIn(child, Array.isArray(value) ? key : name));
}

/** Things that often break the standard. The session decides: none of them is always wrong. */
export function warnings(lesson: Lesson): string[] {
  const found: string[] = [];
  for (const [index, step] of lesson.steps.entries()) {
    for (const text of textsIn(step)) {
      for (const sentence of text.split(/(?<=[.!?:])\s+/)) {
        const words = sentence.replace(/\$[^$]*\$/g, 'x').split(/\s+/).length;
        if (words > 20) found.push(`step ${index + 1}: a sentence of ${words} words: ${sentence}`);
      }
    }
    if (step.type === 'story' && step.body.length > 3) found.push(`step ${index + 1}: ${step.body.length} paragraphs`);
  }
  const choices = lesson.steps.filter(step => step.type === 'mcq');
  const longest = choices.filter(({ choices }) => {
    const [first, second] = [...choices].sort((a, b) => b.label.length - a.label.length);
    return first!.correct && first!.label.length > second!.label.length;
  });
  if (longest.length * 2 > choices.length) {
    found.push(`the right choice is the longest in ${longest.length} of ${choices.length} multiple choice questions`);
  }
  if (lesson.steps.filter(isQuestion).length < 4) found.push('fewer than four questions');
  return found;
}

/** Who must have read every lesson in the form it has now. */
const REVIEWERS = ['solver', 'examiner', 'beginner'] as const;
type Reviewer = (typeof REVIEWERS)[number];
/** A question with a finding above Medium needs a change, and then a new review. */
const PASSING = ['good', 'low', 'medium'];
const RESULTS = [...PASSING, 'high', 'critical'];

/** One finished review, a file in docs/reviews. It is never changed afterwards. */
export interface Review {
  readonly date: string;
  /** Holds the lessons as the reviewer read them. */
  readonly commit: string;
  readonly reviewer: string;
  readonly found: string;
  /** By lesson slug, then step id or `page`. `version` stands for the whole text: any change to it gives another one. */
  readonly lessons: Readonly<Record<string, Readonly<Record<string, { readonly version: string; readonly result: string }>>>>;
}

/** The machines that run the checks may have no Git, so a record holds this besides the commit. */
const versionOf = (content: unknown) => createHash('sha256').update(JSON.stringify(content)).digest('hex').slice(0, 12);

/**
 * What a reviewer has to read. Solver and examiner: every question. The beginner: every step, and as `page` the
 * title, the last page and the help for the new symbol, so that no change of wording is missed.
 */
export function partsFor(reviewer: Reviewer, { steps, ...lesson }: Lesson, symbols: readonly SymbolEntry[]) {
  const read = steps.flatMap((step, index) =>
    reviewer === 'beginner' || isQuestion(step) ? [{ id: step.id as string, name: `step ${index + 1} (${step.id})`, version: versionOf(step) }] : [],
  );
  if (reviewer !== 'beginner') return read;
  const symbol = symbols.find(({ id }) => id === lesson.introducesSymbolId) ?? null;
  // In the order of the lesson: the files of a folder come in any order.
  const named = (lesson.namesSymbolIds ?? []).map(id => symbols.find(symbol => symbol.id === id));
  return [...read, { id: 'page', name: 'title, last page or new symbol', version: versionOf([lesson.metadata, lesson.objectives, lesson.aiApplications, symbol, ...named]) }];
}

/** Everything that a solver, examiner or beginner has not read as it is now, oldest review first in `reviews`. */
export function unreviewed(lessons: readonly Lesson[], reviews: readonly Review[], symbols: readonly SymbolEntry[]): string[] {
  return lessons.flatMap(lesson => {
    const slug = lesson.id.replace('lesson.', '');
    return REVIEWERS.flatMap(reviewer =>
      partsFor(reviewer, lesson, symbols).flatMap(({ id, name, version }) => {
        const own = reviews.filter(review => review.reviewer === reviewer && review.lessons[slug]?.[id]);
        const last = own.findLast(review => review.lessons[slug]![id]!.version === version);
        const result = last?.lessons[slug]![id]!.result;
        if (result && PASSING.includes(result)) return [];
        const why = last
          ? `the ${reviewer} of ${last.commit} left a finding: ${result}`
          : own.length > 0
            ? `changed since the last ${reviewer} read it in ${own.at(-1)!.commit}`
            : `no ${reviewer} has read it`;
        return [`${slug}, ${name}: ${why}`];
      }),
    );
  });
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  const read = <T>(folder: string) =>
    readdirSync(`src/content/${folder}`, { recursive: true, encoding: 'utf8' })
      .filter(path => path.endsWith('.json'))
      .map(path => JSON.parse(readFileSync(join('src/content', folder, path), 'utf8')) as T);
  const lessons = read<Lesson>('lessons');
  const find = (slug: string | undefined) => {
    const lesson = lessons.find(({ id }) => id === `lesson.${slug}`);
    if (!lesson) throw new Error(`There is no lesson ${slug}`);
    return lesson;
  };
  const [command, ...args] = process.argv.slice(2);
  if (command === 'sheets' && args.length > 1) {
    const [folder, ...slugs] = args as [string, ...string[]];
    mkdirSync(folder, { recursive: true });
    const symbols = read<SymbolEntry>('glossary');
    for (const slug of slugs) {
      const lesson = find(slug);
      writeFileSync(join(folder, `${slug}.questions.md`), sheet(lesson, symbols, false));
      writeFileSync(join(folder, `${slug}.learner.md`), sheet(lesson, symbols, true));
      console.log(`${slug}: ${lesson.steps.length} steps, ${lesson.steps.filter(isQuestion).length} questions`);
      for (const warning of warnings(lesson)) console.log(`  look at ${warning}`);
    }
  } else if (command === 'compare' && args.length === 2) {
    const lesson = find(args[0]);
    const answers = JSON.parse(readFileSync(args[1]!, 'utf8')) as Record<string, unknown>;
    const mismatches = lesson.steps.flatMap((step, index) => {
      if (!isQuestion(step)) return [];
      const problem = judge(step, answers[index + 1]);
      return problem === null ? [] : [`step ${index + 1} (${step.id}): answered ${JSON.stringify(answers[index + 1])}. ${problem}`];
    });
    for (const mismatch of mismatches) console.error(mismatch);
    console.log(`${lesson.id}: ${lesson.steps.filter(isQuestion).length - mismatches.length} answers match, ${mismatches.length} differ`);
    if (mismatches.length > 0) process.exitCode = 1;
  } else if (command === 'record' && args.length > 3) {
    const [commit, reviewer, found, ...parts] = args as [string, Reviewer, string, ...string[]];
    if (!REVIEWERS.includes(reviewer)) throw new Error(`The reviewer is ${REVIEWERS.join(', ')}, not ${reviewer}`);
    const git = (...of: string[]) => execFileSync('git', of, { encoding: 'utf8' });
    const paths = readdirSync('src/content/lessons', { recursive: true, encoding: 'utf8' });
    const reviewed: Record<string, Record<string, { version: string; result: string }>> = {};
    for (const part of parts) {
      const [, slug, steps, result = 'good'] = /^([a-z0-9-]+)(?::((?:\d+|page)(?:,(?:\d+|page))*))?(?:=(\w+))?$/.exec(part) ?? [];
      if (!RESULTS.includes(result)) throw new Error(`The result is ${RESULTS.join(', ')}, not ${result}`);
      const path = paths.find(path => path.split('/').at(-1) === `${slug}.json`);
      if (!slug || !path) throw new Error(`There is no lesson in ${part}`);
      const lesson = JSON.parse(git('show', `${commit}:src/content/lessons/${path}`)) as Lesson;
      const symbols = [lesson.introducesSymbolId, ...(lesson.namesSymbolIds ?? [])].flatMap(id =>
        id ? [JSON.parse(git('show', `${commit}:src/content/glossary/${id.replace('symbol.', '')}.json`)) as SymbolEntry] : [],
      );
      const all = partsFor(reviewer, lesson, symbols);
      const read = steps?.split(',').map(number => {
        const part = all.find(({ id }) => id === (number === 'page' ? 'page' : lesson.steps[Number(number) - 1]?.id));
        if (!part) throw new Error(`${slug}, step ${number} is not for the ${reviewer}`);
        return part;
      });
      for (const { id, version } of read ?? all) (reviewed[slug] ??= {})[id] = { version, result };
    }
    const number = String(readdirSync(REVIEWS).filter(name => name.endsWith('.json')).length + 1).padStart(3, '0');
    const review: Review = {
      date: new Date().toLocaleDateString('sv'),
      commit: git('rev-parse', '--short', commit).trim(),
      reviewer,
      found,
      lessons: reviewed,
    };
    const file = join(REVIEWS, `${number}-${reviewer}.json`);
    writeFileSync(file, `${JSON.stringify(review, null, 2)}\n`, { flag: 'wx' });
    console.log(`Saved ${file}`);
  } else if (command === 'reviews') {
    const reviews = readdirSync(REVIEWS)
      .filter(name => name.endsWith('.json'))
      .sort()
      .map(name => JSON.parse(readFileSync(join(REVIEWS, name), 'utf8')) as Review);
    const open = unreviewed(lessons, reviews, read<SymbolEntry>('glossary'));
    for (const problem of open) console.error(problem);
    const total = lessons.flatMap(({ steps }) => steps.filter(isQuestion)).length;
    console.log(`${reviews.length} reviews, ${total} questions, ${lessons.length} lessons, ${open.length} missing reviews`);
    if (open.length > 0) process.exitCode = 1;
  } else {
    console.error('Usage: npm run gate -- sheets, compare, record or reviews. See the top of scripts/gate.ts');
    process.exitCode = 1;
  }
}
