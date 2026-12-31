/** Would the smallest change cure the readings? A copy of speech.ts with three changed lines, against all formulas. */
import { readFileSync, writeFileSync } from 'node:fs';
let s = readFileSync('src/services/speech.ts', 'utf8').replace("'./text.ts'", "'../../../../src/services/text.ts'");
const rep = (a: string, b: string) => { if (!s.includes(a)) throw new Error(a); s = s.replace(a, b); };
rep("const needsEnd = inner.includes(' ') &&", "const needsEnd = isOpenSum(inner) || inner.includes(' ') &&");
rep("${read(tokens.length, '\\\\rvert')}`", "${closed(read(tokens.length, '\\\\rvert'), /$^/)}`");
rep("if (isInput && inner.includes(', ') && isOpenSum(inner)) {", "if ((isInput && inner.includes(', ') || ['\\\\max', '\\\\min', '\\\\sin', '\\\\cos', 'p'].includes(name)) && isOpenSum(inner)) {");
rep("if (isInput) words.push('of');", "if (isInput && !(name === 'p' && isOpenSum(inner) && !inner.includes(', '))) words.push('of');");
writeFileSync('tools/final-stage/rev/a11y2/speech-new.ts', s);
const { speak } = await import('./speech-new.ts'); const { speak: now } = await import('../../../../src/services/speech.ts');
const t = readFileSync('tools/final-stage/rev/a11y2/speak.txt', 'utf8').split('\n'); let n = 0; for (let i = 0; i < t.length; i += 2) { const [w, ...l] = t[i]!.split('\t'); const f = l.join('\t'); if (speak(f) !== now(f)) { n++; console.log(`${w} ${f}\n    ${speak(f)}`); } } console.log(n, 'readings change');
