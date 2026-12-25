import { useParams } from '@solidjs/router';
import { createSignal, For, Show, useContext } from 'solid-js';
import { RichText } from '../components/RichText.tsx';
import { Title } from '../components/Title.tsx';
import { MovablePicture } from '../components/visuals/Picture.tsx';
import { INSTRUMENTS, type Instrument } from '../services/lab.ts';
import { links } from '../services/links.ts';
import type { Values } from '../services/math.ts';
import { CurriculumContext } from '../state/curriculum.ts';
import { NotFound } from './NotFound.tsx';

/** One instrument fills the page and can be moved at once. The others wait below it. */
export function Lab() {
  const params = useParams();
  const instrument = () => (params.instrument ? INSTRUMENTS.find(({ id }) => id === params.instrument) : INSTRUMENTS[0]);
  return (
    <Show when={instrument()} keyed fallback={<NotFound />}>
      {found => <OneInstrument instrument={found} />}
    </Show>
  );
}

function OneInstrument(props: { readonly instrument: Instrument }) {
  const { lessons } = useContext(CurriculumContext);
  const [moved, setMoved] = createSignal<Values>({});
  const values = (): Values => ({ ...Object.fromEntries(props.instrument.parameters.map(({ id, initial }) => [id, initial])), ...moved() });
  const lesson = () => lessons.find(({ id }) => id === props.instrument.lessonId);
  return (
    <>
      <Title page={`Lab: ${props.instrument.name}`} />
      <p class="text-base text-muted">Lab</p>
      <h1 class="mb-3 text-title">{props.instrument.name}</h1>
      <MovablePicture
        visual={props.instrument.draw(values())}
        parameters={props.instrument.parameters}
        values={values()}
        says={props.instrument.says?.(values())}
        onChange={setMoved}
      />
      <p class="mt-4">
        <RichText text={props.instrument.about} />
      </p>
      <Show when={lesson()}>
        {own => (
          <a href={links.lesson(own())} class="mt-2 inline-flex min-h-11 items-center gap-2 font-semibold text-primary">
            Open lesson: {own().metadata.title}
          </a>
        )}
      </Show>
      <nav aria-label="Instruments" class="mt-4 grid grid-cols-2 gap-2">
        <For each={INSTRUMENTS}>
          {({ id, name }) => (
            <a href={links.instrument(id)} class="token text-base aria-[current=page]:border-primary aria-[current=page]:bg-primary-soft" aria-current={id === props.instrument.id ? 'page' : undefined}>
              {name}
            </a>
          )}
        </For>
      </nav>
    </>
  );
}
