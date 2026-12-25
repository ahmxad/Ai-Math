import { createMemo, createSignal, Errored, For, Loading, Show, useContext } from 'solid-js';
import { RichText } from '../components/RichText.tsx';
import { Stage } from '../components/Stage.tsx';
import { Title } from '../components/Title.tsx';
import type { Mistake } from '../contracts/progress.ts';
import type { LessonInfo } from '../services/content.ts';
import { lessonSlug, links } from '../services/links.ts';
import { mistakesOf } from '../services/progress.ts';
import { ROUND } from '../services/reviews.ts';
import { CurriculumContext } from '../state/curriculum.ts';
import { ProgressContext } from '../state/progress.ts';

/** Every entry reads its lesson, so a long notebook opens in pieces. */
const PAGE = 10;

/** The notebook: what was wrong, why, and a fresh try. */
export function Mistakes() {
  const { lessons } = useContext(CurriculumContext);
  const { progress } = useContext(ProgressContext);
  const all = createMemo(() => mistakesOf(progress(), lessons));
  const [shown, setShown] = createSignal(PAGE);
  return (
    <>
      <Title page="My mistakes" />
      <h1 class="text-title">My mistakes</h1>
      <Show
        when={all().length > 0}
        fallback={
          <>
            <Stage class="-mx-5 h-[34svh] min-h-34" label="The attention formula." body={0} />
            <p class="mt-2">There are no mistakes to repeat. Questions that you answer wrong at first will appear here.</p>
            <a href={links.practice} class="button mt-6">
              Go to Practice
            </a>
          </>
        }
      >
        <p class="mt-2 text-muted">A question leaves this list when your first answer to it is correct.</p>
        <a href={links.repeat} class="button mt-5">
          Repeat {all().length === 1 ? 'this question' : `${Math.min(ROUND, all().length)} questions`}
        </a>
        <ol class="mt-6 divide-y divide-line border-t border-line">
          <For each={all().slice(0, shown())} keyed={({ mistake }) => `${mistake.lessonId} ${mistake.stepId}`}>
            {entry => <Entry lesson={entry().lesson} mistake={entry().mistake} />}
          </For>
        </ol>
        <Show when={all().length > shown()}>
          <button type="button" class="button button-quiet mt-4" onClick={() => setShown(count => count + PAGE)}>
            Show more
          </button>
        </Show>
      </Show>
    </>
  );
}

function Entry(props: { readonly lesson: LessonInfo; readonly mistake: Mistake }) {
  return (
    <li class="py-4">
      <p class="text-base text-muted">{props.lesson.metadata.title}</p>
      <Errored fallback={<p class="mt-1">The question could not be loaded.</p>}>
        <Loading fallback={<p class="mt-1 text-muted">Loading question…</p>}>
          <Question {...props} />
        </Loading>
      </Errored>
      <Show when={props.mistake.said}>
        {said => (
          <p class="mt-2 text-base">
            Your answer: <RichText text={said()} />
          </p>
        )}
      </Show>
      <Show when={props.mistake.why}>
        {why => (
          <p class="mt-1 text-base text-hint-ink">
            <RichText text={why()} />
          </p>
        )}
      </Show>
      <a href={`${links.repeat}?lesson=${lessonSlug(props.lesson)}&step=${props.mistake.stepId}`} class="mt-1 inline-flex min-h-11 items-center font-semibold text-primary">
        Try again<span class="sr-only">: {props.lesson.metadata.title}</span>
      </a>
    </li>
  );
}

function Question(props: { readonly lesson: LessonInfo; readonly mistake: Mistake }) {
  const { loadLesson } = useContext(CurriculumContext);
  const lesson = createMemo(() => loadLesson(props.lesson.id));
  return (
    <h2 class="mt-0.5 text-lg">
      <RichText text={lesson().steps.find(({ id }) => id === props.mistake.stepId)?.prompt ?? props.lesson.metadata.title} />
    </h2>
  );
}
