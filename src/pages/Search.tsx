import { createEffect, createMemo, createSignal, For, onSettled, Show, useContext } from 'solid-js';
import { Icon, type IconName } from '../components/Icon.tsx';
import { RichText } from '../components/RichText.tsx';
import { Stage } from '../components/Stage.tsx';
import { Title } from '../components/Title.tsx';
import { find, type FoundKind } from '../services/search.ts';
import { CurriculumContext } from '../state/curriculum.ts';
import { stage } from '../world/stage.ts';

const ICON: Readonly<Record<FoundKind, IconName>> = {
  Symbol: 'symbols',
  Lesson: 'started',
  Unit: 'course',
  Paper: 'papers',
  Summary: 'book',
  Page: 'settings',
};
const EXAMPLES = ['fraction', 'upside-down triangle', 'chain rule', 'chatbot'];

/** One search for everything. What it finds also lights up in the glass. */
export function Search() {
  const curriculum = useContext(CurriculumContext);
  const [words, setWords] = createSignal('');
  const found = createMemo(() => find(curriculum, words()));
  let input!: HTMLInputElement;
  onSettled(() => {
    input.focus();
    return () => stage.mark([]);
  });
  createEffect(found, hits => stage.mark(hits.flatMap(({ lessonIds }) => lessonIds)));
  return (
    <>
      <Title page="Search" />
      <h1 class="sr-only">Search</h1>
      <input
        ref={input}
        type="search"
        aria-label="Search the course"
        placeholder="A word, or a description of a symbol"
        enterkeyhint="search"
        class="block min-h-13 w-full rounded-card border border-edge bg-surface px-4"
        value={words()}
        onInput={event => setWords(event.currentTarget.value)}
      />
      <Stage class="-mx-5 mt-2 h-[20svh] min-h-28" label="The formula. The lessons in your results are highlighted." body={0} />
      <p role="status" class="text-base text-muted">
        <Show when={words().trim()} fallback="Search for lessons, units, symbols, papers and settings.">
          {found().length === 0 ? 'No results. Try another word, or describe the symbol, for example “two wavy lines”.' : `${found().length} ${found().length === 1 ? 'result' : 'results'}`}
        </Show>
      </p>
      <Show when={!words().trim()}>
        <div class="mt-4 flex flex-wrap gap-2">
          <For each={EXAMPLES}>
            {example => (
              <button type="button" class="token text-base" onClick={() => setWords(example)}>
                {example}
              </button>
            )}
          </For>
        </div>
      </Show>
      <ul class="mt-2 divide-y divide-line">
        <For each={found()}>
          {hit => (
            <li>
              <a href={hit.to} class="flex min-h-16 items-center gap-4 py-2">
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
