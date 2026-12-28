/** The words of docs/WORDS.md: each one is taught in its lesson, not used before it, and its nickname is not used after it. */
import type { Lesson, SymbolEntry } from '../src/contracts/curriculum.ts';
import { textsOf } from './texts.ts';

interface Word {
  readonly word: string;
  /** It also has an everyday meaning, so it may come earlier. */
  readonly isEveryday: boolean;
  readonly lesson: string;
  /** Phrases that no later lesson uses, except the named one. */
  readonly gone: readonly { readonly phrase: string; readonly except: string | undefined }[];
}

/** The rows of every level that is not marked "(planned)", and of all levels for the check that the lesson exists. */
export function wordsIn(markdown: string): { readonly all: readonly Word[]; readonly inUse: readonly Word[] } {
  const all: Word[] = [];
  const inUse: Word[] = [];
  let isPlanned = true;
  for (const line of markdown.split('\n')) {
    if (line.startsWith('## ')) isPlanned = line.includes('(planned)');
    const [, name = '', , lesson = '', , gone = ''] = line.split('|').map(cell => cell.trim());
    if (!line.startsWith('|') || !/^[a-z0-9-]+$/.test(lesson) || /^-+$/.test(lesson)) continue;
    const word: Word = {
      word: name.replace(/\s*\*$/, ''),
      isEveryday: name.endsWith('*'),
      lesson,
      gone: [...gone.matchAll(/`([^`(]+?)\s*(?:\(([a-z0-9-]+)\))?`/g)].map(([, phrase = '', except]) => ({ phrase, except })),
    };
    all.push(word);
    if (!isPlanned) inUse.push(word);
  }
  return { all, inUse };
}

/** Finds the word in every form: terms, axes, matrices, queries, expanded. */
export function pattern(word: string): RegExp {
  const forms = word.toLowerCase().replace(/[.*+?^${}()|[\]\\]/g, '\\$&').replace(/ix$/, 'i(?:x|ces)').replace(/dex$/, 'd(?:ex|ices)').replace(/is$/, '[ie]s').replace(/y$/, '(?:y|ies)').replace(/(?<=[a-z]{4})e$/, '(?:e|ing)').replace(/ /g, '[\\s-]+');
  return new RegExp(`(?<![a-z-])${forms}(?:s|es|d|ed|ing)?(?![a-z-])`, 'i');
}

/** The new words that a text sets in bold, as `**word**`. */
const boldIn = (text: string) => text.split('**').filter((_, index) => index % 2 === 1);

export function wordProblems(markdown: string, lessons: readonly Lesson[], symbols: readonly SymbolEntry[]): string[] {
  const problems: string[] = [];
  const { all, inUse } = wordsIn(markdown);
  const place = new Map(lessons.map(({ id }, index) => [id.replace('lesson.', ''), index]));
  for (const { word, lesson } of all) if (!place.has(lesson)) problems.push(`WORDS.md: "${word}" names the lesson "${lesson}", which does not exist`);
  const bySymbol = new Map(symbols.map(symbol => [symbol.id, symbol]));
  // A formula is not a word.
  const plain = (file: object, where = '') => textsOf(file).map(({ path, text }) => ({ path: where + path, text: text.replace(/\$[^$]*\$/g, ' x ') }));
  const texts = lessons.map(lesson => plain(lesson));
  // The help for a symbol belongs to the lesson that teaches it. It may look ahead ("in later lessons"), so only the old words are looked for.
  const help = lessons.map(lesson => [lesson.introducesSymbolId, ...(lesson.namesSymbolIds ?? [])].flatMap(id => (id && bySymbol.has(id) ? plain(bySymbol.get(id)!, `${id}.`) : [])));
  texts.forEach((own, index) => {
    const slug = lessons[index]!.id.replace('lesson.', '');
    const taught = all.filter(({ lesson }) => lesson === slug).map(({ word }) => pattern(word));
    for (const { path, text } of own) {
      if (text.split('**').length % 2 === 0) problems.push(`${slug}#${path}: a ** has no partner outside of a formula`);
      for (const term of boldIn(text)) {
        if (!/^steps\..+\.body$/.test(path)) problems.push(`${slug}#${path}: only the body of a step sets a new word in bold`);
        else if (!taught.some(word => word.test(term))) problems.push(`${slug}#${path}: "${term}" is in bold, but WORDS.md does not name it for this lesson`);
      }
    }
  });
  for (const { word, isEveryday, lesson, gone } of inUse) {
    const taught = place.get(lesson);
    if (taught === undefined) continue;
    const isWord = pattern(word);
    if (!texts[taught]!.some(({ text }) => boldIn(text).some(term => isWord.test(term)))) problems.push(`WORDS.md: no step of "${lesson}" explains "${word}" and sets it in bold`);
    texts.forEach((own, index) => {
      const slug = lessons[index]!.id.replace('lesson.', '');
      const say = (phrase: RegExp, message: string, read = own) => {
        for (const { path, text } of read) if (phrase.test(text)) problems.push(`${slug}#${path}: ${message}`);
      };
      if (index < taught && !isEveryday) say(isWord, `uses "${word}", which "${lesson}" teaches later`);
      if (index > taught) for (const { phrase, except } of gone) if (slug !== except) say(pattern(phrase), `uses "${phrase}"; since "${lesson}" the word is "${word}"`, [...own, ...help[index]!]);
    });
  }
  return problems;
}
