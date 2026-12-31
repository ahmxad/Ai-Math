/** What stands behind a group: does it sound as if it belonged to the group? Pulls the next factor into the group and compares. */
import { readFileSync } from 'node:fs';
import { speak } from '../../../../src/services/speech.ts';
const t = readFileSync('tools/final-stage/rev/a11y2/speak.txt', 'utf8').split('\n');
const norm = (s: string) => speak(s).replace(/,/g, ' ').replace(/\s+/g, ' ').trim();
const toks = (l: string) => l.match(/\\(?:text|operatorname)\s*\{[^{}]*\}|\\[a-zA-Z]+|\\.|\d+(?:\.\d+)?|\S/g) ?? [];
const close = (k: string[], a: number) => { let d = 0; for (let i = a; i < k.length; i++) { if (k[i] === '{') d++; else if (k[i] === '}') if (--d === 0) return i; } return -1; };
const seen = new Set<string>();
for (let i = 0; i < t.length; i += 2) {
  const [w, ...r] = t[i]!.split('\t'); const l = r.join('\t'); const k = toks(l).filter(x => x !== '\\left' && x !== '\\right' && x !== '\\,' && x !== '\\;');
  for (let a = 0; a < k.length; a++) {
    if (k[a] !== '\\frac' && k[a] !== '^' && k[a] !== '\\sqrt') continue;
    let s = a + 1; if (k[a] === '\\frac') s = k[s] === '{' ? close(k, s) + 1 : s + 1;
    const e = k[s] === '{' ? close(k, s) : s; // last token of the group
    const n = k[e + 1]; if (!n || !/^[a-zA-Z\d(]|^\\(sqrt|frac|log|theta|sigma|mu|beta|alpha|eta|sum|operatorname)/.test(n)) continue;
    const inner = k[s] === '{' ? k.slice(s + 1, e) : [k[s]!];
    if (k[a] === '^' && ['\\top', 'T', '*'].includes(inner[0]!)) continue;
    const m = [...k.slice(0, s), '{', ...inner, n, '}', ...k.slice(e + 2)].join(' ');
    if (norm(m) === norm(l) && !seen.has(l)) { seen.add(l); console.log(`${w}  ${l}\n    sounds like ${m}\n    ${speak(l)}`); }
  }
}
console.log(seen.size);
