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
      <h1 class="text-title">Symbol Decoder</h1>
      <p class="mt-2 text-muted">Every symbol in the lessons, in plain words. Open one to see what it means.</p>
      <Show when={symbols.length > 0} fallback={<p class="card mt-6 p-5">There are no symbols in this version yet.</p>}>
        <label class="mt-6 block">
          Search by name
          <input
            type="search"
            class="mt-1 block min-h-12 w-full rounded-card border border-edge bg-surface px-4"
            value={words()}
            onInput={event => setWords(event.currentTarget.value)}
          />
        </label>
        <p role="status" class="mt-3 text-base text-muted">
          {found().length === 0 ? 'No symbol has this name. Try another word.' : `${found().length} of ${symbols.length} symbols`}
        </p>
        <div ref={list} class="mt-3 grid grid-cols-1 gap-3">
          <For each={found()}>
            {symbol => (
              <details class="card group" open={isWanted(symbol.id)}>
                <summary class="flex min-h-16 cursor-pointer items-center gap-4 rounded-card px-5">
                  <span class="min-w-10 text-center text-2xl" aria-hidden="true">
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
