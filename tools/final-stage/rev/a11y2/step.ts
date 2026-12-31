import { lessons } from '../../../../tests/e2e/play.ts';
import { speakText } from '../../../../src/services/speech.ts';
const walk = (x: any): any => typeof x === 'string' ? speakText(x) : Array.isArray(x) ? x.map(walk) : x && typeof x === 'object' ? Object.fromEntries(Object.entries(x).filter(([k]) => !['id', 'type', 'kind', 'correct'].includes(k) || k === 'correct').map(([k, y]) => [k, k === 'latex' ? speakText(`$${y}$`) : walk(y)])) : x;
for (const a of process.argv.slice(2)) { const [s, n] = a.split(':'); const st: any = lessons.find(l => l.id === `lesson.${s}`)!.steps[Number(n) - 1]; const { visual, ...rest } = st; console.log(a, st.type, JSON.stringify(walk(rest), null, 1).replace(/\n\s*/g, ' '), visual ? `\n   ALT ${visual.altText}` : ''); }
