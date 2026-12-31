import { createMemo, createSignal, For, onSettled, Show, useContext } from 'solid-js';
import { Icon, type IconName } from '../components/Icon.tsx';
import { RichText } from '../components/RichText.tsx';
import { Title } from '../components/Title.tsx';
import { find, type FoundKind } from '../services/search.ts';
import { CurriculumContext } from '../state/curriculum.ts';

const ICON: Readonly<Record<FoundKind, IconName>> = {
  Symbol: 'symbols',
  Lesson: 'started',
  Unit: 'course',
  Paper: 'papers',
  Summary: 'book',
  Page: 'settings',
};
const EXAMPLES = ['fraction', 'upside-down triangle', 'chain rule', 'chatbot'];

/** One search for everything. */
export function Search() {
  const curriculum = useContext(CurriculumContext);
  const [words, setWords] = createSignal('');
  const found = createMemo(() => find(curriculum, words()));
  let input!: HTMLInputElement;
  onSettled(() => input.focus());
  return (
    <>
      <Title page="Search" />
      <h1 class="sr-only">Search</h1>
      <input
        ref={input}
        type="search"
        aria-label="Search the course"
        placeholder="Word or symbol"
        enterkeyhint="search"
        class="block min-h-13 w-full rounded-card border border-edge bg-surface px-4 placeholder:text-muted"
        value={words()}
        onInput={event => setWords(event.currentTarget.value)}
      />
      <p role="status" class="mt-3 text-base text-muted">
        <Show when={words().trim()} fallback="Search for lessons, units, symbols, papers and settings.">
          {found().length === 0 ? 'No results. Try another word, or describe the symbol, for example “two wavy lines”.' : `${found().length} ${found().length === 1 ? 'result' : 'results'}`}
        </Show>
      </p>
      <Show when={!words().trim()}>
        <div class="mt-4 flex flex-wrap gap-2">
          <For each={EXAMPLES}>
            {example => (
              <button type="button" class="token text-base" onClick={() => (setWords(example), input.focus())}>
                {example}
              </button>
            )}
          </For>
        </div>
      </Show>
      <ul class="mt-2 divide-y divide-line lg:grid lg:grid-cols-2 lg:gap-x-12 lg:divide-y-0">
        <For each={found()}>
          {hit => (
            <li>
              <a href={hit.to} class="list-row flex min-h-16 items-center gap-4 py-2">
                <span class="w-9 flex-none text-center text-xl text-primary" aria-hidden="true">
                  <Show when={hit.latex} fallback={<Icon name={ICON[hit.kind]} isOn />}>
                    {latex => <RichText text={`$${latex()}$`} />}
                  </Show>
                </span>
                <span class="min-w-0 flex-1 leading-snug">
                  <span class="font-semibold">{hit.name}</span>
                  <span class="block text-base text-muted">
                    {hit.kind}
                    <Show when={hit.detail}>
                      . <RichText text={hit.detail} />
                    </Show>
                  </span>
                </span>
              </a>
            </li>
          )}
        </For>
      </ul>
    </>
  );
}
