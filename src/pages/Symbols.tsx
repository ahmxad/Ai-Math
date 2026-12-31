import { useLocation } from '@solidjs/router';
import { createMemo, createSignal, For, onSettled, Show, useContext } from 'solid-js';
import { levelColour } from '../components/LevelSign.tsx';
import { LibraryTabs } from '../components/LibraryTabs.tsx';
import { SymbolSheet, SymbolTile } from '../components/SymbolDecoder.tsx';
import { Title } from '../components/Title.tsx';
import type { SymbolEntry } from '../contracts/curriculum.ts';
import { asked } from '../services/links.ts';
import { scrollBehavior } from '../services/motion.ts';
import { findSymbols } from '../services/search.ts';
import { savedTab, saveTab } from '../services/symbol-tab.ts';
import { CurriculumContext } from '../state/curriculum.ts';

/** One tab for each level, and in it the symbols of each unit, in the order in which the course teaches them. A tap explains one. */
export function Symbols() {
  const curriculum = useContext(CurriculumContext);
  const { symbols, units, lessons, map } = curriculum;
  const location = useLocation();
  const [words, setWords] = createSignal('');
  /** Undefined until the learner chooses. Until then the address decides, because a search can lead to one symbol. */
  const [chosen, setChosen] = createSignal<SymbolEntry | null | undefined>(undefined);
  const open = () => {
    const own = chosen();
    return own === undefined ? symbols.find(({ id }) => id === `symbol.${asked(location, 'open')}`) : own;
  };
  const taughtIn = (lessonIds: readonly string[]) =>
    lessons.filter(({ id }) => lessonIds.includes(id)).flatMap(({ introducesSymbolId }) => symbols.filter(({ id }) => id === introducesSymbolId));
  const taught = units.map(({ unit }) => ({
    id: unit.id as string,
    name: unit.metadata.title,
    topics: map.parts
      .filter(({ unitId }) => unitId === unit.id)
      .map(part => ({ name: part.title, symbols: taughtIn(part.lessonIds) }))
      .filter(topic => topic.symbols.length > 0),
  }));
  const all = (tab: (typeof taught)[number]) => tab.topics.flatMap(topic => topic.symbols);
  const others = symbols.filter(symbol => !taught.some(tab => all(tab).includes(symbol)));
  const tabs = [...taught, { id: 'more', name: 'More', topics: [{ name: 'More symbols', symbols: others }] }].filter(tab => all(tab).length > 0);

  const isSearch = () => words().trim() !== '';
  const found = createMemo(() => findSymbols(curriculum, words()));
  const saved = savedTab();
  const [picked, setPicked] = createSignal<string | null>(null);
  /** The tab that was tapped, or the one with the symbol from the address, or the one from last time. */
  const now = createMemo(
    () =>
      tabs.find(({ id }) => id === picked()) ??
      tabs.find(tab => all(tab).some(({ id }) => id === `symbol.${asked(location, 'open')}`)) ??
      tabs.find(({ id }) => id === saved) ??
      tabs[0],
  );
  let row!: HTMLDivElement;
  // The row may begin with other tabs, so the open one comes into view.
  onSettled(() => {
    // A new browser returns a promise here, which Solid would take for a cleanup.
    row.querySelector('[aria-pressed="true"]')?.scrollIntoView?.({ block: 'nearest', inline: 'center' });
  });
  /** A search looks through all tabs. Otherwise only the chosen one is shown. */
  const topics = createMemo(() =>
    (isSearch() ? tabs : tabs.filter(tab => tab === now())).flatMap(tab =>
      tab.topics.map(topic => ({ ...topic, level: tabs.indexOf(tab), symbols: topic.symbols.filter(symbol => found().includes(symbol)) })).filter(topic => topic.symbols.length > 0),
    ),
  );
  return (
    <>
      <Title page="Symbols" />
      <LibraryTabs />
      <h1 class="sr-only">Symbols</h1>
      <input
        type="search"
        aria-label="Search all symbols"
        placeholder="Search all symbols"
        class="mt-3 block min-h-12 w-full rounded-card border border-edge bg-surface px-4 placeholder:text-muted"
        value={words()}
        onInput={event => setWords(event.currentTarget.value)}
      />
      <div class="symbols">
        <div ref={row} class="symbol-tabs" role="group" aria-label="Categories">
          <For each={tabs}>
            {(tab, index) => (
              <button
                type="button"
                style={levelColour(index())}
                aria-pressed={!isSearch() && tab === now() ? 'true' : 'false'}
                onFocus={event => event.currentTarget.scrollIntoView?.({ block: 'nearest', inline: 'nearest' })}
                onClick={event => {
                  event.currentTarget.scrollIntoView?.({ block: 'nearest', inline: 'center', behavior: scrollBehavior() });
                  setWords('');
                  setPicked(tab.id);
                  saveTab(tab.id);
                }}
              >
                {tab.name}
                <span class="text-muted">
                  {all(tab).length}
                  <span class="sr-only"> symbols</span>
                </span>
              </button>
            )}
          </For>
        </div>
        <div>
          <p role="status" class={['mt-2 text-base text-muted', { 'sr-only': !isSearch() }]}>
            {isSearch()
              ? found().length === 0
                ? 'No results. Try another word.'
                : `${found().length} ${found().length === 1 ? 'symbol' : 'symbols'} in all categories`
              : `${now()?.name ?? ''} is shown`}
          </p>
          <div class="symbol-topics">
          <For each={topics()} keyed={({ name, level }) => `${level}${name}`}>
            {topic => (
              <section class="mt-3 md:mt-4" style={levelColour(topic().level)}>
                <h2 class="symbol-topic text-lg">{topic().name}</h2>
                <ul class="symbol-wall">
                  <For each={topic().symbols}>{symbol => <SymbolTile symbol={symbol} onOpen={() => setChosen(symbol)} />}</For>
                </ul>
              </section>
            )}
          </For>
          </div>
        </div>
      </div>
      <Show when={open()} keyed>
        {symbol => <SymbolSheet symbol={symbol} onClose={() => setChosen(null)} />}
      </Show>
    </>
  );
}
