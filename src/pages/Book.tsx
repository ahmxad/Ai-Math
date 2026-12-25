import { For, Match, onSettled, Show, Switch, useContext } from 'solid-js';
import { useLocation } from '@solidjs/router';
import { Icon } from '../components/Icon.tsx';
import { LevelSign } from '../components/LevelSign.tsx';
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
  const location = useLocation();
  return (
    <>
      <Title page="Summaries" />
      <LibraryTabs />
      <h1 class="text-title">Summaries</h1>
      <div class="mt-4 grid grid-cols-1 gap-3">
        <For each={chapters}>
          {(chapter, index) => (
            <details class="card group/level" open={chapter.sections.some(({ id }) => id === asked(location, 'open'))}>
              <summary class="flex min-h-16 cursor-pointer items-center gap-3 rounded-card py-2 pr-5 pl-2">
                <LevelSign unitId={chapter.unitId} index={index()} isOn />
                <h2 class="flex-1 text-xl">{chapter.title}</h2>
                <span class="text-muted group-open/level:rotate-180">
                  <Icon name="down" />
                </span>
              </summary>
              <div class="divide-y divide-line px-5 pb-3">
                <For each={chapter.sections}>{section => <Section section={section} />}</For>
              </div>
            </details>
          )}
        </For>
      </div>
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
    <details ref={details} class="group" open={isWanted()}>
      <summary class="flex min-h-14 cursor-pointer items-center gap-4">
        <h3 class="flex-1 text-lg">{props.section.title}</h3>
        <span class="text-2xl text-muted group-open:rotate-45" aria-hidden="true">
          +
        </span>
      </summary>
      <div class="grid grid-cols-1 gap-3 pb-5">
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
