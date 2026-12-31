import { lessons } from './lib.ts';
import { speak } from '../../../../src/services/speech.ts';
import { formulasOf } from '../../../../src/services/visuals.ts';
const norm = (t: string) => t.toLowerCase().replace(/[^a-z0-9.]+/g, ' ').trim();
let same = 0, all = 0; const odd: string[] = []; const len: number[] = [];
for (const l of lessons) l.steps.forEach((s, i) => { const v = s.visual; if (v) len.push(v.altText.length); if (v?.kind !== 'equation') return; all++;
  const said = formulasOf(v.lines).map(f => speak(f.join(' ').replaceAll('{}', '')));
  const alt = norm(v.altText); if (said.every(x => alt.includes(norm(x)))) same++; else odd.push(`${l.id.slice(7)}:${i + 1} ${v.lines.some(x => x.latex.includes('boxed')) ? 'BOXED' : ''}\n  SPEAK ${said.join(' ### ')}\n  ALT   ${v.altText}`); });
console.log(same, 'of', all, 'equal what speak says; alt length max', Math.max(...len), 'over 400:', len.filter(x => x > 400).length); console.log(odd.join('\n'));
