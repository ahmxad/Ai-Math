import { createEffect, createMemo, createSignal, Errored, Loading, onSettled, Show, useContext } from 'solid-js';
import { Creature } from '../components/Creature.tsx';
import { Icon } from '../components/Icon.tsx';
import { RichText } from '../components/RichText.tsx';
import { Stage } from '../components/Stage.tsx';
import { Title } from '../components/Title.tsx';
import type { LessonInfo } from '../services/content.ts';
import { formulaPart } from '../services/formula.ts';
import { doneIn, nextLesson } from '../services/journey.ts';
import { links } from '../services/links.ts';
import { dueReviews } from '../services/reviews.ts';
import { CurriculumContext } from '../state/curriculum.ts';
import { ProgressContext } from '../state/progress.ts';
import { stage } from '../world/stage.ts';

/** Today: the formula as far as it is lit, and one thing to do. Everything to press fits on the first screen, also on the smallest phone. */
export function Home() {
  const { units, lessons, placement, map } = useContext(CurriculumContext);
  const { progress } = useContext(ProgressContext);
  const next = createMemo(() => nextLesson(progress(), lessons));
  const done = () => doneIn(progress(), { lessons });
  const due = createMemo(() => dueReviews(progress(), lessons, new Date()).length);
  const isNew = () => done() === 0 && progress().startNodeId === null && Object.keys(progress().nodes).length === 0;
  const level = () => Math.max(0, units.findIndex(({ unit }) => unit.id === next()?.unitId));
  const unit = () => map.parts.find(({ lessonIds }) => lessonIds.some(id => id === next()?.id));
  const [isAhead, setAhead] = createSignal(false);
  const showEnd = () => {
    const isOn = !isAhead();
    setAhead(isOn);
    stage.ahead(isOn);
    window.scrollTo(0, 0);
  };
  createEffect(
    () => (isNew() ? undefined : next()?.id),
    id => {
      stage.mark(id ? [id] : []);
      return () => stage.mark([]);
    },
  );
  onSettled(() => () => stage.ahead(false));
  let lamp: HTMLSpanElement | undefined;
  /** The one sentence of the creature. */
  const says = () => {
    const own = units[level()];
    const part = own && formulaPart(own.unit.id);
    if (!next()) return 'You can now read the whole formula.';
    return isNew() || !part ? 'You will learn to read this formula.' : `This level lights up ${part.name}.`;
  };

  return (
    <>
      <Title />
      <div class="first-screen pb-2">
        <Stage
          class="-mx-5 min-h-34 flex-1"
          label={`The attention formula: softmax of Q times K transposed, divided by the root of d k. All of that times V. ${isAhead() ? 'All of it is lit.' : `${done()} of ${lessons.length} lessons are finished and lit.`}`}
          body={next() ? level() : 7}
          isGathering
          lamp={() => lamp}
        />
        <Show when={lessons.length > 0} fallback={<p class="card mt-8 p-5">There are no lessons in this version yet.</p>}>
          <Creature ref={element => (lamp = element)} says={says()} />
          <Show
            when={next()}
            fallback={
              <>
                <h1 class="mt-3 text-title">Course finished</h1>
                <a href={links.course} class="button mt-4 w-full">
                  Open course
                </a>
              </>
            }
          >
            {lesson => (
              <section class="mt-3">
                <Show
                  when={!isNew()}
                  fallback={
                    <>
                      <h1 class="text-2xl">Learn the maths behind AI</h1>
                      <p class="text-base text-muted">First lesson: {lesson().metadata.title}</p>
                    </>
                  }
                >
                  <Show when={unit()}>
                    {own => (
                      <p class="text-base text-muted">
                        {own().title}, lesson {own().lessonIds.indexOf(lesson().id) + 1} of {own().lessonIds.length}
                      </p>
                    )}
                  </Show>
                  <h1 class="text-2xl">{lesson().metadata.title}</h1>
                  <Goal lesson={lesson()} />
                </Show>
                <a href={links.lesson(lesson())} class="button mt-3 w-full">
                  {progress().nodes[lesson().nodeId] ? 'Continue' : 'Start lesson'}
                </a>
                <Show when={isNew() && placement}>
                  <a href={links.placement} class="button button-quiet mt-2 w-full">
                    Take placement test
                  </a>
                </Show>
              </section>
            )}
          </Show>
          <Show when={due() > 0}>
            <a href={links.review} class="card mt-3 flex min-h-14 items-center gap-3 px-4 py-2">
              <span class="text-primary">
                <Icon name="practice" isOn />
              </span>
              <span class="flex-1 font-semibold">Start review</span>
              <span class="text-base text-muted">
                {due()} {due() === 1 ? 'question' : 'questions'}
              </span>
            </a>
          </Show>
        </Show>
      </div>

      <Show when={lessons.length > 0}>
        <Show when={isNew()}>
          <h2 class="mt-8 text-xl">About the formula</h2>
          <p class="mt-1">
            It is called attention. AI models that write text, such as ChatGPT, use it to calculate how much each word depends on the other
            words. The course starts with whole numbers, so you do not need any maths to begin.
          </p>
        </Show>
        <button type="button" class="button button-quiet mt-6" onClick={showEnd}>
          {isAhead() ? 'Show my progress' : 'Show finished formula'}
        </button>
        <Show when={isNew()}>
          <p class="mt-6 text-base text-muted">
            This course was made with AI assistance. Software checks the calculations, but mistakes are possible.
          </p>
        </Show>
      </Show>
    </>
  );
}

/** What the learner will be able to do after the lesson. Without the lesson file, the page is complete too. */
function Goal(props: { readonly lesson: LessonInfo }) {
  const { loadLesson } = useContext(CurriculumContext);
  const lesson = createMemo(() => loadLesson(props.lesson.id));
  /** Every objective begins with a verb. */
  const goal = () => lesson().objectives[0].statement.replace(/^[A-Z]/, first => first.toLowerCase());
  return (
    <p class="mt-1 min-h-14 text-base">
      <Errored fallback={null}>
        <Loading>
          <RichText text={`You will learn to ${goal()}.`} />
        </Loading>
      </Errored>
    </p>
  );
}
