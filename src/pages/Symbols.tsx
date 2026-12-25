import { useLocation } from '@solidjs/router';
import { createMemo, createSignal, For, Show, useContext } from 'solid-js';
import { LibraryTabs } from '../components/LibraryTabs.tsx';
import { RichText } from '../components/RichText.tsx';
import { SymbolSheet } from '../components/SymbolDecoder.tsx';
import { Title } from '../components/Title.tsx';
import type { SymbolEntry } from '../contracts/curriculum.ts';
import { asked } from '../services/links.ts';
import { findSymbols } from '../services/search.ts';
import { CurriculumContext } from '../state/curriculum.ts';

/** A wall of signs, in the order in which the course teaches them. A tap explains one. */
export function Symbols() {
  const { symbols, units } = useContext(CurriculumContext);
  const location = useLocation();
  const [words, setWords] = createSignal('');
  /** Undefined until the learner chooses. Until then the address decides, because a search can lead to one symbol. */
  const [chosen, setChosen] = createSignal<SymbolEntry | null | undefined>(undefined);
  const open = () => {
    const own = chosen();
    return own === undefined ? symbols.find(({ id }) => id === `symbol.${asked(location, 'open')}`) : own;
  };
  const found = createMemo(() => findSymbols(symbols, words()));
  const levels = createMemo(() => {
    const own = units.map(({ unit, lessons }) => ({
      name: unit.metadata.title,
      symbols: lessons.flatMap(({ introducesSymbolId }) => found().filter(({ id }) => id === introducesSymbolId)),
    }));
    const taught = new Set(own.flatMap(level => level.symbols));
    return [...own, { name: 'More symbols', symbols: found().filter(symbol => !taught.has(symbol)) }].filter(level => level.symbols.length > 0);
  });
  return (
    <>
      <Title page="Symbols" />
      <LibraryTabs />
      <h1 class="sr-only">Symbols</h1>
      <input
        type="search"
        aria-label="Search symbols"
        placeholder="Search symbols"
        class="mt-3 block min-h-12 w-full rounded-card border border-edge bg-surface px-4 placeholder:text-muted"
        value={words()}
        onInput={event => setWords(event.currentTarget.value)}
      />
      <p role="status" class="mt-2 text-base text-muted">
        {found().length === 0 ? 'No results. Try another word.' : `${found().length} ${found().length === 1 ? 'symbol' : 'symbols'}`}
      </p>
      <For each={levels()} keyed={({ name }) => name}>
        {level => (
          <section class="mt-5">
            <h2 class="text-lg text-muted">{level().name}</h2>
            <ul class="mt-2 grid grid-cols-3 gap-2 min-[30rem]:grid-cols-4">
              <For each={level().symbols}>
                {symbol => (
                  <li class="grid">
                    <button type="button" class="token flex-col gap-1 px-1.5 py-2.5" onClick={() => setChosen(symbol)}>
                      <span class="grid h-9 place-items-center text-2xl" aria-hidden="true">
                        <RichText text={`$${symbol.latex}$`} />
                      </span>
                      <span class="text-sm leading-tight text-muted">{symbol.name}</span>
                    </button>
                  </li>
                )}
              </For>
            </ul>
          </section>
        )}
      </For>
      <Show when={open()} keyed>
        {symbol => <SymbolSheet symbol={symbol} onClose={() => setChosen(null)} />}
      </Show>
    </>
  );
}
