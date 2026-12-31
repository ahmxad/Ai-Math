import { createMemo, For, Show, useContext } from 'solid-js';
import { LessonRow } from '../components/LessonRow.tsx';
import { Stage } from '../components/Stage.tsx';
import { Title } from '../components/Title.tsx';
import type { CourseMap } from '../contracts/curriculum.ts';
import { doneIn, goalOf, nextLesson, pathTo } from '../services/journey.ts';
import { links } from '../services/links.ts';
import { aimAt } from '../services/progress.ts';
import { scrollBehavior } from '../services/motion.ts';
import { CurriculumContext } from '../state/curriculum.ts';
import { ProgressContext } from '../state/progress.ts';

type Goal = CourseMap['goals'][number];
const many = (count: number) => `${count} ${count === 1 ? 'lesson' : 'lessons'}`;

/** A paper to read, and the way to it: one number, one button, and the glass of every lesson it needs. */
export function Goals() {
  const curriculum = useContext(CurriculumContext);
  const { lessons, map } = curriculum;
  const { progress, change } = useContext(ProgressContext);
  const goal = createMemo(() => goalOf(progress(), curriculum));
  const pathOf = (to: Goal | undefined) => (to ? pathTo(to.lessonId, curriculum) : lessons);
  const path = createMemo(() => pathOf(goal()));
  const left = (own: typeof lessons) => own.length - doneIn(progress(), { lessons: own });
  const next = () => nextLesson(progress(), curriculum);
  const choose = (id: Goal['id'] | null) => void change(saved => aimAt(saved, id, new Date()));
  return (
    <>
      <Title page="Goal" />
      <div class={{ 'columns-two': goal() !== undefined }}>
        <div>
          <Show when={goal()}>
            <Stage
              class="-mx-5 h-[24svh] min-h-34 md:mx-0"
              only={path().map(({ id }) => id)}
              label={`The ${many(path().length)} that your goal needs, as parts of the attention formula. The finished ones are lit.`}
              body={0}
            />
            <p class="mb-3 text-center text-sm text-muted">The parts of the formula that this goal needs</p>
          </Show>
          <Show
            when={goal()}
            fallback={
              <>
                <h1 class="text-title">Choose a goal</h1>
                <p class="mt-2">Which paper do you want to read? The app then suggests only the lessons that you need for it.</p>
              </>
            }
          >
            {own => (
              <>
                <p class="text-base text-muted">Research paper: {own().paper}</p>
                <h1 class="text-title">{left(path()) === 0 ? 'Goal reached' : `${many(left(path()))} left`}</h1>
                <p class="mt-1">
                  {own().title}. {own().summary}
                </p>
                <Show when={next()}>
                  {lesson => (
                    <a href={links.lesson(lesson())} class="button mt-5 w-full flex-col gap-0 leading-snug">
                      {left(path()) === 0 ? 'Continue course' : 'Continue'}
                      <span class="text-base font-normal">{lesson().metadata.title}</span>
                    </a>
                  )}
                </Show>
                <details class="group mt-4">
                  <summary class="flex min-h-11 cursor-pointer items-center gap-4">
                    <span class="flex-1">Show all {many(path().length)}</span>
                    <span class="text-2xl text-muted group-open:rotate-45" aria-hidden="true">
                      +
                    </span>
                  </summary>
                  <ol class="divide-y divide-line">
                    <For each={path()}>{lesson => <LessonRow lesson={lesson} href={links.lesson(lesson)} isNext={next() === lesson} />}</For>
                  </ol>
                </details>
              </>
            )}
          </Show>
        </div>
        <fieldset class={['mt-6 grid grid-cols-1 content-start gap-3', { 'md:grid-cols-2': !goal() }]}>
          <legend class={goal() ? 'mb-3 text-xl' : 'sr-only'}>{goal() ? 'Change goal' : 'Papers'}</legend>
          <For each={[...map.goals, null]}>
            {option => (
              <label class="choice list-row">
                <input
                  type="radio"
                  class="choice-dot"
                  name="goal"
                  checked={(goal()?.id ?? null) === (option?.id ?? null)}
                  onChange={() => choose(option?.id ?? null)}
                  // After a tap the answer is at the top. The arrow keys only walk through the choices, and have no detail.
                  onClick={event => event.detail > 0 && window.scrollTo({ top: 0, behavior: scrollBehavior() })}
                />
                <span class="min-w-0 flex-1 leading-snug">
                  {option?.title ?? 'Finish the whole course'}
                  <span class="block text-base text-muted">
                    {option ? `${option.paper}, ` : ''}
                    <span class="min-[17rem]:whitespace-nowrap">{left(pathOf(option ?? undefined)) === 0 ? 'finished' : `${many(left(pathOf(option ?? undefined)))} left`}</span>
                  </span>
                </span>
              </label>
            )}
          </For>
        </fieldset>
      </div>
    </>
  );
}
