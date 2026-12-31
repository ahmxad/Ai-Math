import { lessons } from './lib.ts';
import { formatNumber, evaluate } from '../../../../src/services/math.ts';
const kinds = process.argv[2]!.split(','); const every = Number(process.argv[3] ?? 1); let n = 0;
for (const l of lessons) l.steps.forEach((s, i) => { const v = s.visual as any; if (!v || !kinds.includes(v.kind) || s.type === 'story' || n++ % every) return;
  const a = s.type === 'mcq' ? s.choices.find(c => c.correct)!.label : s.type === 'fill-number' ? formatNumber(evaluate(s.answer)) : s.type;
  const { altText, kind, interactive, ...rest } = v; const spec = kind === 'equation' ? JSON.stringify(rest.lines.map((x: any) => x.latex)) : JSON.stringify(rest).replace(/"op":|"args":|"den":1,?|"kind":/g, '').slice(0, 330);
  console.log(`${l.id.slice(7)}:${i + 1} ${kind}${interactive ? '*' : ''} Q ${s.prompt}\n  A ${a}\n  ALT ${altText}\n  ${spec}`); });
