/** Every formula before and after the repair: what changed, and is every changed reading right? */
import { readFileSync, writeFileSync } from 'node:fs';
import { speak } from '../../../../src/services/speech.ts';
import { speak as old } from './speech-old.ts';
const t = readFileSync('tools/final-stage/rev/a11y2/speak.txt', 'utf8').split('\n');
const rows = []; for (let i = 0; i < t.length; i += 2) { const [w, ...l] = t[i]!.split('\t'); rows.push({ w: w!, l: l.join('\t') }); }
const changed = rows.filter(r => speak(r.l) !== old(r.l));
writeFileSync('tools/final-stage/rev/a11y2/changed.txt', changed.map(r => `${r.w}  ${r.l}\n   - ${old(r.l)}\n   + ${speak(r.l)}`).join('\n'));
console.log(rows.length, 'formulas', changed.length, 'changed');
