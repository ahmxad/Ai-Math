/** All pictures whose sentence now tells two heights: are both numbers finite, inside the picture, and is the sentence true? */
import { lessons } from '../../../../tests/e2e/play.ts';
import { describe, visualParameters } from '../../../../src/services/visuals.ts';
import { evaluate } from '../../../../src/services/math.ts';
import { speakText } from '../../../../src/services/speech.ts';
let n = 0;
for (const l of lessons) l.steps.forEach((s, i) => { const v = s.visual; if (v?.kind !== 'function-graph') return;
  const ps = s.type === 'slider-lab' ? s.parameters.map(p => ({ id: p.id, min: evaluate(p.min), max: evaluate(p.max), initial: evaluate(p.initial) })) : v.interactive ? visualParameters(v) : []; if (!ps.length) return;
  for (const pick of ['initial', 'min', 'max'] as const) { const say = speakText(describe(v, Object.fromEntries(ps.map(p => [p.id, p[pick]])))); if (!say.includes(', and at')) { if (pick === 'initial') console.log(`${l.id.slice(7)}:${i + 1} one: ${say || '(silent)'}`); continue; } n++; console.log(`${l.id.slice(7)}:${i + 1} ${pick} x ${JSON.stringify((v as any).xAxis ?? (v as any).x)} ${ps.map(p => p.id)}: ${say}`); } });
console.log(n);
