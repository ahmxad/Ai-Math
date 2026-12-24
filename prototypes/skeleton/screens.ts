/**
 * The new structure as plain text: every place, and what can be tapped there. No looks.
 */
import { readFileSync, readdirSync } from 'node:fs';
import { join } from 'node:path';
import type { BookChapter, CourseMap, CurriculumManifest, Lesson, SearchWords, SymbolEntry, Unit } from '../../src/contracts/curriculum.ts';
import { pathTo, restsOn } from '../../src/services/course-map.ts';

const root = new URL('../../src/content/', import.meta.url).pathname;
const read = <T>(path: string) => JSON.parse(readFileSync(join(root, path), 'utf8')) as T;
const all = <T>(folder: string) =>
  readdirSync(join(root, folder), { recursive: true, encoding: 'utf8' })
    .filter(path => path.endsWith('.json'))
    .map(path => read<T>(join(folder, path)));

const manifest = read<CurriculumManifest>('manifest.json');
export const map = read<CourseMap>('course-map.json');
const words = read<SearchWords>('search-words.json');
const units = manifest.unitIds.map(id => all<Unit>('units').find(unit => unit.id === id)!);
const byId = new Map(all<Lesson>('lessons').map(lesson => [lesson.id, lesson]));
export const lessons = manifest.nodes.flatMap(({ content }) => (content.kind === 'lesson' ? [byId.get(content.lessonId)!] : []));
const symbols = all<SymbolEntry>('glossary').sort((a, b) => a.name.localeCompare(b.name));
const chapters = manifest.unitIds.map(id => all<BookChapter>('book').find(({ unitId }) => unitId === id)!);

export interface Tap {
  readonly label: string;
  readonly to: string;
}
export interface Screen {
  readonly title: string;
  readonly body: readonly (string | Tap)[];
}
/** How many lessons, in order, the pretended learner has finished, and the goal they chose. */
export interface Learner {
  readonly done: number;
  readonly goal?: string;
}

const slug = (id: string) => id.slice(id.indexOf('.') + 1);
const places: readonly Tap[] = [
  { label: 'Today', to: '/' },
  { label: 'Course', to: '/course' },
  { label: 'Practice', to: '/practice' },
  { label: 'Lab', to: '/lab' },
  { label: 'Library', to: '/library' },
];
/** On every screen except inside a lesson. "You" is the picture at the top, next to search. */
export const always: readonly Tap[] = [...places, { label: 'Search', to: '/search' }, { label: 'You', to: '/you' }];

const LAB = [
  ['arrows', 'Vectors: arrows', 'Pull two arrows and see their sum and their score.'],
  ['tables', 'Matrices: tables as machines', 'Change four numbers and watch the whole plane move.'],
  ['slopes', 'Slopes', 'Slide along a curve and feel how steep it is.'],
  ['downhill', 'Gradient descent: walking downhill', 'Choose a start and a learning rate, and let it roll.'],
  ['bells', 'Distributions: bells and draws', 'Draw a thousand numbers and watch the bell appear.'],
  ['softmax', 'Softmax: scores to chances', 'Push scores up and down, and turn the temperature.'],
  ['attention', 'Attention: who looks at whom', 'Choose a word and see where it looks.'],
  ['transformer', 'The mini transformer', 'Type a text of its small language and let it write.'],
] as const;

const minutes = (some: readonly Lesson[]) => some.reduce((sum, { metadata }) => sum + metadata.estimatedMinutes, 0);
const hours = (some: readonly Lesson[]) => {
  const total = minutes(some);
  return total < 60 ? `about ${total} minutes` : `about ${Math.round(total / 60)} hours`;
};
const partOf = (lesson: Lesson) => map.parts.find(({ lessonIds }) => lessonIds.includes(lesson.id))!;

export function show(address: string, { done, goal: goalSlug }: Learner): Screen {
  const url = new URL(address, 'http://app');
  const [, place = '', id = ''] = url.pathname.split('/');
  const goal = map.goals.find(({ id }) => slug(id) === goalSlug);
  const isDone = (lesson: Lesson) => lessons.indexOf(lesson) < done;
  const path = goal ? pathTo(map.needs, goal, lessons) : lessons;
  const next = path.find(lesson => !isDone(lesson)) ?? lessons.find(lesson => !isDone(lesson));
  const lessonTap = (lesson: Lesson, before = ''): Tap => ({
    label: `${before}${lesson.metadata.title}. ${lesson.metadata.summary}${isDone(lesson) ? ' (done)' : lesson === next ? ' (next)' : ''}`,
    to: `/lesson/${slug(lesson.id)}`,
  });
  const goalTap = (item: (typeof map.goals)[number]): Tap => {
    const left = pathTo(map.needs, item, lessons).filter(lesson => !isDone(lesson));
    return { label: `${item.title}: “${item.paper}”. ${left.length} lessons away, ${hours(left)}`, to: `/goal/${slug(item.id)}` };
  };

  switch (place) {
    case '':
      return {
        title: 'Today',
        body: [
          next ? lessonTap(next, done ? 'Continue: ' : 'Start: ') : 'You have finished every lesson.',
          ...(done ? [] : [{ label: 'I know some maths already: find my start', to: '/placement' }]),
          ...(done ? [5, 10, 20].map(time => ({ label: `I have ${time} minutes`, to: `/session/${time}` })) : []),
          goal ? goalTap(goal) : { label: 'How far is it to a real AI paper? Choose a goal', to: '/goals' },
          ...lessons.slice(Math.max(0, done - 2), done).map(({ objectives, metadata }) => `You can now: ${objectives[0].statement} (${metadata.title})`),
        ],
      };
    case 'session':
    {
      // One question takes about half a minute. A short session starts a lesson, and the next one ends it.
      const time = Number(id);
      const plan: string[] = [`${time / 5} ${time === 5 ? 'question' : 'questions'} to repeat`];
      let left = time - time / 10;
      for (const lesson of path.filter(lesson => !isDone(lesson))) {
        const need = lesson.metadata.estimatedMinutes;
        if (left < 2) break;
        plan.push(need <= left ? `The lesson “${lesson.metadata.title}”, about ${need} minutes` : `The first half of “${lesson.metadata.title}”. It waits for you there`);
        left -= need;
      }
      return { title: `A session of ${id} minutes`, body: [...plan, { label: 'Begin', to: next ? `/play/${slug(next.id)}` : '/practice' }] };
    }
    case 'course': {
      const unit = units.find(unit => slug(unit.id) === id);
      if (id === 'list') return { title: 'All lessons, as a list', body: map.parts.flatMap(part => [part.title, ...part.lessonIds.map(id => lessonTap(byId.get(id)!))]) };
      if (!unit) {
        return {
          title: 'Course',
          body: [
            { label: 'All lessons, as a list', to: '/course/list' },
            { label: 'Map of ideas: what rests on what', to: '/ideas' },
            ...(goal ? [goalTap(goal)] : [{ label: 'Goals: papers you can learn to read', to: '/goals' }]),
            ...units.map((unit, i) => {
              const own = lessons.filter(({ unitId }) => unitId === unit.id);
              return { label: `Level ${i}: ${unit.id === 'unit.papers' ? 'Research papers' : unit.metadata.title}. ${map.parts.filter(({ unitId }) => unitId === unit.id).map(({ about }) => about).join(' · ')}. ${own.filter(isDone).length} of ${own.length} lessons`, to: `/course/${slug(unit.id)}` };
            }),
          ],
        };
      }
      return {
        title: `Level ${units.indexOf(unit)}: ${unit.metadata.title}`,
        body: [
          unit.metadata.aiMotivation,
          ...map.parts.filter(({ unitId }) => unitId === unit.id).map(part => ({ label: `${part.title} (${part.about}). ${part.purpose} ${part.lessonIds.length} lessons`, to: `/unit/${slug(part.id)}` })),
        ],
      };
    }
    case 'unit': {
      const part = map.parts.find(part => slug(part.id) === id)!;
      return { title: `${part.title} (${part.about})`, body: [part.purpose, ...part.lessonIds.map(id => lessonTap(byId.get(id)!)), { label: 'Practise this unit', to: `/play-practice/${id}` }] };
    }
    case 'lesson': {
      const lesson = byId.get(`lesson.${id}`)!;
      const symbol = symbols.find(({ id }) => id === lesson.introducesSymbolId);
      const opens = lessons.filter(({ id }) => map.needs[id]?.includes(lesson.id));
      return {
        title: lesson.metadata.title,
        body: [
          { label: isDone(lesson) ? 'Practise again' : 'Start', to: `/play/${id}` },
          `You will be able to: ${lesson.objectives.map(({ statement }) => statement).join(' ')}`,
          `About ${lesson.metadata.estimatedMinutes} minutes, in the unit ${partOf(lesson).title}`,
          ...(symbol ? [{ label: `New symbol: ${symbol.name}, ${symbol.latex}`, to: `/symbol/${slug(symbol.id)}` }] : []),
          `Where AI uses it: ${lesson.aiApplications[0].title}`,
          ...(map.needs[lesson.id] ?? []).map(need => lessonTap(byId.get(need)!, 'Builds on: ')),
          ...opens.map(lesson => lessonTap(lesson, 'Opens up: ')),
          { label: 'I am stuck: what do I need for this?', to: `/ideas/${id}` },
        ],
      };
    }
    case 'play': {
      const lesson = byId.get(`lesson.${id}`)!;
      const seen = symbols.filter(({ id }) => [lesson.introducesSymbolId, ...lesson.usesSymbolIds].includes(id));
      return { title: `Inside the lesson: ${lesson.metadata.title}`, body: [{ label: 'I am stuck: what do I need for this?', to: `/ideas/${id}` }, ...seen.map(symbol => ({ label: `Symbol: ${symbol.latex} ${symbol.name}`, to: `/symbol/${slug(symbol.id)}` })), { label: 'Close', to: `/lesson/${id}` }] };
    }
    case 'goals':
      return { title: 'Goals: papers you can learn to read', body: map.goals.map(goalTap) };
    case 'goal': {
      const item = map.goals.find(goal => slug(goal.id) === id)!;
      const way = pathTo(map.needs, item, lessons);
      const left = way.filter(lesson => !isDone(lesson));
      return {
        title: item.title,
        body: [
          `${item.paper}, ${item.authors}. ${item.summary}`,
          `${left.length} lessons away, ${hours(left)}. You can skip ${lessons.filter(lesson => !isDone(lesson)).length - left.length} of the lessons that you have not done.`,
          left[0] ? lessonTap(left[0], 'The next step: ') : 'You are there.',
          { label: 'Make this my goal', to: '/' },
          { label: 'Show the whole path', to: `/path/${id}` },
        ],
      };
    }
    case 'path': {
      const item = map.goals.find(goal => slug(goal.id) === id)!;
      return { title: `The path to: ${item.title}`, body: pathTo(map.needs, item, lessons).map(lesson => lessonTap(lesson)) };
    }
    case 'practice':
      return {
        title: 'Practice',
        body: [
          { label: 'Keep it fresh: questions that are due today', to: '/play-practice/due' },
          { label: 'My mistakes: what I got wrong, why, and a fresh try', to: '/play-practice/mistakes' },
          { label: 'My weak topics: longer practice where I am often wrong', to: '/play-practice/weak' },
          { label: 'Mixed practice', to: '/play-practice/mixed' },
          { label: 'One topic of my choice', to: '/topics' },
          { label: 'Find my start: a short test', to: '/placement' },
        ],
      };
    case 'topics':
      return { title: 'Practise one topic', body: map.parts.map(part => ({ label: `${part.about} (${part.title})`, to: `/play-practice/${slug(part.id)}` })) };
    case 'lab':
      return { title: id ? `Lab: ${LAB.find(([key]) => key === id)![1]}` : 'Lab: play, no questions and no score', body: id ? ['(the instrument)'] : LAB.map(([key, name, what]) => ({ label: `${name}. ${what}`, to: `/lab/${key}` })) };
    case 'library':
      return {
        title: 'Library',
        body: [
          { label: `Symbols: all ${symbols.length}, with their meaning`, to: '/symbols' },
          { label: 'Book: every lesson in short', to: '/book' },
          { label: 'Formula sheet', to: '/formulas' },
          { label: 'The research papers of the course', to: '/goals' },
          { label: 'My bookmarks and notes', to: '/notes' },
        ],
      };
    case 'symbols':
      return { title: 'Symbols', body: symbols.map(symbol => ({ label: `${symbol.latex}  ${symbol.name}`, to: `/symbol/${slug(symbol.id)}` })) };
    case 'symbol': {
      const symbol = symbols.find(symbol => slug(symbol.id) === id)!;
      const teacher = lessons.find(({ introducesSymbolId, namesSymbolIds }) => introducesSymbolId === symbol.id || namesSymbolIds?.includes(symbol.id));
      return { title: `${symbol.latex}  ${symbol.name}`, body: [`Say it: ${symbol.spokenAs}`, symbol.plainMeaning, `Where AI uses it: ${symbol.aiUsage}`, ...(teacher ? [lessonTap(teacher, 'Taught in: ')] : [])] };
    }
    case 'book': {
      const chapter = chapters.find(({ unitId }) => slug(unitId) === id);
      return chapter
        ? { title: `Book: ${chapter.title}`, body: chapter.sections.map(section => ({ label: section.title, to: `/section/${slug(section.id)}` })) }
        : { title: 'Book', body: chapters.map(chapter => ({ label: chapter.title, to: `/book/${slug(chapter.unitId)}` })) };
    }
    case 'section': {
      const section = chapters.flatMap(({ sections }) => sections).find(section => slug(section.id) === id)!;
      return { title: section.title, body: section.blocks.flatMap(block => (block.kind === 'text' ? [block.text] : block.kind === 'formula' ? [block.latex] : [])) };
    }
    case 'ideas': {
      const lesson = byId.get(`lesson.${id}`);
      if (!lesson) return { title: 'Map of ideas', body: map.parts.map(part => ({ label: part.title, to: `/ideas/${slug(part.lessonIds[0])}` })) };
      return { title: `What you need for: ${lesson.metadata.title}`,
        body: [
          ...(map.needs[lesson.id] ?? []).map(need => ({ label: `${isDone(byId.get(need)!) ? 'Repeat' : 'Learn first'}: ${byId.get(need)!.metadata.title}`, to: `/lesson/${slug(need)}` })),
          `It rests on ${restsOn(map.needs, lesson.id).size} earlier lessons in all.`,
          { label: 'Open the lesson', to: `/lesson/${id}` },
        ] };
    }
    case 'you':
      return {
        title: 'You',
        body: [
          `${done} of ${lessons.length} lessons`,
          { label: 'What I can do, in plain words', to: '/can-do' },
          { label: 'Badges and days', to: '/badges' },
          { label: 'My goal', to: goal ? `/goal/${goalSlug}` : '/goals' },
          { label: 'Downloads: what works offline, and space used', to: '/downloads' },
          { label: 'Backup: save or restore my progress', to: '/backup' },
          { label: 'Settings: colours, sound, text size', to: '/settings' },
          { label: 'Put the app on my phone', to: '/install' },
        ],
      };
    case 'search': {
      const wanted = url.searchParams.get('q');
      return { title: 'Search', body: wanted ? find(wanted, lessonTap) : ['Type a word, such as “search?q=chain rule”. Symbols can also be described: “upside-down triangle”.'] };
    }
    default:
      return { title: `${place} ${id}`.trim(), body: ['(this page has no text in the skeleton)'] };
  }
}

const plain = (text: string) => text.toLowerCase().replaceAll('%', ' percent ').normalize('NFKD').replace(/[^\p{L}\p{N}\\ ]+/gu, ' ').trim();

/** At most one wrong, missing or extra letter, or two in a word of nine letters and more. */
function isNear(word: string, known: string): boolean {
  const allowed = word.length >= 9 ? 2 : word.length >= 5 ? 1 : 0;
  if (allowed === 0 || Math.abs(word.length - known.length) > allowed) return false;
  let row = Array.from({ length: known.length + 1 }, (_, i) => i);
  for (const [i, letter] of [...word].entries()) {
    const next = [i + 1];
    for (let j = 0; j < known.length; j++) next.push(Math.min(row[j + 1]! + 1, next[j]! + 1, row[j]! + (letter === known[j] ? 0 : 1)));
    row = next;
  }
  return row.at(-1)! <= allowed;
}

/** Every word must be found, a hit in the name counts most. One or two wrong letters in a long word are forgiven. */
function find(wanted: string, lessonTap: (lesson: Lesson, before?: string) => Tap): Tap[] {
  const asked = plain(wanted).split(/\s+/).filter(word => !['a', 'the', 'of', 'is', 'what', 'to', 'in', 'does', 'mean', 'symbol', 'with', 'an', 'and', 'how', 'do', 'i', 'work', 'works'].includes(word));
  if (asked.length === 0) return [];
  const score = (name: string, more: string) => {
    const [first, second] = [` ${plain(name)}`, ` ${plain(more)}`];
    const each = asked.map(word => (first.includes(` ${word}`) ? 3 : second.includes(` ${word}`) ? 2 : (first + second).includes(word) ? 1 : (first + second).split(' ').some(known => isNear(word, known)) ? 1 : 0));
    return each.includes(0) || each.length === 0 ? 0 : each.reduce<number>((a, b) => a + b, 0) / each.length;
  };
  const SETTINGS: readonly (readonly [string, string, string])[] = [
    ['Colours, light and dark', 'theme night mode settings', '/settings'],
    ['Sound', 'mute settings', '/settings'],
    ['Backup and restore', 'export import save file progress', '/backup'],
    ['Downloads', 'offline space storage', '/downloads'],
    ['Placement test', 'find my start skip level', '/placement'],
  ];
  const found: (readonly [number, Tap])[] = [
    ...symbols.map(s => [score(s.name, `${s.spokenAs} ${words.symbols[s.id]} ${s.latex}`) + 0.3, { label: `Symbol: ${s.latex}  ${s.name}`, to: `/symbol/${slug(s.id)}` }] as const),
    ...lessons.map(l => [score(`${l.metadata.title} ${words.lessons[l.id] ?? ''}`, `${l.metadata.summary} ${symbols.find(({ id }) => id === l.introducesSymbolId)?.name ?? ''}`) + 0.35, lessonTap(l, 'Lesson: ')] as const),
    ...map.parts.map(p => [score(`${p.title} ${p.about}`, p.purpose) + 0.1, { label: `Unit: ${p.title} (${p.about})`, to: `/unit/${slug(p.id)}` }] as const),
    ...map.goals.map(g => [score(g.paper, `${g.title} ${g.authors} paper`) + 0.4, { label: `Goal: ${g.paper}. ${g.title}`, to: `/goal/${slug(g.id)}` }] as const),
    ...LAB.map(([key, name, what]) => [score(name, what), { label: `Lab: ${name}`, to: `/lab/${key}` }] as const),
    ...chapters.flatMap(c => c.sections.map(s => [score(s.title, ''), { label: `Book: ${s.title}`, to: `/section/${slug(s.id)}` }] as const)),
    ...SETTINGS.map(([name, more, to]) => [score(name, more), { label: name, to }] as const),
  ];
  return found.filter(([points]) => points >= 1).sort((a, b) => b[0] - a[0]).slice(0, 8).map(([, tap]) => tap);
}
