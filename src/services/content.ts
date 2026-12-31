import type { Badge, BookChapter, CourseMap, CurriculumManifest, Lesson, LessonId, PlacementTest, SearchWords, SymbolEntry, Unit } from '../contracts/curriculum.ts';
import { PATIENCE } from './course-files.ts';

/** Nobody has answered: the connection is broken or much too slow. */
export class NoAnswer extends Error {}

/** What the app knows about every lesson without loading it. */
export type LessonInfo = Pick<Lesson, 'id' | 'unitId' | 'nodeId' | 'metadata' | 'introducesSymbolId'>;

export interface CurriculumUnit {
  readonly unit: Unit;
  readonly lessons: readonly LessonInfo[];
}

export interface Curriculum {
  /** Units that have lessons, in teaching order. */
  readonly units: readonly CurriculumUnit[];
  /** All lessons, in map order. */
  readonly lessons: readonly LessonInfo[];
  readonly symbols: readonly SymbolEntry[];
  /** The book, in the order of the units. */
  readonly chapters: readonly BookChapter[];
  readonly badges: readonly Badge[];
  readonly placement: PlacementTest | undefined;
  /** The units inside the levels, what each lesson rests on, and the goals. */
  readonly map: CourseMap;
  readonly words: SearchWords;
  /** Where the file of a lesson is. */
  readonly lessonFile: (id: LessonId) => string;
  /** Rejects when the lesson cannot be read, for example on a first visit that lost the network. */
  readonly loadLesson: (id: LessonId) => Lesson | Promise<Lesson>;
}

/** Builds the curriculum from its files, keyed by path. `npm run validate:content` checked their shape. */
export function buildCurriculum(
  files: Readonly<Record<string, unknown>>,
  loadLesson: Curriculum['loadLesson'],
  lessonFile: Curriculum['lessonFile'],
): Curriculum {
  const entries = Object.entries(files);
  const folder = (name: string) => entries.filter(([path]) => path.includes(`/${name}/`)).map(([, file]) => file);

  const named = (name: string) => entries.find(([path]) => path.endsWith(`/${name}`))?.[1];
  const manifest = named('manifest.json') as CurriculumManifest | undefined;
  const lessonsById = new Map((folder('lessons') as LessonInfo[]).map(lesson => [lesson.id, lesson]));
  const unitsById = new Map((folder('units') as Unit[]).map(unit => [unit.id, unit]));

  const lessons = (manifest?.nodes ?? []).flatMap(({ content }) =>
    content.kind === 'lesson' ? (lessonsById.get(content.lessonId) ?? []) : [],
  );
  const units = (manifest?.unitIds ?? []).flatMap(id => {
    const unit = unitsById.get(id);
    const own = lessons.filter(({ unitId }) => unitId === id);
    return unit && own.length > 0 ? [{ unit, lessons: own }] : [];
  });
  const chapters = (manifest?.unitIds ?? []).flatMap(id => (folder('book') as BookChapter[]).filter(({ unitId }) => unitId === id));
  return {
    units,
    lessons,
    chapters,
    symbols: folder('glossary') as SymbolEntry[],
    badges: folder('badges') as Badge[],
    // The validator makes sure that both files are there.
    map: named('course-map.json') as CourseMap,
    words: named('search-words.json') as SearchWords,
    placement: named('placement-test.json') as PlacementTest | undefined,
    loadLesson,
    lessonFile,
  };
}

// Only these fields of a lesson are part of the app. The rest is a file of its own, read when it is opened.
const ids = import.meta.glob<LessonId>('../content/lessons/**/*.json', { eager: true, import: 'id' });
const unitIds = import.meta.glob<Lesson['unitId']>('../content/lessons/**/*.json', { eager: true, import: 'unitId' });
const nodeIds = import.meta.glob<Lesson['nodeId']>('../content/lessons/**/*.json', { eager: true, import: 'nodeId' });
const metadata = import.meta.glob<Lesson['metadata']>('../content/lessons/**/*.json', { eager: true, import: 'metadata' });
const newSymbols = import.meta.glob<Lesson['introducesSymbolId']>('../content/lessons/**/*.json', { eager: true, import: 'introducesSymbolId' });
const urls = import.meta.glob<string>('../content/lessons/**/*.json', { eager: true, query: '?url', import: 'default' });

const infos = Object.keys(ids).map((path): [string, LessonInfo] => [
  path,
  { id: ids[path]!, unitId: unitIds[path]!, nodeId: nodeIds[path]!, metadata: metadata[path]!, introducesSymbolId: newSymbols[path] ?? null },
]);

const fileOf = (id: LessonId) => urls[infos.find(([, info]) => info.id === id)?.[0] ?? ''] ?? '';

export const curriculum = buildCurriculum(
  {
    ...import.meta.glob(['../content/{units,glossary,book,badges}/**/*.json', '../content/{manifest,placement-test,course-map,search-words}.json'], {
      eager: true,
      import: 'default',
    }),
    ...Object.fromEntries(infos),
  },
  async id => {
    // Always tries: what the browser says about the connection is often wrong. The service worker answers with 504 when it got no answer itself.
    const answer = await fetch(fileOf(id), { signal: AbortSignal.timeout(PATIENCE) }).catch(() => null);
    if (!answer || answer.status === 504) throw new NoAnswer(`${id} did not arrive`);
    if (!answer.ok) throw new Error(`${id} could not be loaded: ${answer.status}`);
    return answer.json();
  },
  fileOf,
);
