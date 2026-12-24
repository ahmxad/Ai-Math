import { createMemo, Errored, Loading, onSettled, useContext } from 'solid-js';
import type { JSX } from '@solidjs/web';
import type { Lesson, LessonId } from '../contracts/curriculum.ts';
import { links } from '../services/links.ts';
import { CurriculumContext } from '../state/curriculum.ts';

/** Reads a lesson and hands it on. Says so while that takes time, and when it is not on this device. */
export function LessonLoader(props: { readonly id: LessonId; readonly children: (lesson: Lesson) => JSX.Element }) {
  return (
    <Errored fallback={(_, retry) => <Unavailable onRetry={retry} />}>
      <Loading fallback={<p class="p-10 text-center text-muted">Opening the lesson…</p>}>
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

function Unavailable(props: { readonly onRetry: () => void }) {
  let heading!: HTMLHeadingElement;
  onSettled(() => heading.focus());
  return (
    <main class="mx-auto max-w-xl px-5 pt-10">
      <h1 ref={heading} tabindex="-1" class="text-title">
        This lesson is not on your device yet
      </h1>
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
