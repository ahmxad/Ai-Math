/** Formulas in words, for screen readers. KaTeX's own MathML gives buttons and answers no name. */
import { parseText } from './text.ts';

/** What a command is called. Commands that only arrange a formula are empty. */
const NAMES: Readonly<Record<string, string>> = {
  '\\cdot': 'times',
  '\\times': 'times',
  '\\div': 'divided by',
  '\\;': '',
  '\\,': '',
  '\\ ': '',
  '\\quad': '',
  '=': 'equals',
  '+': 'plus',
  '<': 'is less than',
  '>': 'is greater than',
  '\\approx': 'is about',
  '\\le': 'is less than or equal to',
  '\\ge': 'is greater than or equal to',
  "'": 'prime',
  '\\Delta': 'the change in',
  '\\max': 'the larger of',
};

const NUMBERS = ['', 'one', 'two', 'three', 'four', 'five', 'six', 'seven', 'eight', 'nine', 'ten', 'eleven', 'twelve'];
const PARTS = ['', '', 'half', 'third', 'quarter', 'fifth', 'sixth', 'seventh', 'eighth', 'ninth', 'tenth'];

const TOKEN = /\\text\s*\{[^{}]*\}|\\[a-zA-Z]+|\\.|\d+(?:\.\d+)?|\S/g;
/** Commands that `read` handles itself, because what follows belongs to them. */
const STRUCTURES = new Set(['\\frac', '\\sqrt', '\\log', '\\lvert', '\\rvert']);
/** Letters that name a function when a bracket follows: f(x) is "f of x", not "f times x". */
const FUNCTIONS = new Set(['f', 'g']);

const isKnown = (token: string) => !token.startsWith('\\') || token.startsWith('\\text') || token in NAMES || STRUCTURES.has(token);

export const unspokenCommands = (latex: string): string[] => (latex.match(TOKEN) ?? []).filter(token => !isKnown(token));

function fraction(top: string, bottom: string): string {
  const [part, whole] = [Number(top), Number(bottom)];
  const name = PARTS[whole];
  // Fractions of one whole have everyday names. Anything else is a division.
  if (name && Number.isInteger(part) && part > 0 && part < whole) {
    return `${NUMBERS[part]} ${part === 1 ? name : `${name}s`}`;
  }
  return top.startsWith('d ') && bottom.startsWith('d ') ? `${top}, ${bottom}` : `${top} over ${bottom}`;
}

function power(exponent: string): string {
  if (exponent === '2') return 'squared';
  return exponent === '3' ? 'cubed' : `to the power of ${exponent}`;
}

/** Reads a formula aloud, for example `-\frac{1}{2}` as "negative one half". */
export function speak(latex: string): string {
  const tokens = latex.match(TOKEN) ?? [];
  let at = 0;

  /** One token, or everything between curly brackets. */
  const argument = (): string => {
    if (tokens[at] !== '{') return read(at + 1);
    at++;
    const inner = read(tokens.length, '}');
    at++;
    return inner;
  };

  /** Reads until token number `end`, or until the bracket `close`. */
  function read(end: number, close?: string): string {
    const words: string[] = [];
    /** Whether something that a sign can stand behind was just read. */
    let isAfterValue = false;
    let isAfterVector = false;
    const value = (word: string) => {
      words.push(word);
      isAfterValue = true;
    };
    while (at < end && at < tokens.length && tokens[at] !== close) {
      const token = tokens[at++]!;
      const wasAfterVector = isAfterVector;
      isAfterVector = false;
      if (token.startsWith('\\text')) words.push(token.slice(token.indexOf('{') + 1, -1).trim());
      else if (token === '{') {
        value(read(tokens.length, '}'));
        at++;
      } else if (token === '[') {
        value(`the vector ${read(tokens.length, ']')}`);
        at++;
        isAfterVector = true;
      } else if (token === '(') {
        const opening = at - 1;
        const isInput = FUNCTIONS.has(tokens[opening - 1] ?? '');
        const inner = read(tokens.length, ')');
        at++;
        if (isInput) words.push('of');
        if (tokens[opening - 1] === '\\max') {
          value(inner.replace(',', ' and'));
          continue;
        }
        if (inner.includes(', ')) {
          value(`the point ${inner}`);
          continue;
        }
        // Brackets around a single number only keep two signs apart.
        value(/^(negative )?([\d.]+|[a-z])$/.test(inner) ? inner : `, open bracket, ${inner}, close bracket`);
      } else if (token === '-' || token === '−') {
        words.push(isAfterValue ? 'minus' : 'negative');
        isAfterValue = false;
      } else if (token === '\\frac') {
        const top = argument();
        value(fraction(top, argument()));
      } else if (token === '\\sqrt') value(`the square root of ${argument()}`);
      else if (token === '\\lvert') {
        value(`the absolute value of ${read(tokens.length, '\\rvert')}`);
        at++;
      } else if (token === '\\log') {
        const hasBase = tokens[at] === '_';
        if (hasBase) at++;
        words.push(hasBase ? `log base ${argument()} of` : 'log of');
        isAfterValue = false;
      } else if (token === '^') words.push(power(argument()));
      else if (token === '_') words.push(`sub ${argument()}`);
      else if (token === '\\cdot' && wasAfterVector && tokens[at] === '[') {
        words.push('dot');
        isAfterValue = false;
      } else if (/^[a-zA-Z\d]/.test(token)) value(token);
      else {
        words.push(NAMES[token] ?? token.replace('\\', ''));
        if (NAMES[token] !== '') isAfterValue = token === "'";
      }
    }
    return words
      .filter(Boolean)
      .join(' ')
      .replace(/ +([,.:;])/g, '$1');
  }

  return read(tokens.length);
}

/** Text with formulas as one plain sentence, for names that cannot hold a formula. */
export const speakText = (text: string): string =>
  parseText(text)
    .map(part => ('latex' in part ? speak(part.latex) : part.text))
    .join('');
