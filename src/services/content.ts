import type { CurriculumManifest, Lesson, SymbolEntry, Unit } from '../contracts/curriculum.ts';

export interface CurriculumUnit {
  readonly unit: Unit;
  readonly lessons: readonly Lesson[];
}

export interface Curriculum {
  /** Units that have lessons, in teaching order. */
  readonly units: readonly CurriculumUnit[];
  /** All lessons, in map order. */
  readonly lessons: readonly Lesson[];
  readonly symbols: readonly SymbolEntry[];
}

/** Builds the curriculum from its files, keyed by path. `npm run validate:content` checked their shape. */
export function buildCurriculum(files: Readonly<Record<string, unknown>>): Curriculum {
  const entries = Object.entries(files);
  const folder = (name: string) => entries.filter(([path]) => path.includes(`/${name}/`)).map(([, file]) => file);

  const manifest = entries.find(([path]) => path.endsWith('/manifest.json'))?.[1] as CurriculumManifest | undefined;
  const lessonsById = new Map((folder('lessons') as Lesson[]).map(lesson => [lesson.id, lesson]));
  const unitsById = new Map((folder('units') as Unit[]).map(unit => [unit.id, unit]));

  const lessons = (manifest?.nodes ?? []).flatMap(({ content }) =>
    content.kind === 'lesson' ? (lessonsById.get(content.lessonId) ?? []) : [],
  );
  const units = (manifest?.unitIds ?? []).flatMap(id => {
    const unit = unitsById.get(id);
    const own = lessons.filter(({ unitId }) => unitId === id);
    return unit && own.length > 0 ? [{ unit, lessons: own }] : [];
  });
  return { units, lessons, symbols: folder('glossary') as SymbolEntry[] };
}

// shortcut: every lesson is in the first download, load them per unit once the curriculum grows.
export const curriculum = buildCurriculum(
  import.meta.glob('../content/**/*.json', { eager: true, import: 'default' }),
);
