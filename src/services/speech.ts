/** Formulas in words, for screen readers. KaTeX's own MathML gives buttons and answers no name. */
import { parseText, RAISED_T } from './text.ts';

/** What a command is called. Commands that only arrange a formula are empty. */
const NAMES: Readonly<Record<string, string>> = {
  '\\cdot': 'times',
  '\\times': 'times',
  '\\div': 'divided by',
  '\\;': '',
  '\\,': '',
  '\\ ': '',
  '\\quad': '',
  '\\left': '',
  '\\right': '',
  '=': 'equals',
  '+': 'plus',
  '<': 'is less than',
  '>': 'is greater than',
  '\\approx': 'is about',
  '\\le': 'is less than or equal to',
  '\\ge': 'is greater than or equal to',
  "'": 'prime',
  '\\Delta': 'the change in',
  '\\to': 'goes to',
  '\\partial': 'partial',
  '\\nabla': 'the gradient of',
  '\\max': 'the maximum of',
  '\\cos': 'the cosine of',
  '\\sin': 'the sine of',
  '\\dots': 'and so on',
  '\\int': 'the integral of',
  '\\in': 'is in',
  '\\notin': 'is not in',
  '\\top': 'transposed',
  '\\mid': 'given',
  '\\sim': 'is sampled from',
  '\\infty': 'infinity',
  '\\leftarrow': 'becomes',
  '\\coloneqq': 'is defined as',
  '\\triangleq': 'is defined as',
  '\\equiv': 'is defined as',
  '\\propto': 'is proportional to',
  '\\pm': 'plus or minus',
  '\\ll': 'is much less than',
  '\\gg': 'is much greater than',
  '\\odot': 'times, entry by entry,',
  '\\exp': 'exp',
  '\\min': 'the smaller of',
  '\\boxed': '',
  '\\|': 'and',
  '*': 'star',
  '/': 'over',
  '&': ',',
  '\\\\': ', then',
};

const NUMBERS = ['', 'one', 'two', 'three', 'four', 'five', 'six', 'seven', 'eight', 'nine', 'ten', 'eleven', 'twelve'];
const PARTS = ['', '', 'half', 'third', 'quarter', 'fifth', 'sixth', 'seventh', 'eighth', 'ninth', 'tenth'];

const TOKEN = /\\(?:text|operatorname)\s*\{[^{}]*\}|\\[a-zA-Z]+|\\.|\d+(?:\.\d+)?|\S/g;
/** Commands that `read` handles itself, because what follows belongs to them. */
const STRUCTURES = new Set(['\\frac', '\\sqrt', '\\log', '\\lvert', '\\rvert', '\\lVert', '\\rVert', '\\sum', '\\prod', '\\lim', '\\mathbb', '\\mathcal', '\\hat', '\\bar', '\\tilde', '\\mathbf', '\\boldsymbol', '\\argmax', '\\argmin', '\\kl', '\\begin', '\\end', '\\{', '\\}']);
/** Letters that name a vector: the dot between two of them is the dot product. */
const VECTORS = new Set(['u', 'v', 'q', 'k']);
/** Letters that name a function when a bracket follows: f(x) is "f of x", not "f times x". */
const FUNCTIONS = new Set(['f', 'g', 'r', 'L', 'H', 'P', 'p', 'q', 'O', '\\pi', '\\exp', '\\kl', '\\boldsymbol', '\\sigma', '\\operatorname{softmax}', '\\operatorname{Attention}', '\\operatorname{Concat}', '\\operatorname{FFN}', '\\operatorname{LayerNorm}']);
/** Greek letters that stand for a number. */
const LETTERS = new Set(['\\mu', '\\sigma', '\\theta', '\\eta', '\\alpha', '\\epsilon', '\\beta', '\\phi', '\\Phi', '\\pi']);

/** The divergence is one sign, whatever its letter looks like. */
const KL = /(?:D|\\mathbb\{D\})_\{\\mathrm\{KL\}\}/g;
/** Behind the name of a function: letters for its weights. */
const WEIGHTS = /^\\(?:theta|phi|Phi)$/;

const isKnown = (token: string) => !token.startsWith('\\') || token.startsWith('\\text') || token.startsWith('\\operatorname{') || token in NAMES || STRUCTURES.has(token) || LETTERS.has(token);

export const unspokenCommands = (latex: string): string[] => (latex.replace(KL, '\\kl').match(TOKEN) ?? []).filter(token => !isKnown(token));

function fraction(top: string, bottom: string): string {
  const [part, whole] = [Number(top), Number(bottom)];
  const name = PARTS[whole];
  // Fractions of one whole have everyday names. Anything else is a division.
  if (name && Number.isInteger(part) && part > 0 && part < whole) {
    return `${NUMBERS[part]} ${part === 1 ? name : `${name}s`}`;
  }
  if (/^(d|partial) /.test(top) && /^(d|partial) /.test(bottom)) return `${top}, ${bottom}`;
  return `${closed(top, OVER)} over ${closed(bottom, TIMES_OR_OVER)}`;
}

function power(exponent: string): string {
  // A raised capital letter is a label: W^Q is "W Q".
  if (exponent === NAMES['\\top'] || exponent === NAMES['*'] || /^[A-Z]$/.test(exponent)) return exponent;
  if (exponent === '2') return 'squared';
  return exponent === '3' ? 'cubed' : `to the power of ${closed(exponent, TIMES_OR_OVER)}`;
}

/** A plus or minus outside of spoken brackets: without brackets, nobody hears where such a part ends. */
const isOpenSum = (spoken: string): boolean => {
  // From the inside to the outside.
  const outside = spoken.replace(/open bracket(?:(?!open bracket).)*?close bracket/g, '');
  return outside === spoken ? / (plus|minus) /.test(spoken) : isOpenSum(outside);
};
/** The bar of a fraction, and not “the sum over i”. */
const OVER = /(?<!the sum|the product|value|,) over /;
const TIMES_OR_OVER = new RegExp(`${OVER.source}| times `);
/** The part of a formula in spoken brackets, if it is a sum or has another word after which nobody hears where it ends. */
const closed = (spoken: string, open: RegExp) => (isOpenSum(spoken) || open.test(spoken) ? `open bracket ${spoken} close bracket` : spoken);

/** Reads a formula aloud, for example `-\frac{1}{2}` as "negative one half". */
export function speak(latex: string): string {
  // Large brackets are read like small ones.
  const tokens = (latex.replace(KL, '\\kl').replace(RAISED_T, '^{\\top}').match(TOKEN) ?? []).filter(token => token !== '\\left' && token !== '\\right');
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
      if (/^\\(text|operatorname)/.test(token)) words.push(token.slice(token.indexOf('{') + 1, -1).trim());
      else if (token === '{') {
        value(read(tokens.length, '}'));
        at++;
      } else if (token === '[') {
        value(`the vector ${read(tokens.length, ']')}`);
        at++;
        isAfterVector = true;
      } else if (token === '(') {
        const opening = at - 1;
        // The name of a function can carry a stroke, as in f'(x), or its weights, as in f_θ(x).
        const before = (back: number) => tokens[opening - back] ?? '';
        const isWord = before(1) === '}' && (before(2).startsWith('\\text') || WEIGHTS.test(before(2))) && before(4) === '_';
        const hasWeights = WEIGHTS.test(before(1)) && before(2) === '_';
        // A bold name stands in curly brackets of its own.
        const name = before(before(1) === "'" ? 2 : isWord ? 5 : hasWeights ? (before(3) === '}' ? 6 : 3) : 1);
        const isInput = FUNCTIONS.has(name);
        const inner = read(tokens.length, ')');
        at++;
        if (isInput && !(name === 'p' && isOpenSum(inner) && !inner.includes(', '))) words.push('of');
        if ((isInput && inner.includes(', ') || ['\\max', '\\min', '\\sin', '\\cos', 'p'].includes(name)) && isOpenSum(inner)) {
          value(`, open bracket, ${inner}, close bracket`);
          continue;
        }
        if (['\\max', '\\min', '\\cos', '\\sin', '\\kl', '\\boldsymbol', '\\pi', 'r', 'P', 'p', 'H'].includes(name)) {
          // A list with dots reads well with its commas.
          value(inner.includes(NAMES['\\dots']!) ? inner : inner.replace(',', ' and'));
          continue;
        }
        if (name.startsWith('\\operatorname') && inner.includes(', ')) {
          value(inner);
          continue;
        }
        if (inner.includes(', ')) {
          value(isInput ? inner.replace(',', ' and') : `the point ${inner}`);
          continue;
        }
        // Brackets around a single number only keep two signs apart. Before a power they also say what is multiplied by itself.
        const isPower = tokens[at] === '^' && inner.startsWith('negative');
        value(!isPower && /^(negative )?([\d.]+|[a-z]+( sub \w+)?)$/.test(inner) ? inner : `, open bracket, ${inner}, close bracket`);
      } else if (token === '-' || token === '−') {
        words.push(isAfterValue ? 'minus' : 'negative');
        isAfterValue = false;
      } else if (token === '\\frac') {
        const top = argument();
        value(fraction(top, argument()));
      } else if (['\\hat', '\\bar', '\\tilde'].includes(token)) value(`${argument()} ${token.slice(1)}`);
      else if (token === '\\mathbf' || token === '\\boldsymbol') {
        const name = argument();
        value(`bold ${/^[A-Z]$/.test(name) ? 'capital ' : ''}${name}`);
        isAfterVector = true;
      }
      else if (token === '\\kl') {
        words.push('the K L divergence');
        if (tokens[at] !== '[') continue;
        at++;
        value(`of ${read(tokens.length, ']')}`);
        at++;
      } else if (['\\argmax', '\\argmin', '\\max', '\\min'].includes(token) && tokens[at] === '_') {
        at++;
        const best = { '\\argmax': 'the arg max', '\\argmin': 'the arg min', '\\max': 'the largest value', '\\min': 'the smallest value' }[token];
        words.push(`${best}, over ${argument()}, of`);
        isAfterValue = false;
      } else if (token === '\\nabla' && tokens[at] === '_') {
        at++;
        words.push(`the gradient, for ${argument()}, of`);
        isAfterValue = false;
      } else if (token === '\\sqrt') {
        const inner = argument();
        // Otherwise nobody hears where the root ends. Commas would split the inputs of a function.
        const needsEnd = isOpenSum(inner) || inner.includes(' ') && !/^([)\]},=]|\\(approx|rVert|rvert|quad|end|text|\}))?$/.test(tokens[at] ?? '');
        value(`the square root of ${needsEnd ? `open bracket ${inner} close bracket` : inner}`);
      }
      else if (token === '\\lvert') {
        const isSize = ['\\mathcal', 'S'].includes(tokens[at]!) || (tokens[at] === 'y' && tokens[at + 1] === '\\rvert');
        value(`${isSize ? 'the size of' : 'the absolute value of'} ${closed(read(tokens.length, '\\rvert'), /$^/)}`);
        at++;
      } else if (token === '\\lVert') {
        const inner = read(tokens.length, '\\rVert');
        at++;
        let name = 'norm';
        if (tokens[at] === '_') {
          at++;
          name = `${argument()} norm`;
        }
        // "The norm of x squared" could mean the norm of x².
        const isSquared = tokens[at] === '^' && tokens[at + 1] === '2';
        if (isSquared) at += 2;
        value(`the ${isSquared ? 'squared ' : ''}${name} of ${isOpenSum(inner) ? `, open bracket, ${inner}, close bracket` : inner}`);
      } else if (token === '\\{') {
        const inside = read(tokens.length, '\\}');
        at++;
        if (tokens[at] !== '_') {
          value(`the set of ${inside}`);
          continue;
        }
        // Behind a set, an index says how many elements there are.
        at++;
        value(`the set of ${inside.replace('the point', 'the pair')}, for ${argument()}`);
        if (tokens[at] !== '^') continue;
        at++;
        words.push(`to ${argument()}`);
      } else if (token === '\\begin') {
        argument();
        value(`the matrix with rows ${read(tokens.length, '\\end')}`);
        at++;
        argument();
      } else if (token === '\\mathcal') {
        const letter = argument();
        if (letter !== 'N') {
          value(letter === 'B' ? 'the batch B' : letter === 'O' ? 'O' : `curly ${letter}`);
          continue;
        }
        value('the normal distribution');
        if (tokens[at] !== '(') continue;
        at++;
        const inside = read(tokens.length, ')').split('; ');
        at++;
        const [mean, variance] = inside.at(-1)!.split(', ');
        words.push(`${inside.length > 1 ? `of ${inside[0]!.trim()}, ` : ''}with mean ${mean} and variance ${variance}`);
      } else if (token === '\\mathbb') {
        const letter = argument();
        if (letter === 'E' && ['[', '_'].includes(tokens[at]!)) {
          words.push('the expected value');
          // Below the E stands where the numbers come from.
          if (tokens[at] === '_') {
            at++;
            const drawn = argument().replaceAll('the point', 'the pair');
            words.push(drawn.includes('is sampled from') ? `, where ${drawn},` : `over ${drawn},`);
          }
          words.push('of');
          at++;
          value(read(tokens.length, ']'));
          at++;
          continue;
        }
        value(letter);
        // The small number on R counts entries: it is no power.
        if (tokens[at] === '^') {
          at++;
          words.push(argument());
        }
      } else if (token === '\\sum' || token === '\\prod') {
        words.push(token === '\\sum' ? 'the sum' : 'the product');
        for (const [sign, word] of [['_', 'from'], ['^', 'to']] as const) {
          if (tokens[at] !== sign) continue;
          at++;
          const limit = argument().replaceAll('the point', 'the pair');
          // A single letter or a set below names what is counted, without a start.
          words.push(sign === '_' && /^([a-z]|the pair \w, \w)( is (not )?in .*)?$/.test(limit) ? `over ${limit.replace(/ is (not )?in /, ' $1in ')}` : `${word} ${limit}`);
        }
        words.push('of');
        isAfterValue = false;
      } else if (token === '\\lim') {
        words.push('the limit');
        if (tokens[at] === '_') {
          at++;
          words.push(`, as ${argument()},`);
        }
        words.push('of');
        isAfterValue = false;
      } else if (token === '\\log') {
        const hasBase = tokens[at] === '_';
        if (hasBase) at++;
        words.push(hasBase ? `log base ${argument()} of` : 'log of');
        isAfterValue = false;
        // “Log of 8 over 2” could also mean that the logarithm is divided.
        if (tokens[at] === '\\frac') value(closed(argument(), OVER));
      } else if (token === '^') {
        // A raised letter in brackets is the number of an example, or of a layer.
        if (tokens[at] === '{' && tokens[at + 1] === '(') {
          at += 2;
          words.push(`number ${read(tokens.length, ')')}`);
          at += 2;
        } else words.push(power(argument()));
      } else if (token === '_') {
        if (tokens[at] === '{' && tokens[at + 1] === '<') {
          at += 2;
          words.push(`before ${read(tokens.length, '}')}`);
          at++;
        } else {
          const place = argument().replace(/ ?: ?/, ' to ').replace('the point', 'the pair');
          words.push(`sub ${isOpenSum(place) ? `open bracket ${place} close bracket` : place}`);
        }
      }
      else if (token === '\\cdot' && wasAfterVector && (['[', '\\mathbf'].includes(tokens[at]!) || VECTORS.has(tokens[at]!))) {
        words.push('dot');
        isAfterValue = false;
      } else if (token === '\\times' && /^(\d+|[a-z?])$/.test(tokens[at] ?? '') && tokens[at + 1] !== '^') {
        // A shape such as 2 × 3. In 3 × 10^4 the sign means times.
        words.push('by');
        isAfterValue = false;
      } else if (token === '\\sim' && (words.length === 0 || /^\d/.test(tokens[at] ?? ''))) words.push('about');
      else if (LETTERS.has(token)) value(token.slice(1));
      else if (/^[a-zA-Z\d]/.test(token)) {
        value(token);
        isAfterVector = VECTORS.has(token);
      }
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

  return read(tokens.length).replace(/^, /, '');
}

/** Text with formulas as one plain sentence, for names that cannot hold a formula. Bold is only for the eye. */
export const speakText = (text: string): string =>
  parseText(text)
    .map(part => ('latex' in part ? speak(part.latex) : part.text.replaceAll('**', '')))
    .join('');
