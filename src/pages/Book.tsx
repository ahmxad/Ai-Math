import { For, Match, onSettled, Show, Switch, useContext } from 'solid-js';
import { useLocation } from '@solidjs/router';
import { LibraryTabs } from '../components/LibraryTabs.tsx';
import { Formula, RichText } from '../components/RichText.tsx';
import { SymbolChips } from '../components/SymbolDecoder.tsx';
import { Title } from '../components/Title.tsx';
import { Picture } from '../components/visuals/Picture.tsx';
import type { BookBlock, BookSection } from '../contracts/curriculum.ts';
import { asked } from '../services/links.ts';
import { CurriculumContext } from '../state/curriculum.ts';

export function Book() {
  const { chapters } = useContext(CurriculumContext);
  return (
    <>
      <Title page="Book" />
      <LibraryTabs />
      <h1 class="text-title">Book</h1>
      <p class="mt-2 text-muted">What each lesson teaches, in short. Open one to look something up.</p>
      <For each={chapters}>
        {chapter => (
          <section class="mt-8">
            <h2 class="text-2xl">{chapter.title}</h2>
            <div class="mt-3 grid gap-3">
              <For each={chapter.sections}>{section => <Section section={section} />}</For>
            </div>
          </section>
        )}
      </For>
    </>
  );
}

function Section(props: { readonly section: BookSection }) {
  const { symbols } = useContext(CurriculumContext);
  const location = useLocation();
  const own = () => symbols.filter(({ id }) => props.section.symbolIds.includes(id));
  const isWanted = () => asked(location, 'open') === props.section.id;
  let details!: HTMLDetailsElement;
  onSettled(() => {
    if (isWanted()) details.scrollIntoView({ block: 'center' });
  });
  return (
    <details ref={details} class="card group" open={isWanted()}>
      <summary class="flex min-h-14 cursor-pointer items-center gap-4 rounded-card px-5">
        <h3 class="flex-1 text-lg">{props.section.title}</h3>
        <span class="text-2xl text-muted group-open:rotate-45" aria-hidden="true">
          +
        </span>
      </summary>
      <div class="grid grid-cols-1 gap-3 px-5 pb-5">
        <For each={props.section.blocks}>{block => <Block block={block} />}</For>
        <Show when={own().length > 0}>
          <SymbolChips symbols={own()} />
        </Show>
      </div>
    </details>
  );
}

function Block(props: { readonly block: BookBlock }) {
  /** The block if it is of this kind, so that each part receives its own type. */
  const as = <K extends BookBlock['kind']>(kind: K) =>
    props.block.kind === kind && (props.block as Extract<BookBlock, { kind: K }>);
  return (
    <Switch>
      <Match when={as('text')}>
        {block => (
          <p>
            <RichText text={block().text} />
          </p>
        )}
      </Match>
      <Match when={as('formula')}>
        {block => (
          <div class="rounded-xl bg-ground p-4 text-center">
            <Formula latex={block().latex} />
            <p class="mt-1">
              <RichText text={block().plainMeaning} />
            </p>
          </div>
        )}
      </Match>
      <Match when={as('example')}>
        {block => (
          <div class="rounded-xl bg-ground p-4">
            <h4 class="font-semibold">
              <RichText text={block().title} />
            </h4>
            <For each={block().lines}>
              {line => (
                <p>
                  <RichText text={line} />
                </p>
              )}
            </For>
          </div>
        )}
      </Match>
      <Match when={as('visual')}>{block => <Picture visual={block().visual} />}</Match>
    </Switch>
  );
}
