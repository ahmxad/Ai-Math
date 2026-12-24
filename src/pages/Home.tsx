import { createMemo, For, Show, useContext } from 'solid-js';
import { Icon } from '../components/Icon.tsx';
import { ProgressCurve } from '../components/ProgressCurve.tsx';
import { Title } from '../components/Title.tsx';
import type { CurriculumUnit, LessonInfo } from '../services/content.ts';
import { doneIn, lessonState, nextLesson, type LessonState } from '../services/journey.ts';
import { links } from '../services/links.ts';
import { dueReviews } from '../services/reviews.ts';
import { CurriculumContext } from '../state/curriculum.ts';
import { ProgressContext } from '../state/progress.ts';

const ACTION: Readonly<Record<LessonState, string>> = {
  done: 'Practise again',
  started: 'Continue',
  skipped: 'Open',
  open: 'Start',
};

export function Home() {
  const { units, lessons, placement } = useContext(CurriculumContext);
  const { progress } = useContext(ProgressContext);
  const next = createMemo(() => nextLesson(progress(), lessons));
  const done = () => doneIn(progress(), { lessons });
  const due = createMemo(() => dueReviews(progress(), lessons, new Date()).length);
  const isNew = () => done() === 0 && progress().startNodeId === null;

  return (
    <>
      <Title />
      <h1 class="text-title">The maths behind AI, from zero</h1>
      <p class="mt-2 text-muted">Short lessons with pictures you can move. No maths needed to start.</p>
      <p class="mt-2 text-base text-muted">
        This course was made with AI assistance. Software checks the calculations, but mistakes are possible.
      </p>

      <Show when={lessons.length > 0} fallback={<p class="card mt-8 p-5">There are no lessons in this version yet.</p>}>
        <a href={links.progress} class="mt-5 flex items-center gap-4 rounded-card">
          <ProgressCurve share={done() / lessons.length} />
          <span>
            {done()} of {lessons.length} lessons finished
            <span class="block text-base font-semibold text-primary underline">Points, days and badges</span>
          </span>
        </a>

        <Show when={next()} fallback={<p class="card mt-6 p-5">You have finished every lesson. Now open a paper that interests you.</p>}>
          {lesson => (
            <section class="card mt-6 p-5">
              <h2 class="text-base text-muted">{isNew() ? 'The first lesson' : 'Your next lesson'}</h2>
              <p class="mt-1 text-xl font-bold">{lesson().metadata.title}</p>
              <p class="mt-1">{lesson().metadata.summary}</p>
              <a href={links.lesson(lesson())} class="button mt-4">
                {progress().nodes[lesson().nodeId] ? 'Continue' : 'Start'}
                <span class="sr-only">: {lesson().metadata.title}</span>
              </a>
              <Show when={isNew() && placement}>
                <a href={links.placement} class="button button-quiet mt-3">
                  I know some maths already
                </a>
              </Show>
            </section>
          )}
        </Show>

        <Show when={due() > 0}>
          <section class="card mt-3 p-5">
            <h2 class="text-xl">Keep it fresh</h2>
            <p class="mt-1">A few questions from lessons that you have finished. It takes about three minutes.</p>
            <a href={links.review} class="button button-quiet mt-4">
              Repeat {due()} {due() === 1 ? 'question' : 'questions'}
            </a>
          </section>
        </Show>

        <h2 class="mt-10 text-2xl">All lessons</h2>
        <div class="mt-4 grid grid-cols-1 gap-3">
          <For each={units}>{level => <Level level={level} next={next()} />}</For>
        </div>
      </Show>
    </>
  );
}

/** One level of the map. The level with the next lesson is open at first. */
function Level(props: { readonly level: CurriculumUnit; readonly next: LessonInfo | undefined }) {
  const { lessons } = useContext(CurriculumContext);
  const { progress } = useContext(ProgressContext);
  const done = () => doneIn(progress(), props.level);
  return (
    <details class="card group" open={props.next?.unitId === props.level.unit.id}>
      <summary class="flex min-h-16 cursor-pointer items-center gap-4 rounded-card px-5 py-3">
        <h3 class="flex-1 text-xl">{props.level.unit.metadata.title}</h3>
        <span class="text-base text-muted">
          {done()} of {props.level.lessons.length}
          <span class="sr-only"> lessons finished</span>
        </span>
        <span class="text-2xl text-muted group-open:rotate-45" aria-hidden="true">
          +
        </span>
      </summary>
      <div class="px-5 pb-5">
        <p class="text-muted">{props.level.unit.metadata.aiMotivation}</p>
        <ol class="mt-3 divide-y divide-line">
          <For each={props.level.lessons}>
            {lesson => <Lesson lesson={lesson} state={lessonState(progress(), lessons, lesson)} isNext={props.next === lesson} />}
          </For>
        </ol>
      </div>
    </details>
  );
}

function Lesson(props: { readonly lesson: LessonInfo; readonly state: LessonState; readonly isNext: boolean }) {
  return (
    <li>
      <a href={links.lesson(props.lesson)} class="flex min-h-14 items-center gap-3 py-2">
        <span class="flex-1">
          <span class={{ 'font-bold': props.isNext }}>{props.lesson.metadata.title}</span>
          <span class="block text-base text-muted">
            {props.state === 'skipped' ? 'You can skip this' : `About ${props.lesson.metadata.estimatedMinutes} minutes`}
          </span>
        </span>
        <span
          class={['flex items-center gap-1 text-base font-semibold', props.state === 'done' ? 'text-right-ink' : 'text-primary']}
        >
          <Show when={props.state === 'done'}>
            <Icon name="check" />
            <span class="sr-only">Done. </span>
          </Show>
          {ACTION[props.state]}
        </span>
      </a>
    </li>
  );
}
