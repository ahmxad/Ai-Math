import { createEffect, createMemo, Show, useContext } from 'solid-js';
import { Row } from '../components/Row.tsx';
import { Stage } from '../components/Stage.tsx';
import { Title } from '../components/Title.tsx';
import { nextLesson } from '../services/journey.ts';
import { links } from '../services/links.ts';
import { mistakesOf } from '../services/progress.ts';
import { dueReviews, nextReviewAt, onDay } from '../services/reviews.ts';
import { CurriculumContext } from '../state/curriculum.ts';
import { ProgressContext } from '../state/progress.ts';
import { stage } from '../world/stage.ts';

/** One round of questions. The glass shows where in the formula they come from. */
export function Practice() {
  const curriculum = useContext(CurriculumContext);
  const { lessons, placement } = curriculum;
  const { progress } = useContext(ProgressContext);
  const due = createMemo(() => dueReviews(progress(), lessons, new Date()).map(({ lesson }) => lesson));
  const mistakes = () => mistakesOf(progress(), lessons).length;
  const back = () => nextReviewAt(progress(), lessons);
  createEffect(due, own => {
    stage.mark(own.map(({ id }) => id));
    return () => stage.mark([]);
  });
  return (
    <>
      <Title page="Practice" />
      <div class="first-screen">
        <Stage class="-mx-5 min-h-34 flex-1" label="The attention formula. The parts that your next questions come from are highlighted." body={0} />
        <h1 class="text-title">{due().length > 0 ? `${due().length} ${due().length === 1 ? 'question' : 'questions'} due` : 'No questions due'}</h1>
        <p class="mt-1 text-base text-muted">
          <Show when={due().length > 0} fallback={back() ? `The next question is due on ${onDay(back()!)}.` : 'Questions from finished lessons return after a few days to help you remember them.'}>
            From: {due().map(({ metadata }) => metadata.title).join(', ')}
          </Show>
        </p>
        <Show
          when={due().length > 0}
          fallback={
            <Show when={nextLesson(progress(), curriculum)}>
              {next => (
                <a href={links.lesson(next())} class="button mt-5 w-full flex-col gap-0 leading-snug">
                  Continue course
                  <span class="text-base font-normal">{next().metadata.title}</span>
                </a>
              )}
            </Show>
          }
        >
          <a href={links.review} class="button mt-5 w-full">
            Start review
          </a>
        </Show>
        <ul class="mt-4 divide-y divide-line">
          <Row href={links.mistakes} name="My mistakes" icon="mistake">
            {mistakes() === 0 ? 'No questions to repeat' : `${mistakes()} ${mistakes() === 1 ? 'question' : 'questions'} to repeat`}
          </Row>
          <Show when={placement}>
            <Row href={links.placement} name="Placement test" icon="skipped">
              Find a lesson to start with
            </Row>
          </Show>
        </ul>
      </div>
    </>
  );
}
