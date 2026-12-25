import { useParams } from '@solidjs/router';
import { createMemo, For, Show, useContext } from 'solid-js';
import { Icon } from '../components/Icon.tsx';
import { Title } from '../components/Title.tsx';
import type { LessonInfo } from '../services/content.ts';
import { isDone, nextLesson, pathTo } from '../services/journey.ts';
import { lessonSlug, links } from '../services/links.ts';
import { CurriculumContext } from '../state/curriculum.ts';
import { ProgressContext } from '../state/progress.ts';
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
  const { lessons, map } = curriculum;
  const { progress } = useContext(ProgressContext);
  const below = () => lessons.filter(({ id }) => map.needs[props.idea.id]?.includes(id));
  const above = () => lessons.filter(({ id }) => map.needs[id]?.includes(props.idea.id));
  /** Everything it rests on, near and far. */
  const all = createMemo(() => pathTo(props.idea.id, curriculum).filter(lesson => lesson !== props.idea));
  const gap = () => all().find(lesson => !isDone(progress(), lesson));
  const part = () => map.parts.find(({ lessonIds }) => lessonIds.includes(props.idea.id));
  return (
    <>
      <Title page={`Map: ${props.idea.metadata.title}`} />
      <div class="idea-map">
        <section class="card p-5 text-center lg:p-8">
          <p class="text-base text-muted">{part()?.title === props.idea.metadata.title ? 'Lesson' : part()?.title}</p>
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
      </div>
      <Show when={gap()}>
        {first => (
          <div class="mt-5 text-center text-base text-muted">
            <p>If this lesson is difficult, start with the first one that you have not finished:</p>
            <a href={links.idea(first())} class="inline-flex min-h-11 items-center font-semibold text-primary underline">
              {first().metadata.title}
            </a>
          </div>
        )}
      </Show>
    </>
  );
}

function Line() {
  return <span class="idea-line" aria-hidden="true" />;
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
