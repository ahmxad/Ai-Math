import { createMemo, createSignal, For, onSettled, Show, useContext } from 'solid-js';
import { LessonLoader } from '../components/LessonLoader.tsx';
import { PlayerHeader } from '../components/PlayerHeader.tsx';
import { StepPlayer } from '../components/steps/StepPlayer.tsx';
import { Title } from '../components/Title.tsx';
import type { LessonInfo } from '../services/content.ts';
import { links } from '../services/links.ts';
import { cardOf, dueReviews, nextReviewAt, recordReview, reviewStep, ROUND } from '../services/reviews.ts';
import { earnBadges } from '../services/rewards.ts';
import { CurriculumContext } from '../state/curriculum.ts';
import { ProgressContext } from '../state/progress.ts';

interface Answered {
  readonly lesson: LessonInfo;
  readonly isRight: boolean;
}

/** A short round of questions from finished lessons. */
export function Review() {
  const { lessons, badges } = useContext(CurriculumContext);
  const { progress, change } = useContext(ProgressContext);
  const openedAt = new Date();
  const [answered, setAnswered] = createSignal<readonly Answered[]>([]);
  // An answer moves its lesson to a later day, so the first one that is due is always the next question.
  const due = createMemo(() => dueReviews(progress(), lessons, openedAt).slice(0, ROUND - answered().length));
  const current = createMemo(() => due()[0]?.lesson);
  const total = () => answered().length + due().length;

  const done = (lesson: LessonInfo, isRight: boolean) => {
    const now = new Date();
    void change(saved => earnBadges(recordReview(saved, lesson, isRight, now), badges, lessons, now));
    setAnswered(before => [...before, { lesson, isRight }]);
    window.scrollTo(0, 0);
  };

  return (
    <div class="mx-auto flex min-h-dvh max-w-xl flex-col">
      <Title page="Repeat" />
      <PlayerHeader closeLabel="Close the round" share={total() === 0 ? 1 : answered().length / total()} />
      <Show when={current()} keyed fallback={<Outcome answered={answered()} />}>
        {lesson => (
          <>
            <p class="px-5 pt-2 text-base text-muted">
              Question {answered().length + 1} of {total()}, from “{lesson.metadata.title}”
            </p>
            <LessonLoader id={lesson.id}>
              {loaded => (
                <StepPlayer
                  step={reviewStep(loaded, cardOf(progress(), lesson)!)}
                  onDone={result => done(lesson, result?.correct ?? true)}
                />
              )}
            </LessonLoader>
          </>
        )}
      </Show>
    </div>
  );
}

/** The end of a round, or what to say when there is nothing to repeat. */
function Outcome(props: { readonly answered: readonly Answered[] }) {
  const { lessons } = useContext(CurriculumContext);
  const { progress } = useContext(ProgressContext);
  const next = () => nextReviewAt(progress(), lessons);
  const missed = () => props.answered.filter(({ isRight }) => !isRight);
  let heading!: HTMLHeadingElement;
  onSettled(() => heading.focus());
  const when = () => {
    const at = next();
    if (at === null) return 'When you have finished a lesson, one of its questions comes back here after a few days.';
    if (new Date(at) <= new Date()) return 'There are more questions, whenever you like.';
    return `The next question comes back on ${new Date(at).toLocaleDateString('en', { day: 'numeric', month: 'long' })}.`;
  };
  return (
    <main class="flex-1 px-5 pt-4 pb-10">
      <h1 ref={heading} tabindex="-1" class="text-title">
        {props.answered.length > 0 ? 'Round finished' : 'Nothing to repeat now'}
      </h1>
      <Show when={props.answered.length > 0}>
        <p class="mt-2">
          {props.answered.length - missed().length} of {props.answered.length} right on the first try.
        </p>
      </Show>
      <p class="mt-2 text-muted">{when()}</p>
      <Show when={missed().length > 0}>
        <h2 class="mt-8 text-xl">Worth another look</h2>
        <ul class="mt-3 grid gap-3">
          <For each={missed()}>
            {({ lesson }) => (
              <li>
                <a href={links.lesson(lesson)} class="button button-quiet">
                  {lesson.metadata.title}
                </a>
              </li>
            )}
          </For>
        </ul>
      </Show>
      <a href={links.home} class="button mt-8">
        Back to the lessons
      </a>
    </main>
  );
}
