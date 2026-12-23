import { createMemo, For, Show, useContext } from 'solid-js';
import { Title } from '../components/Title.tsx';
import { Icon } from '../components/Icon.tsx';
import { ProgressCurve } from '../components/ProgressCurve.tsx';
import type { LessonInfo } from '../services/content.ts';
import { links } from '../services/links.ts';
import { CurriculumContext } from '../state/curriculum.ts';
import { ProgressContext } from '../state/progress.ts';

export function Home() {
  const { units, lessons } = useContext(CurriculumContext);
  const { progress } = useContext(ProgressContext);
  const isDone = (lesson: LessonInfo) => progress().nodes[lesson.nodeId]?.status === 'completed';
  const done = createMemo(() => lessons.filter(isDone).length);
  const next = createMemo(() => lessons.find(lesson => !isDone(lesson)));

  return (
    <>
      <Title />
      <h1 class="text-[2rem]">The maths behind AI, from zero</h1>
      <p class="mt-2 text-muted">Short lessons with pictures you can move. No maths needed to start.</p>
      <p class="mt-2 text-base text-muted">
        This course was made with AI assistance. Software checks the calculations, but mistakes are possible.
      </p>

      <Show when={lessons.length > 0} fallback={<p class="card mt-8 p-5">There are no lessons in this version yet.</p>}>
        <div class="mt-5 flex items-center gap-4">
          <ProgressCurve share={done() / lessons.length} />
          <p class="text-muted">
            {done()} of {lessons.length} lessons finished
          </p>
        </div>

        <For each={units}>
          {({ unit, lessons: own }) => (
            <section class="mt-10">
              <h2 class="text-2xl">{unit.metadata.title}</h2>
              <p class="mt-1 text-muted">{unit.metadata.aiMotivation}</p>
              <ul class="mt-4 grid gap-3">
                <For each={own}>
                  {lesson => <LessonCard lesson={lesson} done={isDone(lesson)} next={next() === lesson} />}
                </For>
              </ul>
            </section>
          )}
        </For>
      </Show>
    </>
  );
}

function LessonCard(props: { readonly lesson: LessonInfo; readonly done: boolean; readonly next: boolean }) {
  const { progress } = useContext(ProgressContext);
  const label = () => {
    if (props.done) return 'Practise again';
    return progress().nodes[props.lesson.nodeId] ? 'Continue' : 'Start';
  };
  return (
    <li class="card p-5">
      <div class="flex items-start justify-between gap-3">
        <h3 class="text-xl">{props.lesson.metadata.title}</h3>
        <Show when={props.done}>
          <span class="flex items-center gap-1 text-base font-semibold text-right-ink">
            <Icon name="check" /> Done
          </span>
        </Show>
      </div>
      <p class="mt-1">{props.lesson.metadata.summary}</p>
      <div class="mt-4 flex flex-wrap items-center justify-between gap-3">
        <span class="text-base text-muted">About {props.lesson.metadata.estimatedMinutes} minutes</span>
        <a href={links.lesson(props.lesson)} class={['button', { 'button-quiet': !props.next }]}>
          {label()}
          <span class="sr-only">: {props.lesson.metadata.title}</span>
        </a>
      </div>
    </li>
  );
}
