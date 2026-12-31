import { createSignal, For, onSettled, Show, useContext } from 'solid-js';
import { FinishedFormula } from '../components/FinishedFormula.tsx';
import { Icon } from '../components/Icon.tsx';
import { LevelSign } from '../components/LevelSign.tsx';
import { Stage } from '../components/Stage.tsx';
import { Title } from '../components/Title.tsx';
import type { UnitId } from '../contracts/curriculum.ts';
import { focusTitle } from '../services/focus.ts';
import { formulaPart } from '../services/formula.ts';
import { doneIn, nextLesson } from '../services/journey.ts';
import { links } from '../services/links.ts';
import { CurriculumContext } from '../state/curriculum.ts';
import { ProgressContext } from '../state/progress.ts';

/** The formula alone. A tap on a part flies close to it, and says what it is and which level explains it. */
export function Formula() {
  const curriculum = useContext(CurriculumContext);
  const { units, lessons, map } = curriculum;
  const { progress } = useContext(ProgressContext);
  const [near, setNear] = createSignal<UnitId | null>(null);
  const level = () => units.find(({ unit }) => unit.id === near());
  const run = () => {
    const id = near();
    return id === null ? undefined : (places: Parameters<NonNullable<Parameters<typeof Stage>[0]['run']>>[0]) => places.level(id);
  };
  const choose = (id: UnitId | undefined) => setNear(before => (id === undefined || before === id ? null : id));
  const body = () => Math.max(0, units.findIndex(({ unit }) => unit.id === (near() ?? nextLesson(progress(), curriculum)?.unitId)));
  let main!: HTMLElement;
  onSettled(() => focusTitle(main));
  return (
    <div class="mx-auto flex min-h-dvh max-w-6xl flex-col">
      <Title page="Attention formula" />
      <header class="px-3 pt-[calc(0.375rem+env(safe-area-inset-top))]">
        <a href={links.home} class="icon-button" aria-label="Close formula">
          <Icon name="close" />
        </a>
      </header>
      <main ref={main} class="flex flex-1 flex-col px-5 pb-[calc(1rem+env(safe-area-inset-bottom))]">
        <Stage
          class="-mx-5 min-h-52 flex-1"
          run={run()}
          label={`The attention formula: softmax of Q times K transposed, divided by the root of d k. All of that times V. ${doneIn(progress(), { lessons })} of ${lessons.length} lessons are finished and lit.`}
          body={body()}
          onPick={id => choose(map.parts.find(({ lessonIds }) => lessonIds.includes(id))?.unitId)}
        />
        <div role="status" class="min-h-34">
          <Show
            when={level()}
            fallback={
              <>
                <h1 class="text-2xl">Attention</h1>
                <p class="mt-1 max-w-2xl text-base text-muted">
                  AI models that write text, such as ChatGPT, use this formula to calculate how much each word depends on the other words. Tap a
                  part to enlarge it.
                </p>
              </>
            }
          >
            {own => (
              <>
                <h1 class="text-2xl">{formulaPart(own().unit.id)?.name.replace(/^the/, 'The')}</h1>
                <p class="mt-1 text-base text-muted">{formulaPart(own().unit.id)?.why}</p>
                <a href={links.level(own().unit.id)} class="flex min-h-11 items-center gap-2 font-semibold text-primary">
                  Open level: {own().unit.metadata.title}
                </a>
              </>
            )}
          </Show>
        </div>
        <div role="group" aria-label="Parts of the formula" class="mt-2 grid grid-cols-4 gap-2 min-[30rem]:grid-cols-8">
          <For each={units}>
            {({ unit }, index) => (
              <button type="button" class="token px-0 py-1" aria-label={formulaPart(unit.id)?.name ?? unit.metadata.title} aria-pressed={near() === unit.id ? 'true' : 'false'} onClick={() => choose(unit.id)}>
                <LevelSign unitId={unit.id} index={index()} isOn />
              </button>
            )}
          </For>
        </div>
        <div class="mt-3">
          <FinishedFormula />
        </div>
      </main>
    </div>
  );
}
