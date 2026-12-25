import { createMemo, For, Show, useContext } from 'solid-js';
import { LevelSign } from '../components/LevelSign.tsx';
import { Row } from '../components/Row.tsx';
import { Title } from '../components/Title.tsx';
import type { CurriculumUnit } from '../services/content.ts';
import { doneIn, nextLesson } from '../services/journey.ts';
import { links } from '../services/links.ts';
import { mistakesOf } from '../services/progress.ts';
import { dueReviews, nextReviewAt, onDay, ROUND } from '../services/reviews.ts';
import { CurriculumContext } from '../state/curriculum.ts';
import { ProgressContext } from '../state/progress.ts';

/** First the questions that are due, then those that the learner chooses. */
export function Practice() {
  const curriculum = useContext(CurriculumContext);
  const { lessons, placement, units } = curriculum;
  const { progress } = useContext(ProgressContext);
  const due = createMemo(() => dueReviews(progress(), lessons, new Date()).map(({ lesson }) => lesson));
  const mistakes = () => mistakesOf(progress(), lessons).length;
  const back = () => nextReviewAt(progress(), lessons);
  return (
    <>
      <Title page="Practice" />
      <div class="columns-two">
        <div>
          <h1 class="text-title">{due().length > 0 ? `${due().length} ${due().length === 1 ? 'question' : 'questions'} due` : 'No reviews due'}</h1>
          <p class="mt-1 text-base text-muted">
            <Show
              when={due().length > 0}
              fallback={
                back() ? `The next review is on ${onDay(back()!)}.` : 'Questions from finished lessons return after a few days to help you remember them.'
              }
            >
              From:{' '}
              {due()
                .map(({ metadata }) => metadata.title)
                .join(', ')}
            </Show>
          </p>
          <Show
            when={due().length > 0}
            fallback={
              <Show when={mistakes() > 0}>
                <a href={links.repeat} class="button mt-5 w-full">
                  Repeat {mistakes() === 1 ? 'one mistake' : `${Math.min(ROUND, mistakes())} mistakes`}
                </a>
              </Show>
            }
          >
            <a href={links.review} class="button mt-5 w-full">
              Start review
            </a>
          </Show>
          <ul class="mt-4 divide-y divide-line">
            <Row href={links.mistakes} name="My mistakes" icon="mistake">
              {mistakes() === 0
                ? 'No questions to repeat'
                : `${mistakes()} ${mistakes() === 1 ? 'question that you answered wrong' : 'questions that you answered wrong'}`}
            </Row>
            <Show when={nextLesson(progress(), curriculum)}>
              {next => (
                <Row href={links.lesson(next())} name="Continue course" icon="course">
                  {next().metadata.title}
                </Row>
              )}
            </Show>
            <Show when={placement}>
              <Row href={links.placement} name="Placement test" icon="skipped">
                Find a lesson to start with
              </Row>
            </Show>
          </ul>
        </div>
        <section>
          <h2 class="mt-6 text-xl lg:mt-2">Practice by topic</h2>
          <p class="mt-1 text-base text-muted">Five questions about one unit of the course.</p>
          <div class="mt-2 divide-y divide-line">
            <For each={units}>{(level, index) => <Topics level={level} index={index()} />}</For>
          </div>
        </section>
      </div>
    </>
  );
}

/** The units of a level. Each one can be practised, also before its lessons. */
function Topics(props: { readonly level: CurriculumUnit; readonly index: number }) {
  const { lessons, map } = useContext(CurriculumContext);
  const { progress } = useContext(ProgressContext);
  const parts = () => map.parts.filter(({ unitId }) => unitId === props.level.unit.id);
  return (
    <details class="group">
      <summary class="flex min-h-14 cursor-pointer items-center gap-4 py-1.5">
        <LevelSign unitId={props.level.unit.id} index={props.index} isOn={doneIn(progress(), props.level) > 0} />
        <span class="flex-1">{props.level.unit.metadata.title}</span>
        <span class="text-2xl text-muted group-open:rotate-45" aria-hidden="true">
          +
        </span>
      </summary>
      <ul class="pb-3 pl-2">
        <For each={parts()}>
          {part => (
            <Row href={links.topic(part)} name={part.title}>
              {doneIn(progress(), { lessons: lessons.filter(({ id }) => part.lessonIds.includes(id)) })} of {part.lessonIds.length} lessons finished
            </Row>
          )}
        </For>
      </ul>
    </details>
  );
}
