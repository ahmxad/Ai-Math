import { lessons } from './lib.ts';
import { evaluate, formatNumber } from '../../../../src/services/math.ts';
const WORDS = ['zero', 'one', 'two', 'three', 'four', 'five', 'six', 'seven', 'eight', 'nine', 'ten', 'eleven', 'twelve', 'thirteen', 'fourteen', 'fifteen', 'sixteen', 'seventeen', 'eighteen', 'nineteen', 'twenty'];
const norm = (t: string) => { let s = ` ${t.toLowerCase().replace(/(?<=\d)\.(?=\s|$)/g, ' ').replace(/[,;:()“”"]/g, ' ')} `; WORDS.forEach((w, i) => { s = s.replaceAll(new RegExp(`\\b${w}\\b`, 'g'), String(i)); }); return s.replace(/(minus|negative|−|-)\s*(?=\d)/g, '-').replace(/\bpoint\b/g, ' point'); };
const has = (alt: string, v: number) => { const n = formatNumber(v, 6); return new RegExp(`(?<![\\d.-])${n.replace('−', '-').replace('.', '\\.')}(?![\\d]|\\.\\d)`).test(alt) || (v === 0 && /\b(zero|start|origin|nothing|none|empty)\b/.test(alt)); };
const kinds: Record<string, (v: any) => number[]> = {
  'number-line': v => v.marks.map((m: any) => m.value), 'matrix-grid': v => v.matrices.flatMap((m: any) => m.rows.flat()), 'vector-plane': v => v.vectors.flatMap((a: any) => [a.x, a.y].map(n => (typeof n === 'number' ? n : evaluate(n)))),
  'coordinate-plane': v => v.points.flatMap((p: any) => [p.x, p.y]), 'neural-network': v => (v.weights ?? []).flat(3).filter((n: unknown) => typeof n === 'number'), 'probability-chart': v => v.outcomes.map((o: any) => o.probability).filter((p: any) => p !== null), fraction: v => v.bars.flatMap((b: any) => [b.numerator, b.denominator]), 'arithmetic-groups': v => v.groups,
};
const only = process.argv[2]; const tally: Record<string, [number, number]> = {};
for (const l of lessons) l.steps.forEach((s, i) => { const v = s.visual as any; if (!v || !kinds[v.kind] || (only && v.kind !== only)) return; const alt = norm(v.altText); const need = [...new Set(kinds[v.kind]!(v))]; const miss = need.filter(n => !has(alt, n)); const t = (tally[v.kind] ??= [0, 0]); t[0]++; if (miss.length) { t[1]++; console.log(`${l.id.slice(7)}:${i + 1} ${v.kind}${v.interactive ? '*' : ''} [${s.type}] missing ${miss.join(', ')}\n    ALT ${v.altText}`); } });
console.log(tally);
