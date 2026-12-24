import { createEffect, createMemo, createSignal, onSettled, Show, useContext } from 'solid-js';
import { Icon } from '../components/Icon.tsx';
import { Stage } from '../components/Stage.tsx';
import { Title } from '../components/Title.tsx';
import { doneIn, nextLesson } from '../services/journey.ts';
import { links } from '../services/links.ts';
import { dueReviews } from '../services/reviews.ts';
import { CurriculumContext } from '../state/curriculum.ts';
import { ProgressContext } from '../state/progress.ts';
import { stage } from '../world/stage.ts';

/** Today: the glass as far as it is lit, and one thing to do. */
export function Home() {
  const { units, lessons, placement } = useContext(CurriculumContext);
  const { progress } = useContext(ProgressContext);
  const next = createMemo(() => nextLesson(progress(), lessons));
  const done = () => doneIn(progress(), { lessons });
  const due = createMemo(() => dueReviews(progress(), lessons, new Date()).length);
  const isNew = () => done() === 0 && progress().startNodeId === null;
  const level = () => Math.max(0, units.findIndex(({ unit }) => unit.id === next()?.unitId));
  const [isAhead, setAhead] = createSignal(false);
  const showEnd = () => {
    const isOn = !isAhead();
    setAhead(isOn);
    stage.ahead(isOn);
    window.scrollTo(0, 0);
  };
  createEffect(
    () => next()?.id,
    id => {
      stage.mark(id ? [id] : []);
      return () => stage.mark([]);
    },
  );
  onSettled(() => () => stage.ahead(false));
  let lamp: HTMLSpanElement | undefined;

  return (
    <>
      <Title />
      <Stage
        class="-mx-5 h-[36svh] min-h-48"
        label={`${isAhead() ? 'The whole formula of glass, lit' : `A formula made of many small pieces of glass. ${done()} of ${lessons.length} lessons are lit`}. It says: Q times K with its rows made into columns, divided by the root of d k. Softmax of all that, then times V.`}
        body={next() ? level() : 7}
        isGathering
        lamp={() => lamp}
      />
      <Show when={lessons.length > 0} fallback={<p class="card mt-8 p-5">There are no lessons in this version yet.</p>}>
        <Show
          when={next()}
          fallback={
            <section class="text-center">
              <span ref={lamp} class="mx-auto block size-24" aria-hidden="true" />
              <h1 class="mt-2 text-title">You lit all of it</h1>
              <p class="mt-2">You have finished every lesson. Now open a paper that interests you.</p>
              <a href={links.course} class="button mt-5 w-full">
                Fly through what you know
              </a>
            </section>
          }
        >
          {lesson => (
            <section class="text-center">
              <Show when={isNew()}>
                <h1 class="text-title">The maths behind AI, from zero</h1>
                <p class="mt-2">Each step lights a piece of glass. You do not need to understand the picture yet. At the end you can read it.</p>
              </Show>
              <a href={links.lesson(lesson())} class={['block rounded-card', isNew() ? 'mt-4' : 'mt-1']}>
                <span ref={lamp} class="mx-auto mb-2 block size-24" aria-hidden="true" />
                <Show
                  when={isNew()}
                  fallback={
                    <>
                      <span class="block text-base text-muted">Your next lesson</span>
                      <h1 class="text-title">{lesson().metadata.title}</h1>
                    </>
                  }
                >
                  <span class="block text-base">
                    <span class="text-muted">The first lesson: </span>
                    {lesson().metadata.title}
                  </span>
                </Show>
                <span class="button mt-3 w-full">
                  {progress().nodes[lesson().nodeId] ? 'Continue' : 'Start'}
                  <span class="font-normal">about {lesson().metadata.estimatedMinutes} minutes</span>
                </span>
              </a>
              <Show when={isNew() && placement}>
                <a href={links.placement} class="button button-quiet mt-3 w-full">
                  I know some maths already
                </a>
              </Show>
            </section>
          )}
        </Show>

        <Show when={due() > 0}>
          <a href={links.review} class="card mt-4 flex min-h-16 items-center gap-4 px-5 py-3">
            <span class="text-primary">
              <Icon name="practice" isOn />
            </span>
            <span class="flex-1 leading-snug">
              <span class="font-semibold">
                Repeat {due()} {due() === 1 ? 'question' : 'questions'}
              </span>
              <span class="block text-base text-muted">Keep it fresh, in about three minutes</span>
            </span>
          </a>
        </Show>

        <p class="mt-8">
          <Show
            when={isNew()}
            fallback={
              <>
                {done()} of {lessons.length} lessons finished. Each step you answered is one lit piece of the formula above.
              </>
            }
          >
            Together the pieces are one formula. It is at the heart of ChatGPT and of most other AI that writes text.
          </Show>
        </p>
        <button type="button" class="button button-quiet mt-4" onClick={showEnd}>
          {isAhead() ? 'Back to where I am' : 'Show me the finished picture'}
        </button>
        <p class="mt-8 text-base text-muted">
          No maths needed to start. This course was made with AI assistance. Software checks the calculations, but mistakes are possible.
        </p>
      </Show>
    </>
  );
}
