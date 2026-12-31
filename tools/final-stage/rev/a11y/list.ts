import { lessons } from './lib.ts';
import { writeFileSync } from 'node:fs';
const rows: string[] = [];
const count: Record<string, number> = {};
for (const l of lessons) l.steps.forEach((s, i) => {
  if (!s.visual) return;
  const k = s.visual.kind; count[k] = (count[k] ?? 0) + 1;
  rows.push(`${l.id.replace('lesson.', '')}:${i + 1} [${s.type}] ${k}${s.visual.interactive ? ' INTERACTIVE' : ''}\n   Q: ${s.prompt}\n   ALT: ${s.visual.altText}\n   ${JSON.stringify({ ...s.visual, altText: undefined, kind: undefined }).slice(0, 900)}`);
});
writeFileSync('tools/final-stage/rev/a11y/visuals.txt', rows.join('\n\n'));
console.log(count, lessons.length, lessons.reduce((n, l) => n + l.steps.length, 0));
const types: Record<string, number> = {};
for (const l of lessons) for (const s of l.steps) types[s.type] = (types[s.type] ?? 0) + 1;
console.log(types);
