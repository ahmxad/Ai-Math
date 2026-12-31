import { createMemo, Errored, Loading, onSettled, Show, useContext } from 'solid-js';
import { dynamic, type JSX } from '@solidjs/web';
import type { Lesson, LessonId } from '../contracts/curriculum.ts';
import { NoAnswer } from '../services/content.ts';
import { links } from '../services/links.ts';
import { CurriculumContext } from '../state/curriculum.ts';
import { update } from '../state/update.ts';
import { Title } from './Title.tsx';
import { UpdateNotice } from './UpdateNotice.tsx';

/** Reads a lesson and hands it on. Says so while that takes time, and when it is not on this device. */
export function LessonLoader(props: {
  readonly id: LessonId;
  /** On a page inside the frame, which is a `main` already. */
  readonly isInMain?: boolean;
  readonly children: (lesson: Lesson) => JSX.Element;
}) {
  return (
    <Errored
      fallback={(error, retry) => (
        <Show when={props.isInMain} fallback={<main><Unavailable id={props.id} error={error()} onRetry={retry} /></main>}>
          <Unavailable isInMain id={props.id} error={error()} onRetry={retry} />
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

function Unavailable(props: { readonly id: LessonId; readonly isInMain?: boolean; readonly error: unknown; readonly onRetry: () => void }) {
  const { loadLesson } = useContext(CurriculumContext);
  // Inside the frame, the page has its own title.
  const Heading = dynamic(() => (props.isInMain ? 'h2' : 'h1'));
  /** Decided by what happened, not by what the browser says about the connection. */
  const isOffline = () => props.error instanceof NoAnswer;
  const heading = () => (isOffline() ? 'No connection' : 'Lesson not available');
  let title!: HTMLHeadingElement;
  onSettled(() => {
    title.focus();
    // After a new version was published, the files of this one can be gone.
    if (!isOffline()) void update.look().catch(() => {});
    let isGone = false;
    let isTrying = false;
    /** Browsers often say “online” before anything arrives. So it tries quietly until there is an answer, and only then changes the page. */
    const again = async () => {
      if (isTrying) return;
      isTrying = true;
      let hasAnswer = false;
      for (let pause = 500; !isGone && navigator.onLine; pause = Math.min(2 * pause, 30_000)) {
        hasAnswer = await Promise.resolve(loadLesson(props.id)).then(() => true, error => !(error instanceof NoAnswer));
        if (hasAnswer) break;
        await new Promise(done => setTimeout(done, pause));
      }
      isTrying = false;
      if (hasAnswer && !isGone) props.onRetry();
    };
    window.addEventListener('online', again);
    return () => {
      isGone = true;
      window.removeEventListener('online', again);
    };
  });
  return (
    <div class="mx-auto max-w-xl px-5 pt-10">
      {/* The pages in the frame have it already. */}
      <Show when={!props.isInMain}>
        <Title page={heading()} />
        <UpdateNotice />
      </Show>
      <Heading ref={(element: HTMLHeadingElement) => (title = element)} tabindex="-1" class="text-title">
        {heading()}
      </Heading>
      <Show when={isOffline()} fallback={<p class="mt-2">The lesson could not be loaded. Check your connection, then try again.</p>}>
        <p class="mt-2">This lesson is not stored on this device yet. Connect to the internet, and it opens by itself.</p>
        <p class="mt-2">Lessons that you have opened before work offline. When you have a connection, you can download all lessons in Settings, under Downloads.</p>
      </Show>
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
