import { createMemo, createSignal, For, onSettled, Show, useContext } from 'solid-js';
import { useLocation } from '@solidjs/router';
import { LibraryTabs } from '../components/LibraryTabs.tsx';
import { RichText } from '../components/RichText.tsx';
import { SymbolCard } from '../components/SymbolDecoder.tsx';
import { Title } from '../components/Title.tsx';
import { asked } from '../services/links.ts';
import { findSymbols } from '../services/search.ts';
import { CurriculumContext } from '../state/curriculum.ts';

export function Symbols() {
  const { symbols } = useContext(CurriculumContext);
  const location = useLocation();
  const isWanted = (id: string) => id === `symbol.${asked(location, 'open')}`;
  let list!: HTMLDivElement;
  onSettled(() => list.querySelector('details[open]')?.scrollIntoView({ block: 'center' }));
  const [words, setWords] = createSignal('');
  const found = createMemo(() => findSymbols(symbols, words()));
  return (
    <>
      <Title page="Symbols" />
      <LibraryTabs />
      <h1 class="text-title">Symbols</h1>
      <Show when={symbols.length > 0} fallback={<p class="card mt-6 p-5">There are no symbols in this version yet.</p>}>
        <input
            type="search"
            aria-label="Search symbols"
            placeholder="Search symbols"
            class="mt-4 block min-h-12 w-full rounded-card border border-edge bg-surface px-4"
            value={words()}
            onInput={event => setWords(event.currentTarget.value)}
          />
        <p role="status" class="mt-3 text-base text-muted">
          {found().length === 0 ? 'No results. Try another word.' : `${found().length} ${found().length === 1 ? 'symbol' : 'symbols'}`}
        </p>
        <div ref={list} class={['card mt-3 divide-y divide-line', { hidden: found().length === 0 }]}>
          <For each={found()}>
            {symbol => (
              <details class="group" open={isWanted(symbol.id)}>
                <summary class="flex min-h-16 cursor-pointer items-center gap-3 rounded-card py-1 pr-5 pl-3">
                  <span class="min-w-14 text-center text-xl" aria-hidden="true">
                    <RichText text={`$${symbol.latex}$`} />
                  </span>
                  <h2 class="flex-1 text-lg">{symbol.name}</h2>
                  <span class="text-2xl text-muted group-open:rotate-45" aria-hidden="true">
                    +
                  </span>
                </summary>
                <div class="px-5 pb-5">
                  <SymbolCard symbol={symbol} />
                </div>
              </details>
            )}
          </For>
        </div>
      </Show>
    </>
  );
}
