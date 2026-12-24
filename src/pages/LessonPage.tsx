import { useParams } from '@solidjs/router';
import { createMemo, createSignal, For, onSettled, Show, useContext } from 'solid-js';
import { Icon } from '../components/Icon.tsx';
import { LessonLoader } from '../components/LessonLoader.tsx';
import { PlayerHeader } from '../components/PlayerHeader.tsx';
import { ProgressCurve } from '../components/ProgressCurve.tsx';
import { RichText } from '../components/RichText.tsx';
import { StepPlayer } from '../components/steps/StepPlayer.tsx';
import { Title } from '../components/Title.tsx';
import type { Lesson } from '../contracts/curriculum.ts';
import { doneIn, nextLesson } from '../services/journey.ts';
import { lessonSlug, links } from '../services/links.ts';
import { finishLesson, recordAnswer, resumeIndex, type StepResult } from '../services/progress.ts';
import { earnBadges, rewardsOf } from '../services/rewards.ts';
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
      {found => <LessonLoader id={found.id}>{lesson => <Player lesson={lesson} />}</LessonLoader>}
    </Show>
  );
}

function Player(props: { readonly lesson: Lesson }) {
  const { badges, lessons } = useContext(CurriculumContext);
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
      void change(saved => earnBadges(finishLesson(saved, lesson, now), badges, lessons, now));
      // Browsers may delete saved data when space is short. Asking is allowed to fail.
      void navigator.storage?.persist?.();
    }
    setMoved(index() + 1);
    window.scrollTo(0, 0);
  };

  return (
    <div class="mx-auto flex min-h-dvh max-w-xl flex-col">
      <Title page={props.lesson.metadata.title} />
      <PlayerHeader closeLabel="Close the lesson" share={index() / total()}>
        <Show when={index() < total()}>
          <span class="pr-2 text-base text-muted tabular-nums">
            <span class="sr-only">Step </span>
            {index() + 1}
            <span aria-hidden="true"> / </span>
            <span class="sr-only"> of </span>
            {total()}
          </span>
        </Show>
      </PlayerHeader>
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
  const { lessons, badges } = useContext(CurriculumContext);
  const { progress } = useContext(ProgressContext);
  const next = () => nextLesson(progress(), lessons);
  const rewards = () => rewardsOf(progress(), props.lesson, badges);
  const answers = () =>
    progress().attempts.findLast(({ lessonId, finishedAt }) => lessonId === props.lesson.id && finishedAt)?.answers ?? [];
  let heading!: HTMLHeadingElement;
  onSettled(() => heading.focus());
  return (
    <main class="flex-1 px-5 pt-4 pb-10">
      <ProgressCurve share={doneIn(progress(), { lessons }) / lessons.length} />
      <h1 ref={heading} tabindex="-1" class="mt-4 text-title">
        Lesson finished
      </h1>
      <Show when={answers().length > 0}>
        <p class="mt-1 text-muted">
          {answers().filter(({ correct }) => correct).length} of {answers().length} right on the first try.
        </p>
      </Show>
      <Show when={rewards().points > 0}>
        <p class="mt-1">
          <a href={links.progress} class="font-semibold text-primary underline">
            {rewards().points} points
          </a>
        </p>
      </Show>
      <For each={rewards().badges}>
        {badge => (
          <p class="mt-3 flex gap-3 rounded-card bg-right-soft p-5">
            <span class="mt-0.5 text-right-ink">
              <Icon name="check" />
            </span>
            <span>
              <strong>New badge: {badge.title}.</strong> {badge.description}
            </span>
          </p>
        )}
      </For>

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
