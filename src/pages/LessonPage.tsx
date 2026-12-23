import { useParams } from '@solidjs/router';
import { createMemo, createSignal, Errored, For, Loading, onSettled, Show, useContext } from 'solid-js';
import { Icon } from '../components/Icon.tsx';
import { ProgressCurve } from '../components/ProgressCurve.tsx';
import { RichText } from '../components/RichText.tsx';
import { SaveNotice } from '../components/SaveNotice.tsx';
import { StepPlayer } from '../components/steps/StepPlayer.tsx';
import { Title } from '../components/Title.tsx';
import type { Lesson } from '../contracts/curriculum.ts';
import { lessonSlug, links } from '../services/links.ts';
import type { LessonInfo } from '../services/content.ts';
import { finishLesson, recordAnswer, resumeIndex, type StepResult } from '../services/progress.ts';
import { CurriculumContext } from '../state/curriculum.ts';
import { ProgressContext } from '../state/progress.ts';
import { NotFound } from './NotFound.tsx';

export function LessonPage() {
  const params = useParams();
  const { lessons } = useContext(CurriculumContext);
  const info = () => lessons.find(candidate => lessonSlug(candidate) === params.id);
  return (
    <Show
      when={info()}
      keyed
      fallback={
        <main class="mx-auto max-w-xl px-5 pt-10">
          <NotFound />
        </main>
      }
    >
      {found => (
        <Errored fallback={(_, retry) => <Unavailable onRetry={retry} />}>
          <Loading fallback={<p class="p-10 text-center text-muted">Opening the lesson…</p>}>
            <LoadedLesson info={found} />
          </Loading>
        </Errored>
      )}
    </Show>
  );
}

function LoadedLesson(props: { readonly info: LessonInfo }) {
  const { loadLesson } = useContext(CurriculumContext);
  const lesson = createMemo(() => loadLesson(props.info.id));
  return <Player lesson={lesson()} />;
}

function Unavailable(props: { readonly onRetry: () => void }) {
  return (
    <main class="mx-auto max-w-xl px-5 pt-10">
      <h1 class="text-[2rem]">This lesson is not on your device yet</h1>
      <p class="mt-2">
        It could not be loaded just now. Your progress is safe. Connect to the internet once, and every lesson will work
        without it afterwards.
      </p>
      <div class="mt-8 grid gap-3">
        <button type="button" class="button" onClick={() => props.onRetry()}>
          Try again
        </button>
        <a href={links.home} class="button button-quiet">
          All lessons
        </a>
      </div>
    </main>
  );
}

function Player(props: { readonly lesson: Lesson }) {
  const { progress, change } = useContext(ProgressContext);
  /** Null until the learner moves: then the saved progress decides where to start. */
  const [moved, setMoved] = createSignal<number | null>(null);
  const index = createMemo(() => moved() ?? resumeIndex(progress(), props.lesson));
  const total = () => props.lesson.steps.length;

  const done = (result: StepResult | null) => {
    const { lesson } = props;
    const now = new Date();
    if (result) void change(saved => recordAnswer(saved, lesson, result, now));
    if (index() === total() - 1) {
      void change(saved => finishLesson(saved, lesson, now));
      // Browsers may delete saved data when space is short. Asking is allowed to fail.
      void navigator.storage?.persist?.();
    }
    setMoved(index() + 1);
    window.scrollTo(0, 0);
  };

  return (
    <div class="mx-auto flex min-h-dvh max-w-xl flex-col">
      <Title page={props.lesson.metadata.title} />
      <header class="sticky top-0 z-10 bg-ground pt-[env(safe-area-inset-top)]">
        <div class="flex h-16 items-center gap-3 px-3">
          <a href={links.home} class="icon-button" aria-label="Close the lesson">
            <Icon name="close" />
          </a>
          <div class="h-2.5 flex-1 overflow-hidden rounded-full bg-line" aria-hidden="true">
            <div
              class="h-full rounded-full bg-primary transition-[width] duration-300"
              style={{ width: `${(index() / total()) * 100}%` }}
            />
          </div>
          <Show when={index() < total()}>
            <span class="pr-2 text-base text-muted tabular-nums">
              <span class="sr-only">Step </span>
              {index() + 1}
              <span aria-hidden="true"> / </span>
              <span class="sr-only"> of </span>
              {total()}
            </span>
          </Show>
        </div>
        <SaveNotice />
      </header>
      <Show
        when={props.lesson.steps[index()]}
        keyed
        fallback={<Finale lesson={props.lesson} onRestart={() => setMoved(0)} />}
      >
        {step => (
          <StepPlayer step={step} onDone={done} onBack={index() > 0 ? () => setMoved(index() - 1) : undefined} />
        )}
      </Show>
    </div>
  );
}

/** The end of a lesson: what the learner can do now, and where AI uses it. */
function Finale(props: { readonly lesson: Lesson; readonly onRestart: () => void }) {
  const { lessons } = useContext(CurriculumContext);
  const { progress } = useContext(ProgressContext);
  const isDone = (lesson: LessonInfo) => progress().nodes[lesson.nodeId]?.status === 'completed';
  const next = () => lessons.find(lesson => !isDone(lesson));
  const answers = () =>
    progress().attempts.findLast(({ lessonId, finishedAt }) => lessonId === props.lesson.id && finishedAt)?.answers ?? [];
  let heading!: HTMLHeadingElement;
  onSettled(() => heading.focus());
  return (
    <main class="flex-1 px-5 pt-4 pb-10">
      <ProgressCurve share={lessons.filter(isDone).length / lessons.length} />
      <h1 ref={heading} tabindex="-1" class="mt-4 text-[2rem]">
        Lesson finished
      </h1>
      <Show when={answers().length > 0}>
        <p class="mt-1 text-muted">
          {answers().filter(({ correct }) => correct).length} of {answers().length} right on the first try.
        </p>
      </Show>

      <h2 class="mt-8 text-xl">You can now</h2>
      <ul class="mt-2 grid gap-2">
        <For each={props.lesson.objectives}>
          {objective => (
            <li class="flex gap-3">
              <span class="mt-0.5 text-right-ink">
                <Icon name="check" />
              </span>
              <span>
                <RichText text={objective.statement} />
              </span>
            </li>
          )}
        </For>
      </ul>

      <h2 class="mt-8 text-xl">Where AI uses this</h2>
      <For each={props.lesson.aiApplications}>
        {application => (
          <section class="card mt-3 p-5">
            <h3 class="text-lg">
              <RichText text={application.title} />
            </h3>
            <p class="mt-1">
              <RichText text={application.explanation} />
            </p>
            <p class="mt-3 border-l-4 border-ball pl-4">
              <strong>For example:</strong> <RichText text={application.example} />
            </p>
          </section>
        )}
      </For>

      <div class="mt-8 grid gap-3">
        <Show when={next()} fallback={<a href={links.home} class="button">Back to all lessons</a>}>
          {lesson => (
            <a href={links.lesson(lesson())} class="button">
              Next: {lesson().metadata.title}
            </a>
          )}
        </Show>
        <button type="button" class="button button-quiet" onClick={() => props.onRestart()}>
          Practise this lesson again
        </button>
        <Show when={next()}>
          <a href={links.home} class="button text-primary bg-transparent">
            All lessons
          </a>
        </Show>
      </div>
    </main>
  );
}
