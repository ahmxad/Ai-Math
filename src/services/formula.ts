/** Which part of the attention formula each level lights, and why that part belongs to it. The order is the one of the levels. */
import type { CoursePart } from '../contracts/curriculum.ts';

interface FormulaPart {
  readonly latex: string;
  readonly name: string;
  readonly why: string;
}
const PARTS: Readonly<Record<string, FormulaPart>> = {
  'unit.numbers': { latex: '\\sqrt{\\;\\;}', name: 'the root and the fraction bar', why: 'You learn to read a root and a fraction.' },
  'unit.functions': { latex: '(\\;\\;)', name: 'the brackets', why: 'What stands between them goes into a function.' },
  'unit.vectors': { latex: 'K^T', name: 'K and the small T', why: 'K is a table of numbers. The small T makes its rows into columns.' },
  'unit.chance': { latex: 'd_k', name: 'd with a small k', why: 'It says how long the lists are. Longer lists give scores that spread more, so we divide by its root.' },
  'unit.change': { latex: '\\mathrm{max}', name: 'the word max', why: 'It means the largest: the largest score gets the largest share. Slopes are how an AI learns good scores.' },
  'unit.learning': { latex: '\\mathrm{soft}', name: 'the word soft', why: 'Softmax turns scores into shares that add up to 1.' },
  'unit.attention': { latex: 'Q', name: 'the letter Q', why: 'It holds what each word is looking for.' },
  'unit.papers': { latex: 'V', name: 'the letter V', why: 'It holds what each word passes on. It is the last letter, and then you can read the whole line.' },
};
/** Undefined for a level that is not in the formula, which only happens in tests. */
export const formulaPart = (level: CoursePart['unitId']): FormulaPart | undefined => PARTS[level];
