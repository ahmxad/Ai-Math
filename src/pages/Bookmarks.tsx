import { createMemo, createSignal, For, Show, useContext } from 'solid-js';
import { LessonRow } from '../components/LessonRow.tsx';
import { LibraryTabs } from '../components/LibraryTabs.tsx';
import { SymbolSheet, SymbolTile } from '../components/SymbolDecoder.tsx';
import { Title } from '../components/Title.tsx';
import type { SymbolEntry } from '../contracts/curriculum.ts';
import { nextLesson } from '../services/journey.ts';
import { links } from '../services/links.ts';
import { CurriculumContext } from '../state/curriculum.ts';
import { ProgressContext } from '../state/progress.ts';

/** What the learner has marked, the newest first. Skips what a later version no longer has. */
export function Bookmarks() {
  const curriculum = useContext(CurriculumContext);
  const { lessons, symbols, map } = curriculum;
  const { progress } = useContext(ProgressContext);
  const newest = () => progress().bookmarks.toReversed();
  const ownLessons = createMemo(() => newest().flatMap(id => lessons.find(lesson => lesson.id === id) ?? []));
  const ownSymbols = createMemo(() => newest().flatMap(id => symbols.find(symbol => symbol.id === id) ?? []));
  const isEmpty = () => ownLessons().length + ownSymbols().length === 0;
  const [open, setOpen] = createSignal<SymbolEntry | null>(null);
  let heading!: HTMLHeadingElement;
  const close = () => {
    // The browser gives the focus back to the tile. Without its bookmark, the tile is gone.
    if (!ownSymbols().some(({ id }) => id === open()?.id)) heading.focus();
    setOpen(null);
  };
  const to = (lesson: (typeof lessons)[number]) => {
    const part = map.parts.find(({ lessonIds }) => lessonIds.includes(lesson.id));
    return part ? links.about(part, lesson) : links.lesson(lesson);
  };
  return (
    <>
      <Title page="Bookmarks" />
      <LibraryTabs />
      <div class={{ calm: isEmpty() }}>
        <h1 ref={heading} tabindex="-1" class="mt-1 text-title">
          Bookmarks
        </h1>
        <Show when={isEmpty()}>
          <p class="mt-2">There are no bookmarks yet. To add one, open the page of a lesson or a symbol and tap its bookmark button.</p>
          <Show when={nextLesson(progress(), curriculum)}>
            {next => (
              <a href={links.lesson(next())} class="button mt-8">
                Continue course
              </a>
            )}
          </Show>
        </Show>
      </div>
      <Show when={ownLessons().length > 0}>
        <h2 class="mt-5 text-xl">Lessons</h2>
        <ul class="divide-y divide-line md:grid md:grid-cols-2 md:gap-x-10 md:divide-y-0">
          <For each={ownLessons()}>{lesson => <LessonRow lesson={lesson} href={to(lesson)} isNext={false} />}</For>
        </ul>
      </Show>
      <Show when={ownSymbols().length > 0}>
        <h2 class="mt-6 text-xl">Symbols</h2>
        <ul class="symbol-wall">
          <For each={ownSymbols()}>{symbol => <SymbolTile symbol={symbol} onOpen={() => setOpen(symbol)} />}</For>
        </ul>
      </Show>
      <Show when={open()} keyed>
        {symbol => <SymbolSheet symbol={symbol} onClose={close} />}
      </Show>
    </>
  );
}
