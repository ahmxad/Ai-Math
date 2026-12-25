import { createMemo, createSignal, For, Match, onSettled, Show, Switch, useContext } from 'solid-js';
import { Icon } from '../components/Icon.tsx';
import { LessonLoader } from '../components/LessonLoader.tsx';
import { PlayerHeader } from '../components/PlayerHeader.tsx';
import { DOUBLE_TAP } from '../components/steps/StepFrame.tsx';
import { Stage } from '../components/Stage.tsx';
import { StepPlayer } from '../components/steps/StepPlayer.tsx';
import { Title } from '../components/Title.tsx';
import type { PlacementTest } from '../contracts/curriculum.ts';
import { links } from '../services/links.ts';
import { placementNow, type PlacementNow } from '../services/placement.ts';
import { startAt } from '../services/progress.ts';
import { CurriculumContext } from '../state/curriculum.ts';
import { ProgressContext } from '../state/progress.ts';
import { NotFound } from './NotFound.tsx';

/** Finds a good first lesson. Everything stays open, whatever the result. */
export function Placement() {
  const { placement } = useContext(CurriculumContext);
  return (
    <div class="mx-auto flex min-h-dvh max-w-xl flex-col">
      <Show when={placement} fallback={<main class="px-5 pt-10"><NotFound /></main>}>
        {test => <Test test={test()} />}
      </Show>
    </div>
  );
}

function Test(props: { readonly test: PlacementTest }) {
  const [answers, setAnswers] = createSignal<readonly boolean[] | null>(null);
  const now = createMemo(() => placementNow(props.test, answers() ?? []));
  const question = () => {
    const state = now();
    return answers() !== null && state.kind === 'question' ? state : false;
  };
  const result = () => {
    const state = now();
    return state.kind === 'result' && state;
  };
  const topics = () => props.test.groups.length;
  const share = () => {
    const state = now();
    return state.kind === 'result' ? 1 : props.test.groups.indexOf(state.group) / topics();
  };
  let answeredAt = -Infinity;
  const answer = (isRight: boolean) => {
    // The button of the next question stands in the same place.
    if (performance.now() - answeredAt < DOUBLE_TAP) return;
    answeredAt = performance.now();
    setAnswers(given => [...(given ?? []), isRight]);
    window.scrollTo(0, 0);
  };

  return (
    <>
      <Title page="Placement test" />
      <PlayerHeader closeLabel="Close test" share={answers() === null ? 1 : share()} />
      <Switch fallback={<Intro topics={topics()} onStart={() => setAnswers([])} />}>
        <Match when={result()}>{state => <Result state={state()} onRestart={() => setAnswers(null)} />}</Match>
        <Match when={question()} keyed>
          {({ group, question: { lessonId, stepId } }) => (
            <>
              <div class="flex flex-wrap items-center justify-between gap-x-4 px-5 pt-2">
                <p class="text-base text-muted">
                  Topic {props.test.groups.indexOf(group) + 1} of {topics()}: {group.title}
                </p>
                <button type="button" class="min-h-11 text-base font-semibold text-primary underline" onClick={() => answer(false)}>
                  I don’t know
                </button>
              </div>
              <LessonLoader id={lessonId}>
                {lesson => (
                  <StepPlayer
                    step={lesson.steps.find(({ id }) => id === stepId)!}
                    onDone={given => answer(given?.correct ?? false)}
                  />
                )}
              </LessonLoader>
            </>
          )}
        </Match>
      </Switch>
    </>
  );
}

function Intro(props: { readonly topics: number; readonly onStart: () => void }) {
  let heading!: HTMLHeadingElement;
  onSettled(() => heading.focus());
  return (
    <main class="flex-1 px-5 pb-10">
      <Stage class="-mx-5 h-[34svh] min-h-34" label="The attention formula." body={0} />
      <h1 ref={heading} tabindex="-1" class="text-title">
        Placement test
      </h1>
      <p class="mt-3">
        Answer a few questions, from easy to hard. The test ends at the first topic that is new to you and suggests a lesson to
        start with.
      </p>
      <p class="mt-3">
        There are {props.topics} topics, and only your first answer to each question counts. You can open every lesson at any
        time, whatever the result.
      </p>
      <div class="mt-8 grid gap-3">
        <button type="button" class="button" onClick={() => props.onStart()}>
          Start test
        </button>
        <a href={links.home} class="button button-quiet">
          Skip test
        </a>
      </div>
    </main>
  );
}

function Result(props: { readonly state: Extract<PlacementNow, { kind: 'result' }>; readonly onRestart: () => void }) {
  const { lessons, units } = useContext(CurriculumContext);
  const { change } = useContext(ProgressContext);
  const start = () => lessons.find(({ nodeId }) => nodeId === props.state.startNodeId);
  const isBeginning = () => start() === lessons[0];
  let heading!: HTMLHeadingElement;
  onSettled(() => heading.focus());
  return (
    <main class="flex-1 px-5 pb-10">
      <Stage class="-mx-5 h-[34svh] min-h-34" label="The attention formula." body={Math.max(0, units.findIndex(({ unit }) => unit.id === start()?.unitId))} />
      <h1 ref={heading} tabindex="-1" class="text-title">
        Test result
      </h1>
      <Show when={props.state.passed.length > 0}>
        <h2 class="mt-6 text-xl">Topics you know</h2>
        <ul class="mt-2 grid gap-2">
          <For each={props.state.passed}>
            {({ title }) => (
              <li class="flex gap-3">
                <span class="mt-0.5 text-right-ink">
                  <Icon name="check" />
                </span>
                {title}
              </li>
            )}
          </For>
        </ul>
      </Show>
      <Show when={start()}>
        {lesson => (
          <>
            <p class="mt-6">
              Suggested {isBeginning() ? 'first lesson' : 'lesson'}: <strong>{lesson().metadata.title}</strong>
              <Show when={!isBeginning()}>. The earlier lessons are optional.</Show>
            </p>
            <div class="mt-8 grid gap-3">
              <a
                href={links.lesson(lesson())}
                class="button"
                onClick={() => void change(saved => startAt(saved, isBeginning() ? null : lesson().nodeId, new Date()))}
              >
                Start lesson
              </a>
              <Show when={!isBeginning()}>
                <a
                  href={links.home}
                  class="button button-quiet"
                  onClick={() => void change(saved => startAt(saved, null, new Date()))}
                >
                  Start from beginning
                </a>
              </Show>
              <button type="button" class="button button-quiet" onClick={() => props.onRestart()}>
                Repeat test
              </button>
            </div>
          </>
        )}
      </Show>
    </main>
  );
}
