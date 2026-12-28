import type { LessonId, SymbolEntry } from '../contracts/curriculum.ts';
import type { Curriculum } from './content.ts';
import { INSTRUMENTS } from './lab.ts';
import { links } from './links.ts';

export type FoundKind = 'Symbol' | 'Lesson' | 'Unit' | 'Paper' | 'Summary' | 'Page';
export interface Found {
  readonly kind: FoundKind;
  readonly name: string;
  readonly detail: string;
  readonly to: string;
  /** The lessons whose shards light up in the glass. */
  readonly lessonIds: readonly LessonId[];
  /** Only for a symbol: how it looks. */
  readonly latex?: string;
}

const PAGES = [
  ['Appearance', 'colours colors night day theme dark light mode settings', links.settings],
  ['Graphics', 'slow battery hot animation motion settings', links.settings],
  ['Backup', 'restore export import save file progress settings', links.backup],
  ['Reset progress', 'delete erase start again new settings', links.settings],
  ['Downloads', 'offline internet storage space size', links.downloads],
  ['My mistakes', 'wrong repeat notebook errors practice', links.mistakes],
  ['Goal', 'paper aim path plan', links.goals],
  ['Map of ideas', 'needs before stuck difficult graph', links.map],
  ['Attention formula', 'whole finished', links.formula],

  ['Progress', 'badges points days you', links.progress],
  ['Practice by topic', 'practice questions exercise unit train', links.practice],
  ['Bookmarks', 'saved favourites favorites marked star', links.bookmarks],
  ['Placement test', 'find start skip level know already', links.placement],
  ['Install app', 'put phone offline home screen', links.install],
  ['All lessons', 'list course map overview', links.allLessons],
  ...INSTRUMENTS.map(({ id, name }) => [`Lab: ${name}`, 'play instrument try interactive', links.instrument(id)] as const),
] as const;
const EMPTY = new Set('a the of is what to in does mean symbol with an and how do i work works'.split(' '));
/** Signs that somebody can type or paste, as the words that their symbols are found by. */
const SPOKEN: Readonly<Record<string, string>> = {
  '%': 'percent', '=': 'equals', '+': 'plus', '−': 'minus', '<': 'less', '≤': 'less', '≥': 'greater than', '√': 'root', '±': 'plus or minus', '∝': 'proportional', '∏': 'product', 'λ': 'lambda', 'π': 'pi', '∑': 'sum', '≈': 'about equal', '∇': 'gradient', '∂': 'partial',
  '∈': '\\in', '∞': 'infinity', '·': 'times', '×': 'times', '⊙': 'place by place', 'α': 'alpha', 'β': 'beta', 'δ': 'delta', 'ε': 'epsilon', 'η': 'eta', 'θ': 'theta',
  // The second one is the micro sign that some keyboards type.
  'μ': 'mu', 'µ': 'mu', 'σ': 'sigma',
};
const plain = (text: string) =>
  text
    .toLowerCase()
    .replace(/./gu, sign => (SPOKEN[sign] ? ` ${SPOKEN[sign]} ` : sign))
    .normalize('NFKD')
    .replace(/[^\p{L}\p{N}\\ ]+/gu, ' ')
    .trim();

/** At most one mistake, or two in a word of nine letters and more: a wrong, missing or extra letter, or two that changed places. */
function isNear(word: string, known: string): boolean {
  const allowed = word.length >= 9 ? 2 : word.length >= 5 ? 1 : 0;
  if (allowed === 0 || Math.abs(word.length - known.length) > allowed) return false;
  const rows = [Array.from({ length: known.length + 1 }, (_, i) => i)];
  for (let i = 1; i <= word.length; i++) {
    const [row, before] = [[i], rows[i - 1]!];
    for (let j = 1; j <= known.length; j++) {
      const isSame = word[i - 1] === known[j - 1];
      const isSwapped = i > 1 && j > 1 && word[i - 1] === known[j - 2] && word[i - 2] === known[j - 1];
      row[j] = Math.min(before[j]! + 1, row[j - 1]! + 1, before[j - 1]! + (isSame ? 0 : 1), isSwapped ? rows[i - 2]![j - 2]! + 1 : Infinity);
    }
    rows.push(row);
  }
  return rows.at(-1)!.at(-1)! <= allowed;
}

/** From 0 to 3. Every word must be found, a hit in the name counts most. The start of a word counts less when it is very short: “mu” is not “multiply”. */
function score(asked: readonly string[], name: string, more: string): number {
  const [first, second] = [` ${plain(name)} `, ` ${plain(more)} `];
  const both = first + second;
  let sum = 0;
  for (const word of asked) {
    const points = first.includes(` ${word} `) || (word.length > 2 && first.includes(` ${word}`))
      ? 3
      : second.includes(` ${word} `)
        ? 2.2
        : both.includes(` ${word}`)
          ? 2
          : both.includes(word) || both.split(' ').some(known => isNear(word, known))
            ? 1
            : 0;
    if (points === 0) return 0;
    sum += points;
  }
  return sum / asked.length;
}

/** What somebody asks for, word by word. */
function wordsOf(wanted: string): readonly string[] {
  // A hyphen inside a word is no minus.
  const all = plain(wanted.trim().replace(/^[-–]$/, '−')).split(/\s+/).filter(Boolean);
  // “a” alone is a search for the letter.
  return all.some(word => !EMPTY.has(word)) ? all.filter(word => !EMPTY.has(word)) : all;
}

/** Symbols by their name, their sign or how they look. One letter must begin a word. Without any words, all of them. */
export function findSymbols({ symbols, words }: Pick<Curriculum, 'symbols' | 'words'>, wanted: string): readonly SymbolEntry[] {
  if (wanted.trim() === '') return symbols;
  const asked = wordsOf(wanted);
  const least = asked.join('').length === 1 ? 2 : 1;
  return symbols.filter(({ id, name, spokenAs, latex }) => asked.length > 0 && score(asked, name, `${spokenAs} ${words.symbols[id] ?? ''} ${latex}`) >= least);
}

/** Everything in the app that fits these words, the best first. Signs can be described: “upside-down triangle”. */
export function find({ symbols, lessons, map, words, chapters }: Curriculum, wanted: string): readonly Found[] {
  const asked = wordsOf(wanted);
  if (asked.length === 0) return [];
  // Whoever types a sign looks for the sign first, and then for its lesson.
  const isSign = wanted.trim() in SPOKEN;
  const partOf = (id: LessonId) => map.parts.find(({ lessonIds }) => lessonIds.includes(id));
  const found: (readonly [number, Found])[] = [
    ...symbols.map(({ id, name, spokenAs, latex }) => [
      score(asked, name, `${spokenAs} ${words.symbols[id] ?? ''} ${latex}`) + (isSign ? 0.4 : 0.3),
      { kind: 'Symbol', name, detail: `Read as “${spokenAs}”`, to: `${links.symbols}?open=${id.slice('symbol.'.length)}`, latex, lessonIds: lessons.filter(lesson => lesson.introducesSymbolId === id).map(lesson => lesson.id) },
    ] as const),
    ...lessons.map(lesson => {
      const part = partOf(lesson.id);
      return [
        score(asked, `${lesson.metadata.title} ${words.lessons[lesson.id] ?? ''}`, lesson.metadata.summary) + 0.35,
        { kind: 'Lesson', name: lesson.metadata.title, detail: lesson.metadata.summary, to: part ? links.about(part, lesson) : links.lesson(lesson), lessonIds: [lesson.id] },
      ] as const;
    }),
    ...map.parts.map(part => [
      score(asked, `${part.title} ${part.about}`, part.purpose) + 0.1,
      { kind: 'Unit', name: `${part.title} (${part.about})`, detail: part.purpose, to: links.part(part), lessonIds: part.lessonIds },
    ] as const),
    ...map.goals.map(({ paper, title, authors, summary, lessonId }) => {
      const [part, lesson] = [partOf(lessonId), lessons.find(({ id }) => id === lessonId)];
      return [
        lesson ? score(asked, paper, `${title} ${authors} ${summary} paper`) + 0.4 : 0,
        { kind: 'Paper', name: paper, detail: title, to: part && lesson ? links.about(part, lesson) : links.course, lessonIds: [lessonId] },
      ] as const;
    }),
    ...chapters.flatMap(({ unitId, title, sections }) =>
      sections.map(section => [
        score(asked, section.title, ''),
        { kind: 'Summary', name: section.title, detail: title, to: `${links.summaries(unitId)}?open=${section.id}`, lessonIds: [] },
      ] as const),
    ),
    ...PAGES.map(([name, more, to]) => [score(asked, name, more), { kind: 'Page', name, detail: '', to, lessonIds: [] }] as const),
  ];
  return found
    .filter(([points]) => points >= 1)
    .sort(([a], [b]) => b - a)
    .slice(0, 12)
    .map(([, hit]) => hit);
}
