import { createEffect, createMemo, For, Show, useContext } from 'solid-js';
import { Stage } from '../components/Stage.tsx';
import { Title } from '../components/Title.tsx';
import { nextLesson } from '../services/journey.ts';
import { links } from '../services/links.ts';
import { dueReviews } from '../services/reviews.ts';
import { CurriculumContext } from '../state/curriculum.ts';
import { ProgressContext } from '../state/progress.ts';
import { stage } from '../world/stage.ts';

export function Practice() {
  const curriculum = useContext(CurriculumContext);
  const { lessons, placement } = curriculum;
  const { progress } = useContext(ProgressContext);
  const due = createMemo(() => dueReviews(progress(), lessons, new Date()).map(({ lesson }) => lesson));
  createEffect(due, lessons => {
    stage.mark(lessons.map(({ id }) => id));
    return () => stage.mark([]);
  });
  return (
    <>
      <Title page="Practice" />
      <h1 class="text-title">Practice</h1>
      <Stage class="-mx-5 h-[24svh] min-h-32" label="The attention formula. The lessons that are due for review are highlighted." body={0} />
      <section class="card mt-2 p-5">
        <div class="flex items-baseline justify-between gap-3">
          <h2 class="text-xl">Review</h2>
          <Show when={due().length > 0}>
            <p class="text-base text-muted">
              {due().length} {due().length === 1 ? 'question' : 'questions'} due
            </p>
          </Show>
        </div>
        <Show
          when={due().length > 0}
          fallback={
            <>
              <p class="mt-1 text-muted">No questions are due. Questions from finished lessons return after a few days to help you remember them.</p>
              <Show when={nextLesson(progress(), curriculum)}>
                {next => (
                  <a href={links.lesson(next())} class="button mt-4 w-full">
                    Start next lesson
                  </a>
                )}
              </Show>
            </>
          }
        >
          <ul class="mt-3 divide-y divide-line border-y border-line">
            <For each={due()}>{lesson => <li class="py-2.5 leading-snug">{lesson.metadata.title}</li>}</For>
          </ul>
          <a href={links.review} class="button mt-5 w-full">
            Start review
          </a>
        </Show>
      </section>
      <Show when={placement}>
        <section class="card mt-3 p-5">
          <h2 class="text-xl">Placement test</h2>
          <p class="mt-1 text-muted">Answer a few questions to find the right lesson to start with.</p>
          <a href={links.placement} class="button button-quiet mt-4 w-full">
            Start test
          </a>
        </section>
      </Show>
    </>
  );
}
