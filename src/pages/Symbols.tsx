import { For, Show, useContext } from 'solid-js';
import { RichText } from '../components/RichText.tsx';
import { SymbolCard } from '../components/SymbolDecoder.tsx';
import { Title } from '../components/Title.tsx';
import { CurriculumContext } from '../state/curriculum.ts';

export function Symbols() {
  const { symbols } = useContext(CurriculumContext);
  return (
    <>
      <Title page="Symbols" />
      <h1 class="text-[2rem]">Symbol Decoder</h1>
      <p class="mt-2 text-muted">Every symbol in the lessons, in plain words. Open one to see what it means.</p>
      <Show when={symbols.length > 0} fallback={<p class="card mt-6 p-5">There are no symbols in this version yet.</p>}>
        <div class="mt-6 grid gap-3">
          <For each={symbols}>
            {symbol => (
              <details class="card group">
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
