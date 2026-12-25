/** Which part of the attention formula each level lights, and why that part belongs to it. The order is the one of the levels. */
import type { CoursePart } from '../contracts/curriculum.ts';

interface FormulaPart {
  readonly latex: string;
  readonly name: string;
  readonly why: string;
}
const PARTS: Readonly<Record<string, FormulaPart>> = {
  'unit.numbers': { latex: '\\sqrt{\\;\\;}', name: 'the root and the fraction bar', why: 'This level teaches both.' },
  'unit.functions': { latex: '(\\;\\;)', name: 'the brackets', why: 'They hold the input of a function.' },
  'unit.vectors': { latex: 'K^T', name: 'K and the small T', why: 'K is a table of numbers, and the small T turns its rows into columns.' },
  'unit.chance': { latex: 'd_k', name: 'd with a small k', why: 'It is the length of the lists. Longer lists give scores that spread more widely, so the formula divides by the root of this length.' },
  'unit.change': { latex: '\\mathrm{max}', name: 'the word max', why: 'It is short for maximum, because the largest score gets the largest share. A model learns its scores with slopes, the topic of this level.' },
  'unit.learning': { latex: '\\mathrm{soft}', name: 'the word soft', why: 'Softmax turns scores into shares that add up to 1.' },
  'unit.attention': { latex: 'Q', name: 'the letter Q', why: 'It is a table that describes what each word is looking for.' },
  'unit.papers': { latex: 'V', name: 'the letter V', why: 'It is a table with the information that each word passes on.' },
};
/** Undefined for a level that is not in the formula, which only happens in tests. */
export const formulaPart = (level: CoursePart['unitId']): FormulaPart | undefined => PARTS[level];
