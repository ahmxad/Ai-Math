import { useNavigate } from '@solidjs/router';
import { createEffect, createMemo, createSignal, onSettled, Show, useContext } from 'solid-js';
import type { JSX } from '@solidjs/web';
import { Creature } from '../components/Creature.tsx';
import { Sheet } from '../components/Sheet.tsx';
import { Stage } from '../components/Stage.tsx';
import { Title } from '../components/Title.tsx';
import type { LessonInfo } from '../services/content.ts';
import { doneIn, nextLesson } from '../services/journey.ts';
import { links } from '../services/links.ts';
import { CurriculumContext } from '../state/curriculum.ts';
import { ProgressContext } from '../state/progress.ts';
import { stage } from '../world/stage.ts';

/** Where the shortcut of the installed app leads: straight to the next lesson. */
export function Continue() {
  const curriculum = useContext(CurriculumContext);
  const { progress } = useContext(ProgressContext);
  const navigate = useNavigate();
  onSettled(() => {
    const next = nextLesson(progress(), curriculum);
    navigate(next ? links.lesson(next) : links.course, { replace: true });
  });
  return null;
}

/** Today: the formula as far as it is lit, one sentence, and one button. */
export function Home() {
  const curriculum = useContext(CurriculumContext);
  const { units, lessons, placement } = curriculum;
  const { progress } = useContext(ProgressContext);
  const next = createMemo(() => nextLesson(progress(), curriculum));
  const done = () => doneIn(progress(), { lessons });
  const isNew = () => done() === 0 && progress().startNodeId === null && Object.keys(progress().nodes).length === 0;
  const level = () => Math.max(0, units.findIndex(({ unit }) => unit.id === next()?.unitId));
  const [isChoosing, setChoosing] = createSignal(false);
  createEffect(
    () => (isNew() ? undefined : next()?.id),
    id => {
      stage.mark(id ? [id] : []);
      return () => stage.mark([]);
    },
  );
  let lamp: HTMLSpanElement | undefined;
  /** The one sentence of the creature. */
  const says = () => {
    if (lessons.length === 0) return 'There are no lessons in this version yet.';
    if (!next()) return 'You can now read the whole formula.';
    return isNew() ? 'You will learn to read this formula.' : 'Welcome back';
  };

  return (
    <div class="first-screen today -mb-10 pb-2">
      <Title />
      <FormulaLink>
        <Stage
          class="flex-1"
          label={`Open the attention formula: softmax of Q times K transposed, divided by the root of d k. All of that times V. ${done()} of ${lessons.length} lessons are finished and lit.`}
          body={next() ? level() : 7}
          isGathering
          lamp={() => lamp}
        />
      </FormulaLink>
      <Creature ref={element => (lamp = element)}>
        <h1 class="text-xl">{says()}</h1>
      </Creature>
      <Show
        when={next()}
        fallback={
          <a href={links.course} class="button mt-5 w-full">
            Open course
          </a>
        }
      >
        {lesson => (
          <Show
            when={isNew() && placement}
            fallback={
              <a href={links.lesson(lesson())} class="button mt-5 w-full">
                <span>
                  {isNew() ? 'Start' : 'Continue'}
                  <span class="sr-only">: {lesson().metadata.title}</span>
                </span>
              </a>
            }
          >
            <button type="button" class="button mt-5 w-full" onClick={() => setChoosing(true)}>
              Start
            </button>
            <Show when={isChoosing()}>
              <Start first={lesson()} onClose={() => setChoosing(false)} />
            </Show>
          </Show>
        )}
      </Show>
    </div>
  );
}

/** Pixels. A finger or mouse that moved further looked around the glass and did not tap. */
const TAP = 8;
/** The formula opens large. Dragging a mouse over it only turns the glass. */
function FormulaLink(props: { readonly children: JSX.Element }) {
  let from = [0, 0];
  return (
    <a
      href={links.formula}
      draggable="false"
      class="today-formula -mx-5 flex min-h-34 flex-1 flex-col -outline-offset-4 md:mx-0"
      onPointerDown={event => (from = [event.clientX, event.clientY])}
      onClick={event => {
        // A click from the keyboard has no place.
        if (event.detail > 0 && Math.hypot(event.clientX - from[0]!, event.clientY - from[1]!) > TAP) event.preventDefault();
      }}
    >
      {props.children}
    </a>
  );
}

/** Two ways into the course. Everything stays open, whatever is chosen. */
function Start(props: { readonly first: LessonInfo; readonly onClose: () => void }) {
  return (
    <Sheet title="Starting point" onClose={() => props.onClose()}>
      <p>The course starts with whole numbers. If you know some maths, a short test finds a later lesson to start with.</p>
      <div class="mt-5 grid gap-3">
        <a href={links.lesson(props.first)} class="button">
          Start from beginning
        </a>
        <a href={links.placement} class="button button-quiet">
          Take placement test
        </a>
      </div>
      <p class="mt-5 text-base text-muted">This course was made with AI assistance. Software checks the calculations, but mistakes are possible.</p>
    </Sheet>
  );
}
