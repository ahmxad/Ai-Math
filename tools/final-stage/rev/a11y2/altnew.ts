import { lessons } from '../../../../tests/e2e/play.ts';
import { speak as now } from '../../../../src/services/speech.ts'; import { speak as neu } from './speech-new.ts';
const n = (s: string) => s.toLowerCase().replace(/[,.:;“”"]/g, ' ').replace(/\s+/g, ' ').trim(); const out: string[] = [];
const visit = (x: any, w: string) => { if (Array.isArray(x)) return x.forEach(y => visit(y, w)); if (!x || typeof x !== 'object') return; if (x.kind === 'equation' && x.lines) for (const l of x.lines) if (now(l.latex) !== neu(l.latex) && n(x.altText).includes(n(now(l.latex)))) out.push(`${w}: ${x.altText}`); for (const y of Object.values(x)) visit(y, w); };
for (const l of lessons) l.steps.forEach((s, i) => visit(s, `${l.id.slice(7)}:${i + 1}`)); console.log([...new Set(out)].join('\n'), '\n', new Set(out).size);
