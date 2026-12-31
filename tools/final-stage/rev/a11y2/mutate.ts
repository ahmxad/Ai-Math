/** Where does a group end? Moves the last part of every group outside of it. If the reading stays the same, nobody hears the difference. */
import { readFileSync, writeFileSync } from 'node:fs';
import { speak } from '../../../../src/services/speech.ts';
const t = readFileSync('tools/final-stage/rev/a11y2/speak.txt', 'utf8').split('\n');
const rows: { w: string; l: string }[] = []; for (let i = 0; i < t.length; i += 2) { const [w, ...l] = t[i]!.split('\t'); rows.push({ w: w!, l: l.join('\t') }); }
const norm = (s: string) => speak(s).replace(/,/g, ' ').replace(/\s+/g, ' ').trim();
const OPEN: Record<string, string> = { '{': '}', '(': ')', '\\lvert': '\\rvert', '[': ']' };
const toks = (l: string) => l.match(/\\(?:text|operatorname)\s*\{[^{}]*\}|\\[a-zA-Z]+|\\.|\d+(?:\.\d+)?|\S/g) ?? [];
/** Index of the closing token. */
const close = (k: string[], a: number) => { let d = 0; for (let i = a; i < k.length; i++) { if (k[i]! in OPEN || k[i] === '\\{') d++; else if (Object.values(OPEN).includes(k[i]!) || k[i] === '\\}') if (--d === 0) return i; } return -1; };
const found: { w: string; l: string; kind: string; m: string; s: string }[] = [];
for (const { w, l } of rows) {
  const k = toks(l).filter(x => x !== '\\left' && x !== '\\right');
  for (let a = 0; a < k.length; a++) {
    if (!(k[a]! in OPEN)) continue;
    const b = close(k, a); if (b < 0) continue;
    const before = k[a - 1] ?? '';
    const isFrac = k.slice(0, a).at(-1) === '\\frac' || (before === '}' && (() => { let d = 0; for (let i = a - 1; i >= 0; i--) { if (k[i] === '}') d++; if (k[i] === '{' && --d === 0) return k[i - 1] === '\\frac'; } return false; })());
    const kind = before === '\\frac' ? 'top' : isFrac ? 'bottom' : before === '\\sqrt' ? 'root' : before === '^' ? 'power' : before === '_' ? 'index' : k[a] === '\\lvert' ? 'abs' : k[a] === '(' ? (/^[a-zA-Z']$|^\\/.test(before) && !/^\\(cdot|times|;|,|quad|approx|frac)/.test(before) ? 'input' : 'bracket') : '';
    if (!kind) continue;
    // Split at every place at the outer level of the group.
    for (let c = a + 1; c < b; c++) {
      if (k[c]! in OPEN) { c = close(k, c); continue; }
      const isOp = ['+', '-', '\\cdot', '/', '\\mid', '='].includes(k[c]!);
      const juxt = !isOp && c > a + 1 && /^[a-zA-Z\d]|^\\(sqrt|frac|log|theta|sigma|mu|beta|alpha|eta)/.test(k[c]!) && !['+', '-', '\\cdot', '/', '^', '_', ',', '\\mid', '='].includes(k[c - 1]!);
      if (!isOp && !juxt) continue;
      if (c === a + 1) continue;
      const cut = (m: string[]) => m.join(' ');
      const out = kind === 'top' ? cut([...k.slice(0, a - 1), ...k.slice(a + 1, isOp ? c + 1 : c), '\\frac', '{', ...k.slice(isOp ? c + 1 : c, b), ...k.slice(b)]) : cut([...k.slice(0, c), k[b]!, ...k.slice(c, b), ...k.slice(b + 1)]);
      if (kind === 'power' && c === a + 2 && false) continue;
      if (norm(out) === norm(l)) found.push({ w, l, kind: kind + (juxt ? '-juxt' : ''), m: out, s: speak(l) });
    }
  }
}
const by = new Map<string, typeof found>(); for (const f of found) by.set(f.kind, [...(by.get(f.kind) ?? []), f]);
for (const [k, v] of by) console.log(k, 'formulas:', new Set(v.map(x => x.l)).size, 'steps:', new Set(v.map(x => x.w)).size);
writeFileSync('tools/final-stage/rev/a11y2/mutate.txt', [...by].map(([k, v]) => `## ${k}\n` + v.map(x => `${x.w}  ${x.l}\n    sounds like ${x.m}\n    ${x.s}`).join('\n')).join('\n'));
