import { useParams } from '@solidjs/router';
import { createEffect, createMemo, For, Show, useContext } from 'solid-js';
import { Icon } from '../components/Icon.tsx';
import { Stage } from '../components/Stage.tsx';
import { Title } from '../components/Title.tsx';
import type { LessonInfo } from '../services/content.ts';
import { isDone, nextLesson, pathTo } from '../services/journey.ts';
import { lessonSlug, links } from '../services/links.ts';
import { CurriculumContext } from '../state/curriculum.ts';
import { ProgressContext } from '../state/progress.ts';
import { stage } from '../world/stage.ts';
import { NotFound } from './NotFound.tsx';

/** One idea, what it is based on, and what it leads to. A tap moves to the next idea. */
export function IdeaMap() {
  const params = useParams();
  const curriculum = useContext(CurriculumContext);
  const { progress } = useContext(ProgressContext);
  const idea = () =>
    params.lesson ? curriculum.lessons.find(lesson => lessonSlug(lesson) === params.lesson) : (nextLesson(progress(), curriculum) ?? curriculum.lessons.at(-1));
  return (
    <Show when={idea()} keyed fallback={<NotFound />}>
      {found => <OneIdea idea={found} />}
    </Show>
  );
}

function OneIdea(props: { readonly idea: LessonInfo }) {
  const curriculum = useContext(CurriculumContext);
  const { lessons, map, units } = curriculum;
  const { progress } = useContext(ProgressContext);
  const below = () => lessons.filter(({ id }) => map.needs[props.idea.id]?.includes(id));
  const above = () => lessons.filter(({ id }) => map.needs[id]?.includes(props.idea.id));
  /** Everything it rests on, near and far. */
  const all = createMemo(() => pathTo(props.idea.id, curriculum).filter(lesson => lesson !== props.idea));
  const gap = () => all().find(lesson => !isDone(progress(), lesson));
  createEffect(
    () => [props.idea, ...all()].map(({ id }) => id),
    ids => {
      stage.mark(ids);
      return () => stage.mark([]);
    },
  );
  const part = () => map.parts.find(({ lessonIds }) => lessonIds.includes(props.idea.id));
  return (
    <>
      <Title page={`Map: ${props.idea.metadata.title}`} />
      <Stage
        class="-mx-5 h-[26svh] min-h-34"
        label={`The attention formula. “${props.idea.metadata.title}” and the ${all().length} lessons it is based on are highlighted.`}
        body={Math.max(0, units.findIndex(({ unit }) => unit.id === props.idea.unitId))}
      />
      <section class="card p-5 text-center">
        <p class="text-base text-muted">{part()?.title}</p>
        <h1 class="text-2xl">{props.idea.metadata.title}</h1>
        <p class="mt-1 text-base">{props.idea.metadata.summary}</p>
        <Show when={part()}>
          {own => (
            <a href={links.about(own(), props.idea)} class="button mt-4 w-full">
              Open lesson
            </a>
          )}
        </Show>
      </section>
      <Line />
      <Ideas title="Based on" lessons={below()} empty="This lesson needs no other lesson." />
      <Line />
      <Ideas title="Leads to" lessons={above()} empty="No other lesson is based on this one." />
      <Show when={gap()}>
        {first => (
          <p class="mt-5 text-base text-muted">
            If this lesson is difficult, start with the first one that you have not finished:{' '}
            <a href={links.idea(first())} class="font-semibold text-primary underline">
              {first().metadata.title}
            </a>
            .
          </p>
        )}
      </Show>
    </>
  );
}

function Line() {
  return <span class="mx-auto h-5 w-px bg-edge" aria-hidden="true" />;
}

function Ideas(props: { readonly title: string; readonly lessons: readonly LessonInfo[]; readonly empty: string }) {
  const { progress } = useContext(ProgressContext);
  return (
    <section>
      <h2 class="mb-2 text-center text-base text-muted">{props.title}</h2>
      <Show when={props.lessons.length > 0} fallback={<p class="text-center text-base">{props.empty}</p>}>
        <ul class="flex flex-wrap justify-center gap-2">
          <For each={props.lessons}>
            {lesson => (
              <li>
                <a href={links.idea(lesson)} class="token gap-2 text-center text-base leading-snug">
                  <Show when={isDone(progress(), lesson)}>
                    <span class="text-right-ink">
                      <Icon name="check" />
                      <span class="sr-only">Finished. </span>
                    </span>
                  </Show>
                  {lesson.metadata.title}
                </a>
              </li>
            )}
          </For>
        </ul>
      </Show>
    </section>
  );
}
