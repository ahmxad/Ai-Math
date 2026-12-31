import { createMemo, For, useContext } from 'solid-js';
import { LessonRow } from '../components/LessonRow.tsx';
import { LevelSign } from '../components/LevelSign.tsx';
import { Title } from '../components/Title.tsx';
import type { CurriculumUnit, LessonInfo } from '../services/content.ts';
import { doneIn, nextLesson } from '../services/journey.ts';
import { links } from '../services/links.ts';
import { CurriculumContext } from '../state/curriculum.ts';
import { ProgressContext } from '../state/progress.ts';

/** The whole course without any picture: levels, units and lessons in one plain list. */
export function AllLessons() {
  const curriculum = useContext(CurriculumContext);
  const { units, lessons } = curriculum;
  const { progress } = useContext(ProgressContext);
  const next = createMemo(() => nextLesson(progress(), curriculum));
  return (
    <>
      <Title page="All lessons" />
      <h1 class="text-title">All lessons</h1>
      <p class="mt-2 text-muted">
        {doneIn(progress(), { lessons })} of {lessons.length} lessons finished. You can open any lesson.
      </p>
      <div class="mt-4 grid grid-cols-1 gap-3">
        <For each={units}>{(level, index) => <Level level={level} index={index()} next={next()} />}</For>
      </div>
    </>
  );
}

/** The level with the next lesson is open at first. */
function Level(props: { readonly level: CurriculumUnit; readonly index: number; readonly next: LessonInfo | undefined }) {
  const { map } = useContext(CurriculumContext);
  const { progress } = useContext(ProgressContext);
  const parts = () => map.parts.filter(({ unitId }) => unitId === props.level.unit.id);
  return (
    <details class="card group" open={props.next?.unitId === props.level.unit.id}>
      <summary class="flex min-h-16 max-[17rem]:flex-wrap cursor-pointer items-center gap-3 rounded-card py-3 pr-5 pl-2">
        <LevelSign unitId={props.level.unit.id} index={props.index} isOn={doneIn(progress(), props.level) > 0} />
        <h2 class="flex-1 text-xl max-[17rem]:basis-full">{props.level.unit.metadata.title}</h2>
        <span class="text-base text-muted">
          {doneIn(progress(), props.level)} of {props.level.lessons.length}
          <span class="sr-only"> lessons finished</span>
        </span>
        <span class="text-2xl text-muted group-open:rotate-45" aria-hidden="true">
          +
        </span>
      </summary>
      <div class="px-5 pb-5 lg:columns-2 lg:gap-x-12">
        <p class="text-muted">{props.level.unit.metadata.aiMotivation}</p>
        <For each={parts()}>
          {part => (
            <section class="mt-6 break-inside-avoid">
              <h3 class="text-lg">
                <a href={links.part(part)} class="inline-flex min-h-11 items-center underline">
                  {part.title}
                </a>
              </h3>
              <p class="text-base text-muted">{part.about}</p>
              <ol class="mt-1 divide-y divide-line">
                <For each={props.level.lessons.filter(({ id }) => part.lessonIds.includes(id))}>
                  {lesson => <LessonRow lesson={lesson} href={links.lesson(lesson)} isNext={props.next === lesson} />}
                </For>
              </ol>
            </section>
          )}
        </For>
      </div>
    </details>
  );
}
