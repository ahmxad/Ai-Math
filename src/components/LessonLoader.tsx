import { createMemo, Errored, Loading, onSettled, Show, useContext } from 'solid-js';
import { dynamic, type JSX } from '@solidjs/web';
import type { Lesson, LessonId } from '../contracts/curriculum.ts';
import { links } from '../services/links.ts';
import { CurriculumContext } from '../state/curriculum.ts';

/** Reads a lesson and hands it on. Says so while that takes time, and when it is not on this device. */
export function LessonLoader(props: {
  readonly id: LessonId;
  /** On a page inside the frame, which is a `main` already. */
  readonly isInMain?: boolean;
  readonly children: (lesson: Lesson) => JSX.Element;
}) {
  return (
    <Errored
      fallback={(_, retry) => (
        <Show when={props.isInMain} fallback={<main><Unavailable onRetry={retry} /></main>}>
          <Unavailable isInMain onRetry={retry} />
        </Show>
      )}
    >
      <Loading fallback={<p class="p-10 text-center text-muted">Loading lesson…</p>}>
        <Loaded id={props.id}>{props.children}</Loaded>
      </Loading>
    </Errored>
  );
}

function Loaded(props: { readonly id: LessonId; readonly children: (lesson: Lesson) => JSX.Element }) {
  const { loadLesson } = useContext(CurriculumContext);
  const lesson = createMemo(() => loadLesson(props.id));
  return <>{props.children(lesson())}</>;
}

function Unavailable(props: { readonly isInMain?: boolean; readonly onRetry: () => void }) {
  // Inside the frame, the page has its own title.
  const Heading = dynamic(() => (props.isInMain ? 'h2' : 'h1'));
  let heading!: HTMLHeadingElement;
  onSettled(() => heading.focus());
  return (
    <div class="mx-auto max-w-xl px-5 pt-10">
      <Heading ref={(element: HTMLHeadingElement) => (heading = element)} tabindex="-1" class="text-title">
        Lesson not available
      </Heading>
      <p class="mt-2">
        The lesson could not be loaded. Connect to the internet and try again. After the first download, all lessons work offline.
      </p>
      <div class="mt-8 grid gap-3">
        <button type="button" class="button" onClick={() => props.onRetry()}>
          Try again
        </button>
        <a href={links.allLessons} class="button button-quiet">
          View all lessons
        </a>
      </div>
    </div>
  );
}
