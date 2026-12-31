/** Every formula of the lessons, the summaries and the glossary, as it is heard outside of pictures. */
import { readFileSync, globSync, writeFileSync } from 'node:fs';
import { speak } from '../../../../src/services/speech.ts';
import { parseText } from '../../../../src/services/text.ts';
const all = new Map<string, string>();
const walk = (x: unknown, key: string, where: string): void => {
  if (typeof x === 'string') { if (key === 'latex' || key === 'example') { if (key === 'latex') all.set(x, all.get(x) ?? where); } if (key !== 'altText' && key !== 'latex') for (const p of parseText(x)) if ('latex' in p) all.set(p.latex, all.get(p.latex) ?? where); }
  else if (Array.isArray(x)) x.forEach(y => walk(y, key, where)); else if (x && typeof x === 'object') for (const [k, y] of Object.entries(x)) if (!(k === 'lines' && (x as any).kind === 'equation')) walk(y, k, where);
};
for (const f of globSync('src/content/{lessons/**,book,glossary}/*.json')) { const j = JSON.parse(readFileSync(f, 'utf8')); if (j.steps) j.steps.forEach((s: any, i: number) => walk(s, '', `${j.id.slice(7)}:${i + 1}`)); else walk(j, '', f.replace('src/content/', '')); }
const rows = [...all].map(([l, w]) => ({ l, w, s: speak(l) }));
writeFileSync('tools/final-stage/rev/a11y2/speak.txt', rows.map(r => `${r.w}\t${r.l}\n\t\t${r.s}`).join('\n'));
/** A fraction whose top or bottom is a sum. */
const split = (l: string) => { const out: [string, string][] = []; for (let i = l.indexOf('\\frac'); i >= 0; i = l.indexOf('\\frac', i + 1)) { let p = i + 5; const arg = () => { if (l[p] !== '{') return l[p++]!; let d = 0; const a = p; do { if (l[p] === '{') d++; if (l[p] === '}') d--; p++; } while (d > 0); return l.slice(a + 1, p - 1); }; out.push([arg(), arg()]); } return out; };
const isSum = (t: string) => { let d = 0; for (let i = 0; i < t.length; i++) { if ('{(['.includes(t[i]!)) d++; if ('})]'.includes(t[i]!)) d--; if (d === 0 && i > 0 && '+-'.includes(t[i]!) && !/[{(^_=]\s*$/.test(t.slice(0, i))) return true; } return false; };
const bad = rows.filter(r => split(r.l).some(([a, b]) => isSum(a) || isSum(b)));
console.log(rows.length, 'different formulas;', rows.filter(r => r.l.includes('\\frac')).length, 'with a fraction;', bad.length, 'with a sum above or below the bar');
const r2 = bad.filter((_, i) => i % Math.ceil(bad.length / 40) === 0); console.log(r2.map(r => `${r.w}  ${r.l}\n      ${r.s}`).join('\n'));
