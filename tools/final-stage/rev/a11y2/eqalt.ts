/** Descriptions of formulas against what speak() says now, and descriptions with a sum whose end nobody hears. */
import { lessons } from '../../../../tests/e2e/play.ts';
import { speak, speakText } from '../../../../src/services/speech.ts';
import { unspokenCommands } from '../../../../src/services/speech.ts';
const n = (s: string) => s.toLowerCase().replace(/[,.:;“”"]/g, ' ').replace(/\s+/g, ' ').trim();
let eq = 0, same = 0; const seen = new Set<string>();
const visit = (x: any, w: string) => { if (Array.isArray(x)) return x.forEach(y => visit(y, w)); if (!x || typeof x !== 'object') return;
  if (typeof x.altText === 'string') {
    if (x.kind === 'equation') { eq++; const miss = x.lines.filter((l: any) => !n(x.altText).includes(n(speak(l.latex)))); if (miss.length === 0) same++; else if (!seen.has(x.altText)) { seen.add(x.altText); console.log(`${w} EQ ALT ${x.altText}\n     SPEAK ${miss.map((l: any) => speak(l.latex)).join(' | ')}`); } }
    const out = x.altText.replace(/open bracket(?:(?!open bracket).)*?close bracket/g, '').replace(/open bracket(?:(?!open bracket).)*?close bracket/g, '');
    if (/ (plus|minus) \S+( \S+)? over | over \S+( \S+)? (plus|minus) |to the power of \S+( \S+)? (plus|minus) |(root|value) of \S+( \S+){0,2} (plus|minus) /.test(out) && !seen.has(x.altText)) { seen.add(x.altText); console.log(`${w} SUM ${x.kind} ${x.altText}`); }
  }
  for (const y of Object.values(x)) visit(y, w); };
for (const l of lessons) l.steps.forEach((s, i) => visit(s, `${l.id.slice(7)}:${i + 1}`));
console.log(eq, 'equations', same, 'the same as speak');
