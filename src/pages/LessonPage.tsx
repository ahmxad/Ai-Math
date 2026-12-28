import { useLocation, useNavigate, useParams } from '@solidjs/router';
import { createMemo, createSignal, For, onSettled, Show, useContext } from 'solid-js';
import { BookmarkButton } from '../components/BookmarkButton.tsx';
import { Creature } from '../components/Creature.tsx';
import { OfferAfterLesson } from '../components/DownloadOffer.tsx';
import { Icon } from '../components/Icon.tsx';
import { LessonLoader } from '../components/LessonLoader.tsx';
import { LevelLight } from '../components/LevelSign.tsx';
import { Fact } from '../components/Fact.tsx';
import { PlayerHeader } from '../components/PlayerHeader.tsx';
import { RichText } from '../components/RichText.tsx';
import { Stage } from '../components/Stage.tsx';
import { StepPlayer } from '../components/steps/StepPlayer.tsx';
import { Title } from '../components/Title.tsx';
import type { Lesson } from '../contracts/curriculum.ts';
import type { LessonInfo } from '../services/content.ts';
import { doneIn, isDone, nextLesson } from '../services/journey.ts';
import { formulaPart } from '../services/formula.ts';
import { asked, lessonSlug, links, reportLink } from '../services/links.ts';
import { finishLesson, recordAnswer, resumeIndex, type StepResult } from '../services/progress.ts';
import { earnBadges, resultsOf, rewardsOf } from '../services/rewards.ts';
import { CurriculumContext } from '../state/curriculum.ts';
import { ProgressContext } from '../state/progress.ts';
import type { Places } from '../world/glass.ts';
import { stage } from '../world/stage.ts';
import { NotFound } from './NotFound.tsx';

export function LessonPage() {
  const params = useParams();
  const { lessons } = useContext(CurriculumContext);
  const info = () => lessons.find(candidate => lessonSlug(candidate) === params.id);
  return (
    <Show
      when={info()}
      keyed
      fallback={
        <main class="mx-auto max-w-xl px-5 pt-10">
          <NotFound />
        </main>
      }
    >
      {found => (
        <LevelLight unitId={found.unitId}>
          <LessonLoader id={found.id}>{lesson => <Player lesson={lesson} />}</LessonLoader>
        </LevelLight>
      )}
    </Show>
  );
}

function Player(props: { readonly lesson: Lesson }) {
  const { badges, lessons, map } = useContext(CurriculumContext);
  const { progress, change } = useContext(ProgressContext);
  const total = () => props.lesson.steps.length;
  /** Null until the learner moves: then the saved progress decides where to start. */
  const [moved, setMoved] = createSignal<number | null>(null);
  const location = useLocation();
  /** A piece of glass leads back to its step, but not to one that is still ahead. */
  const again = () => {
    const step = Number(asked(location, 'step')) - 1;
    const known = isDone(progress(), props.lesson) ? total() - 1 : resumeIndex(progress(), props.lesson);
    return Number.isInteger(step) && step >= 0 && step <= known ? step : null;
  };
  /** Looking at a step of a finished lesson once more is not a new round, so nothing is written down. */
  const isLooking = () => again() !== null && isDone(progress(), props.lesson);
  const navigate = useNavigate();
  const index = createMemo(() => moved() ?? again() ?? resumeIndex(progress(), props.lesson));

  /** The step whose question is answered right. Its piece lights at once, not only at the next step. */
  const [right, setRight] = createSignal<string | null>(null);
  const isRight = () => right() !== null && right() === props.lesson.steps[index()]?.id;
  const lit = () => index() + (isRight() ? 1 : 0);

  const done = (result: StepResult | null) => {
    const { lesson } = props;
    const now = new Date();
    if (isLooking()) {
      const part = map.parts.find(({ lessonIds }) => lessonIds.includes(lesson.id));
      if (index() === total() - 1) return navigate(part ? links.about(part, lesson) : links.course);
      setMoved(index() + 1);
      return window.scrollTo(0, 0);
    }
    if (result) void change(saved => recordAnswer(saved, lesson, result, now));
    if (index() === total() - 1) {
      void change(saved => earnBadges(finishLesson(saved, lesson, now), badges, lessons, now));
      // Browsers may delete saved data when space is short. Asking is allowed to fail.
      void navigator.storage?.persist?.();
    }
    setMoved(index() + 1);
    window.scrollTo(0, 0);
  };

  return (
    <div class="player">
      <Title page={props.lesson.metadata.title} />
      <PlayerHeader
        closeLabel="Close lesson"
        share={index() / total()}
        pieces={index() < total() ? { lessonId: props.lesson.id, total: total(), lit: lit(), isRight: isRight() } : undefined}
      >
        <Show when={index() < total()}>
          <span id="position" class="pr-2 text-base text-muted tabular-nums">
            <span class="sr-only">Step </span>
            {index() + 1}
            <span aria-hidden="true"> / </span>
            <span class="sr-only"> of </span>
            {total()}
          </span>
        </Show>
      </PlayerHeader>
      <Show when={props.lesson.steps[index()]} keyed fallback={<Finale lesson={props.lesson} onRestart={() => setMoved(0)} />}>
        {step => (
          <StepPlayer
            step={step}
            onDone={done}
            onRight={() => setRight(step.id)}
            onBack={index() > 0 ? () => setMoved(index() - 1) : undefined}
            report={reportLink(props.lesson, step)}
          />
        )}
      </Show>
    </div>
  );
}

/** The end of a lesson: its glass lights up, then the view flies back to show what it belongs to. */
function Finale(props: { readonly lesson: Lesson; readonly onRestart: () => void }) {
  const curriculum = useContext(CurriculumContext);
  const { lessons, badges, map, units } = curriculum;
  const { progress } = useContext(ProgressContext);
  const next = () => nextLesson(progress(), curriculum, props.lesson.id);
  const rewards = () => rewardsOf(progress(), props.lesson, badges);
  const part = () => map.parts.find(({ lessonIds }) => lessonIds.includes(props.lesson.id));
  const level = () => units.findIndex(({ unit }) => unit.id === part()?.unitId);
  const unitLessons = () => lessons.filter(({ id }) => part()?.lessonIds.includes(id));
  const isLit = (own: readonly LessonInfo[]) => own.length > 0 && own.every(lesson => isDone(progress(), lesson));
  /** What this lesson completed, the largest of them. Repeating a lesson completes nothing. */
  const completed = createMemo((): 'course' | 'level' | 'part' | null => {
    if (!rewards().isFirst) return null;
    if (isLit(lessons)) return 'course';
    if (isLit(units[level()]?.lessons ?? [])) return 'level';
    return isLit(unitLessons()) ? 'part' : null;
  });
  /** What the page reports on: the whole course, a level or a unit when it is finished now, and otherwise this lesson. */
  const scope = createMemo(() => {
    const [now, own] = [completed(), units[level()]];
    if (now === 'course') return { name: 'Course', lessons };
    if (now === 'level' && own) return { name: own.unit.metadata.title, lessons: own.lessons };
    return { name: part()?.title ?? '', lessons: unitLessons() };
  });
  const results = createMemo(() => {
    if (completed()) return resultsOf(progress(), scope().lessons);
    const own = resultsOf(progress(), [props.lesson]);
    // A repeated lesson says what this round brought.
    return { ...own, points: rewards().points };
  });
  /** The creature speaks only when a level is finished. */
  const says = () => {
    const name = part() && formulaPart(part()!.unitId)?.name;
    if (completed() === 'course') return 'You can now read the whole formula.';
    return completed() === 'level' && name ? `You can now read ${name} in the formula.` : undefined;
  };
  /** A finished level names what each of its units taught. */
  const learned = () =>
    completed() === 'level'
      ? map.parts.filter(({ unitId }) => unitId === part()?.unitId).map(({ purpose }) => purpose)
      : props.lesson.objectives.map(({ statement }) => statement);
  const [distance, setDistance] = createSignal<'lesson' | 'part' | 'level' | 'course'>('lesson');
  let heading!: HTMLHeadingElement;
  let lamp: HTMLSpanElement | undefined;
  onSettled(() => {
    heading.focus({ preventScroll: true });
    // First its own pieces, then what they belong to.
    const way = ({ course: ['level', 'course'], level: ['level'], part: ['part', 'level'], lesson: ['level'] } as const)[completed() ?? 'lesson'];
    const { id } = props.lesson;
    const timers = way.flatMap((stop, index) => {
      const start = 2600 + index * 2200;
      return [setTimeout(() => setDistance(stop), start), setTimeout(() => stage.cheer(id), start + 700)];
    });
    stage.cheer(id);
    return () => timers.forEach(clearTimeout);
  });
  /** Undefined for the whole formula. Everything is read here, because the glass asks for its pieces later. */
  const run = createMemo(() => {
    const [now, own, { id }] = [distance(), part(), props.lesson];
    if (now === 'course' || !own) return undefined;
    return (places: Places) => (now === 'lesson' ? places.lesson(id) : now === 'part' ? places.part(own) : places.level(own.unitId));
  });
  return (
    <main class="split flex-1 px-5 pb-10">
      <Stage
        class="-mx-5 -mt-8 h-[44svh] min-h-52"
        run={run()}
        label="The part of the formula that belongs to this lesson is lit."
        body={Math.max(0, level())}
        lamp={() => lamp}
      />
      <div>
        <Show when={says()}>{words => <Creature ref={element => (lamp = element)}>{words()}</Creature>}</Show>
        <div class="mt-3 flex items-start justify-between gap-2">
          <h1 ref={heading} tabindex="-1" class="text-title">
            {HEADING[completed() ?? 'lesson']}
          </h1>
          <BookmarkButton id={props.lesson.id} name={props.lesson.metadata.title} />
        </div>
        <dl class="card mt-4 grid gap-2 px-5 py-4">
          <Show when={scope().lessons.length > 0}>
            <Fact name={scope().name}>
              {doneIn(progress(), scope())} of {scope().lessons.length} lessons
            </Fact>
          </Show>
          <Show when={results().answers > 0}>
            <Fact name="Correct on the first try">
              {results().right} of {results().answers}
            </Fact>
          </Show>
          <Show when={results().points > 0}>
            <Fact name="Points">{results().points}</Fact>
          </Show>
        </dl>
        <div class="mt-5 grid gap-3">
          <Show
            when={next()}
            fallback={
              <a href={links.home} class="button">
                Go to Today
              </a>
            }
          >
            {lesson => (
              <a href={links.lesson(lesson())} class="button flex-col gap-0.5 py-3">
                Next lesson
                <span class="font-normal text-balance">{lesson().metadata.title}</span>
              </a>
            )}
          </Show>
        </div>
        <OfferAfterLesson />
        <For each={rewards().badges}>
          {badge => (
            <p class="mt-3 flex gap-3 rounded-card bg-right-soft p-5">
              <span class="mt-0.5 text-right-ink">
                <Icon name="check" />
              </span>
              <span>
                <strong>New badge: {badge.title}.</strong> {badge.description}
              </span>
            </p>
          )}
        </For>

        <h2 id="learned" tabindex="-1" class="mt-8 text-xl">
          What you learned
        </h2>
        <ul class="mt-2 grid gap-2">
          <For each={learned()}>
            {text => (
              <li class="flex gap-3">
                <span class="mt-0.5 text-right-ink">
                  <Icon name="check" />
                </span>
                <span>
                  <RichText text={text} />
                </span>
              </li>
            )}
          </For>
        </ul>

        <h2 class="mt-8 text-xl">Use in AI</h2>
        <Show when={completed() === 'level' && units[level()]}>{own => <p class="mt-2">{own().unit.metadata.aiMotivation}</p>}</Show>
        <For each={completed() === 'level' ? [] : props.lesson.aiApplications}>
          {application => (
            <section class="card mt-3 p-5">
              <h3 class="text-lg">
                <RichText text={application.title} />
              </h3>
              <p class="mt-1">
                <RichText text={application.explanation} />
              </p>
              <p class="mt-3 border-l-4 border-ball pl-4">
                <strong>Example:</strong> <RichText text={application.example} />
              </p>
            </section>
          )}
        </For>

        <div class="mt-8 grid gap-3">
          <button type="button" class="button button-quiet" onClick={() => props.onRestart()}>
            Repeat lesson
          </button>
          <a href={links.home} class="button bg-transparent text-primary">
            Go to Today
          </a>
        </div>
      </div>
    </main>
  );
}

const HEADING = { course: 'Course finished', level: 'Level finished', part: 'Unit finished', lesson: 'Lesson finished' } as const;
