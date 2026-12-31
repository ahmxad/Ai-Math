import { createSignal, For, onSettled, Show, useContext } from 'solid-js';
import type { SymbolEntry } from '../contracts/curriculum.ts';
import { signIn } from '../services/text.ts';
import { CurriculumContext } from '../state/curriculum.ts';
import { BookmarkButton } from './BookmarkButton.tsx';
import { Formula, RichText } from './RichText.tsx';
import { Sheet } from './Sheet.tsx';

/** Everything the learner needs to read one symbol. */
function SymbolCard(props: { readonly symbol: SymbolEntry }) {
  const { symbols } = useContext(CurriculumContext);
  const related = () => symbols.filter(({ id }) => props.symbol.relatedSymbolIds.includes(id));
  return (
    <>
      <p>
        Read as: <strong>“{props.symbol.spokenAs}”</strong>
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
      <h3 class="mt-5 text-lg">Use in AI</h3>
      <p class="mt-1">
        <RichText text={props.symbol.aiUsage} />
      </p>
      <Show when={related().length > 0}>
        <h3 class="mt-5 text-lg">Related symbols</h3>
        <p class="mt-1">
          {related()
            .map(({ name }) => name)
            .join(', ')}
        </p>
      </Show>
    </>
  );
}

/** The explanation of one symbol, on top of the page. */
export function SymbolSheet(props: { readonly symbol: SymbolEntry; readonly onClose: () => void }) {
  return (
    <Sheet
      title={props.symbol.name}
      onClose={() => props.onClose()}
      action={<BookmarkButton id={props.symbol.id} name={props.symbol.name} />}
      sign={
        <span class="text-[min(1.875rem,10vw)] leading-tight">
          <RichText text={`$${props.symbol.latex}$`} />
        </span>
      }
    >
      <SymbolCard symbol={props.symbol} />
    </Sheet>
  );
}

/** A sign on the wall of symbols. */
export function SymbolTile(props: { readonly symbol: SymbolEntry; readonly onOpen: () => void }) {
  let formula!: HTMLSpanElement;
  /** A long formula gets two places in the row. The narrowest tile has room for 84 pixels. */
  const [isWide, setWide] = createSignal(false);
  onSettled(() => {
    void document.fonts?.ready.then(() => setWide(formula.getBoundingClientRect().width > 84));
  });
  return (
    <li class={['grid', { 'col-span-2': isWide() }]}>
      <button type="button" class="token flex-col gap-1 px-1.5 py-2.5" onClick={() => props.onOpen()}>
        <span class="grid h-9 place-items-center text-2xl" aria-hidden="true">
          <span ref={formula}>
            <RichText text={`$${props.symbol.latex}$`} />
          </span>
        </span>
        <span class="text-sm leading-tight text-muted">{props.symbol.name}</span>
      </button>
    </li>
  );
}

/** Buttons for the given symbols, as they look in `latex`. Each one opens its explanation on top of the page. */
export function SymbolChips(props: { readonly symbols: readonly SymbolEntry[]; readonly latex?: string }) {
  const [open, setOpen] = createSignal<SymbolEntry | null>(null);
  return (
    <>
      <ul class="flex flex-wrap gap-2">
        <For each={props.symbols}>
          {symbol => (
            <li>
              <button
                type="button"
                class="flex min-h-11 items-stretch overflow-hidden rounded-card border border-edge text-left text-base active:bg-primary-soft"
                onClick={() => setOpen(symbol)}
              >
                <span aria-hidden="true" class="grid min-w-11 place-items-center bg-primary-soft px-2.5">
                  <RichText text={`$${signIn(props.latex ?? '', symbol)}$`} />
                </span>
                <span class="self-center px-3">
                  <span class="sr-only">Explain symbol: </span>
                  {symbol.name}
                </span>
              </button>
            </li>
          )}
        </For>
      </ul>
      <Show when={open()} keyed>
        {symbol => <SymbolSheet symbol={symbol} onClose={() => setOpen(null)} />}
      </Show>
    </>
  );
}
