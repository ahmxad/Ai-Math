import { useLocation, useParams } from '@solidjs/router';
import { For, Match, onSettled, Show, Switch, useContext } from 'solid-js';
import { levelColour, LevelSign } from '../components/LevelSign.tsx';
import { LibraryTabs } from '../components/LibraryTabs.tsx';
import { Formula, RichText } from '../components/RichText.tsx';
import { Row } from '../components/Row.tsx';
import { SymbolChips } from '../components/SymbolDecoder.tsx';
import { Title } from '../components/Title.tsx';
import { Picture } from '../components/visuals/Picture.tsx';
import type { BookBlock, BookChapter, BookSection } from '../contracts/curriculum.ts';
import { asked, links, partSlug, unitSlug } from '../services/links.ts';
import { CurriculumContext } from '../state/curriculum.ts';
import { NotFound } from './NotFound.tsx';

/** One line for each level. */
export function Book() {
  const { chapters } = useContext(CurriculumContext);
  return (
    <>
      <Title page="Summaries" />
      <LibraryTabs />
      <h1 class="sr-only">Summaries</h1>
      <p class="mt-1 text-muted">The main idea of every lesson, to look up or repeat.</p>
      <ul class="mt-3 divide-y divide-line md:grid md:grid-cols-2 md:gap-x-10 md:divide-y-0">
        <For each={chapters}>
          {(chapter, index) => (
            <Row href={links.summaries(chapter.unitId)} name={chapter.title} sign={<LevelSign unitId={chapter.unitId} index={index()} isOn />}>
              {chapter.sections.length} {chapter.sections.length === 1 ? 'summary' : 'summaries'}
            </Row>
          )}
        </For>
      </ul>
    </>
  );
}

/** Everything about one level, unit by unit. */
export function Chapter() {
  const params = useParams();
  const { chapters, map, units } = useContext(CurriculumContext);
  const chapter = () => chapters.find(({ unitId }) => unitSlug(unitId) === params.level);
  const partsOf = (chapter: BookChapter) =>
    map.parts
      .filter(({ unitId }) => unitId === chapter.unitId)
      .map(part => ({ ...part, sections: chapter.sections.filter(({ lessonIds }) => part.lessonIds.includes(lessonIds[0]!)) }))
      .filter(({ sections }) => sections.length > 0);
  return (
    <Show when={chapter()} keyed fallback={<NotFound />}>
      {(found: BookChapter) => (
        <>
          <Title page={`Summaries: ${found.title}`} />
          <p class="text-base text-muted">Summaries</p>
          <h1 class="text-title">{found.title}</h1>
          <nav aria-label="Units" class="mt-3 flex flex-wrap gap-2">
            <For each={partsOf(found)}>
              {part => (
                <a href={`#${partSlug(part)}`} class="token text-base" onClick={() => document.getElementById(partSlug(part))?.focus()}>
                  {part.title}
                </a>
              )}
            </For>
          </nav>
          <div style={levelColour(units.findIndex(({ unit }) => unit.id === found.unitId))}>
            <For each={partsOf(found)}>
              {part => (
                <section class="mt-8">
                  <h2 id={partSlug(part)} tabindex="-1" class="symbol-topic scroll-mt-4 text-xl">
                    {part.title}
                  </h2>
                  <div class="grid grid-cols-1 divide-y divide-line">
                    <For each={part.sections}>{section => <Section section={section} />}</For>
                  </div>
                </section>
              )}
            </For>
          </div>
        </>
      )}
    </Show>
  );
}

function Section(props: { readonly section: BookSection }) {
  const { symbols } = useContext(CurriculumContext);
  const location = useLocation();
  const own = () => symbols.filter(({ id }) => props.section.symbolIds.includes(id));
  let place!: HTMLElement;
  onSettled(() => {
    if (asked(location, 'open') === props.section.id) place.scrollIntoView({ block: 'start' });
  });
  return (
    <section ref={place} class="grid grid-cols-1 gap-3 py-5">
      <h3 class="text-xl">{props.section.title}</h3>
      <For each={props.section.blocks}>{block => <Block block={block} />}</For>
      <Show when={own().length > 0}>
        <SymbolChips symbols={own()} />
      </Show>
    </section>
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
          <div class="card p-4 text-center">
            <Formula latex={block().latex} />
            <p class="mt-1">
              <RichText text={block().plainMeaning} />
            </p>
          </div>
        )}
      </Match>
      <Match when={as('example')}>
        {block => (
          <div class="card p-4">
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
