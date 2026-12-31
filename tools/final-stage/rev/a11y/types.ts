import { lessons } from './lib.ts';
for (const l of lessons) { const t = new Set(l.steps.map(s => s.type)); if (t.size >= 5) console.log(l.id, l.steps.map(s => s.type).join(',')); }
for (const t of ['tap-build', 'slider-lab']) console.log(t, lessons.flatMap(l => l.steps.flatMap((s, i) => (s.type === t ? [`${l.id.slice(7)}:${i + 1}`] : []))).join(' '));
