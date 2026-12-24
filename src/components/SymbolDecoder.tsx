import { createSignal, For, onSettled, Show, useContext } from 'solid-js';
import type { SymbolEntry } from '../contracts/curriculum.ts';
import { CurriculumContext } from '../state/curriculum.ts';
import { Icon } from './Icon.tsx';
import { Formula, RichText } from './RichText.tsx';

/** Everything the learner needs to read one symbol. */
export function SymbolCard(props: { readonly symbol: SymbolEntry }) {
  const { symbols } = useContext(CurriculumContext);
  const related = () => symbols.filter(({ id }) => props.symbol.relatedSymbolIds.includes(id));
  return (
    <>
      <p>
        Say it: <strong>“{props.symbol.spokenAs}”</strong>
      </p>
      <p class="mt-3">
        <RichText text={props.symbol.plainMeaning} />
      </p>
      <div class="mt-4 rounded-xl bg-ground p-4">
        <Formula latex={props.symbol.example.latex} />
        <p class="mt-2 text-center">
          <RichText text={props.symbol.example.explanation} />
        </p>
      </div>
      <h3 class="mt-5 text-lg">Where AI uses it</h3>
      <p class="mt-1">
        <RichText text={props.symbol.aiUsage} />
      </p>
      <Show when={related().length > 0}>
        <h3 class="mt-5 text-lg">Goes with</h3>
        <p class="mt-1">
          {related()
            .map(({ name }) => name)
            .join(', ')}
        </p>
      </Show>
    </>
  );
}

/** Buttons for the given symbols. Each one opens its Decoder entry on top of the page. */
export function SymbolChips(props: { readonly symbols: readonly SymbolEntry[] }) {
  const [open, setOpen] = createSignal<SymbolEntry | null>(null);
  return (
    <>
      <ul class="flex flex-wrap gap-2">
        <For each={props.symbols}>
          {symbol => (
            <li>
              <button
                type="button"
                class="flex min-h-11 items-center gap-2 rounded-card bg-primary-soft px-3.5 text-base"
                onClick={() => setOpen(symbol)}
              >
                <span aria-hidden="true">
                  <RichText text={`$${symbol.latex}$`} />
                </span>
                <span>
                  <span class="sr-only">What does this mean: </span>
                  {symbol.name}
                  <span aria-hidden="true"> ?</span>
                </span>
              </button>
            </li>
          )}
        </For>
      </ul>
      <Show when={open()} keyed>
        {symbol => <SymbolDialog symbol={symbol} onClose={() => setOpen(null)} />}
      </Show>
    </>
  );
}

function SymbolDialog(props: { readonly symbol: SymbolEntry; readonly onClose: () => void }) {
  let dialog!: HTMLDialogElement;
  // The browser keeps focus inside, closes on Escape, and gives focus back afterwards.
  onSettled(() => dialog.showModal());
  return (
    <dialog
      ref={element => (dialog = element)}
      aria-labelledby="decoder-title"
      class="sheet"
      onClose={() => props.onClose()}
      onClick={event => event.target === dialog && dialog.close()}
    >
      <div class="p-6 pb-[calc(1.5rem+env(safe-area-inset-bottom))]">
        <div class="mb-3 flex items-center gap-4">
          <span class="text-3xl">
            <RichText text={`$${props.symbol.latex}$`} />
          </span>
          <h2 id="decoder-title" class="flex-1 text-2xl">
            {props.symbol.name}
          </h2>
          <button type="button" class="icon-button" aria-label="Close" onClick={() => dialog.close()}>
            <Icon name="close" />
          </button>
        </div>
        <SymbolCard symbol={props.symbol} />
      </div>
    </dialog>
  );
}
