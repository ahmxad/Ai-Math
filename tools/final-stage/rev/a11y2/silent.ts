/** Every movable picture: does the sentence below it change with each control? In pictures with two controls nothing else is announced. */
import { lessons } from '../../../../tests/e2e/play.ts';
import { describe, visualParameters, snap } from '../../../../src/services/visuals.ts';
import { evaluate } from '../../../../src/services/math.ts';
import { speakText } from '../../../../src/services/speech.ts';
let all = 0;
for (const l of lessons) l.steps.forEach((s, i) => {
  const ps = s.type === 'slider-lab' ? s.parameters.map(p => ({ id: p.id, label: p.label, min: evaluate(p.min), max: evaluate(p.max), step: evaluate(p.step), initial: evaluate(p.initial) })) : s.visual?.interactive ? visualParameters(s.visual) : [];
  if (!s.visual || !ps.length) return; all++;
  const start = Object.fromEntries(ps.map(p => [p.id, p.initial])); const say = (v: Record<string, number>) => speakText(describe(s.visual!, v));
  for (const p of ps) { const n = Math.min(40, Math.round((p.max - p.min) / p.step)); let same = 0; for (let k = 0; k < n; k++) if (say({ ...start, [p.id]: snap(p.min + k * p.step, p) }) === say({ ...start, [p.id]: snap(p.min + (k + 1) * p.step, p) })) same++; if (same > 0) console.log(`${l.id.slice(7)}:${i + 1} ${s.type} ${s.visual!.kind} control "${speakText(p.label)}" (${ps.length > 1 ? 'only plus and minus' : 'slider'}): ${same} of ${n} moves leave the sentence as it is: «${say(start)}»`); }
});
console.log(all, 'movable pictures');
