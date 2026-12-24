import { createMemo, createSignal, For, Match, onSettled, Show, Switch, useContext } from 'solid-js';
import { Icon } from '../components/Icon.tsx';
import { LessonLoader } from '../components/LessonLoader.tsx';
import { PlayerHeader } from '../components/PlayerHeader.tsx';
import { DOUBLE_TAP } from '../components/steps/StepFrame.tsx';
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
      <Title page="Find your start" />
      <PlayerHeader closeLabel="Close the test" share={share()} />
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
                  I don’t know this yet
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
    <main class="flex-1 px-5 pt-4 pb-10">
      <h1 ref={heading} tabindex="-1" class="text-title">
        Do you know some of this already?
      </h1>
      <p class="mt-3">
        Answer a few questions, from easy to hard. The test ends at the first topic that is new to you, and suggests a lesson
        to start with.
      </p>
      <p class="mt-3">
        Not knowing is fine. If the first topic is new to you, the test is over after two or three questions. If you know a lot,
        it goes on, up to topic {props.topics}. Only the first try counts.
      </p>
      <p class="mt-3">
        Nothing gets locked: you can open every lesson at any time.
      </p>
      <div class="mt-8 grid gap-3">
        <button type="button" class="button" onClick={() => props.onStart()}>
          Start the test
        </button>
        <a href={links.home} class="button button-quiet">
          I start from the beginning
        </a>
      </div>
    </main>
  );
}

function Result(props: { readonly state: Extract<PlacementNow, { kind: 'result' }>; readonly onRestart: () => void }) {
  const { lessons } = useContext(CurriculumContext);
  const { change } = useContext(ProgressContext);
  const start = () => lessons.find(({ nodeId }) => nodeId === props.state.startNodeId);
  const isBeginning = () => start() === lessons[0];
  let heading!: HTMLHeadingElement;
  onSettled(() => heading.focus());
  return (
    <main class="flex-1 px-5 pt-4 pb-10">
      <h1 ref={heading} tabindex="-1" class="text-title">
        {isBeginning() ? 'Start at the beginning' : 'You can skip some lessons'}
      </h1>
      <Show when={props.state.passed.length > 0}>
        <h2 class="mt-6 text-xl">You know</h2>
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
              A good lesson to start with is <strong>{lesson().metadata.title}</strong>.
              <Show when={!isBeginning()}> The lessons before it stay open, in case you want to look something up.</Show>
            </p>
            <div class="mt-8 grid gap-3">
              <a
                href={links.lesson(lesson())}
                class="button"
                onClick={() => void change(saved => startAt(saved, isBeginning() ? null : lesson().nodeId, new Date()))}
              >
                Start with this lesson
              </a>
              <Show when={!isBeginning()}>
                <a
                  href={links.home}
                  class="button button-quiet"
                  onClick={() => void change(saved => startAt(saved, null, new Date()))}
                >
                  I start from the beginning
                </a>
              </Show>
              <button type="button" class="button button-quiet" onClick={() => props.onRestart()}>
                Take the test again
              </button>
            </div>
          </>
        )}
      </Show>
    </main>
  );
}
