import { lessons } from '../../../../tests/e2e/play.ts';
import { speakText } from '../../../../src/services/speech.ts';
const norm = (t: string) => speakText(t).toLowerCase().replace(/[,.]/g, ' ').replace(/\s+/g, ' ').trim();
for (const l of lessons) l.steps.forEach((s, i) => { const own = s.type === 'mcq' ? s.choices.map(c => c.label) : s.type === 'spot-error' ? s.lines.map(x => `$${x.latex}$`) : s.type === 'tap-build' ? s.tokens.map(t => t.label) : s.type === 'match-pairs' ? [...s.pairs.map(p => `L ${p.left}`), ...s.pairs.map(p => `R ${p.right}`)] : [];
  const m = new Map<string, string>(); for (const o of own) { const n = norm(o); if (m.has(n)) console.log(`${l.id.slice(7)}:${i + 1} ${s.type}: "${m.get(n)}" and "${o}" both sound: ${n}`); m.set(n, o); } });
// the same sound for two different formulas anywhere
import { readFileSync } from 'node:fs';
const t = readFileSync('tools/final-stage/rev/a11y2/speak.txt', 'utf8').split('\n'); const by = new Map<string, string[]>();
for (let i = 0; i < t.length; i += 2) { const [, latex] = t[i]!.split('\t'); const s = t[i + 1]!.trim(); const k = latex!.replace(/\\[,; ]|\\q?quad|\\left|\\right|[{}\s]|\\!/g, ''); by.set(s, [...new Set([...(by.get(s) ?? []), k])]); }
let n = 0; for (const [s, f] of by) if (f.length > 1) { n++; if (n < 200) console.log(`"${s.slice(0, 150)}"  ←  ${f.slice(0, 4).join('   |   ')}`); } console.log(n);
