import { useNavigate, useParams } from '@solidjs/router';
import { createEffect, createMemo, createSignal, For, Show, useContext } from 'solid-js';
import { BookmarkButton } from '../components/BookmarkButton.tsx';
import { Download } from '../components/Download.tsx';
import { FinishedFormula } from '../components/FinishedFormula.tsx';
import { Icon, levelIcon } from '../components/Icon.tsx';
import { LessonLoader } from '../components/LessonLoader.tsx';
import { LessonRow } from '../components/LessonRow.tsx';
import { LevelBar, levelColour, LevelLight, LevelSign } from '../components/LevelSign.tsx';
import { RichText } from '../components/RichText.tsx';
import { Row } from '../components/Row.tsx';
import { Stage } from '../components/Stage.tsx';
import { SymbolChips } from '../components/SymbolDecoder.tsx';
import { Title } from '../components/Title.tsx';
import { TopicPicture } from '../components/TopicPicture.tsx';
import type { CoursePart, Lesson, LessonId } from '../contracts/curriculum.ts';
import type { CurriculumUnit, LessonInfo } from '../services/content.ts';
import { formulaPart } from '../services/formula.ts';
import { doneIn, goalOf, isDone, nextLesson } from '../services/journey.ts';
import { lessonSlug, links, partSlug, unitSlug } from '../services/links.ts';
import { resumeIndex } from '../services/progress.ts';
import { CurriculumContext } from '../state/curriculum.ts';
import { offline } from '../state/offline.ts';
import { ProgressContext } from '../state/progress.ts';
import { NotFound } from './NotFound.tsx';

/** What the four pages of the course share. */
function useCourse() {
  const curriculum = useContext(CurriculumContext);
  const { units, lessons, map } = curriculum;
  const { progress } = useContext(ProgressContext);
  const next = createMemo(() => nextLesson(progress(), curriculum));
  return {
    units,
    lessons,
    map,
    progress,
    next,
    partOf: (id: LessonId) => map.parts.find(({ lessonIds }) => lessonIds.includes(id)),
    partsOf: ({ unit }: CurriculumUnit) => map.parts.filter(({ unitId }) => unitId === unit.id),
    lessonsOf: (part: CoursePart) => lessons.filter(({ id }) => part.lessonIds.includes(id)),
  };
}
const count = (progress: Parameters<typeof doneIn>[0], lessons: readonly LessonInfo[]) => `${doneIn(progress, { lessons })} of ${lessons.length} lessons`;

/** The whole formula. Tapping a piece opens its level. */
export function Course() {
  const { units, lessons, map, progress, next, partOf } = useCourse();
  const navigate = useNavigate();
  return (
    <>
      <Title page="Course" />
      <Stage
        class="-mx-5 h-[40svh] min-h-52 md:mx-0"
        label={`The attention formula. ${count(progress(), lessons)} are finished and lit. Every level is one part of the formula.`}
        body={Math.max(
          0,
          units.findIndex(({ unit }) => unit.id === next()?.unitId),
        )}
        onPick={id => navigate(links.level(partOf(id)!.unitId))}
      />
      <div class="flex flex-wrap items-baseline justify-between gap-x-3">
        <h1 class="text-title">Course</h1>
        <p class="text-base text-muted">{count(progress(), lessons)} finished</p>
      </div>
      <p class="mt-1 text-base text-muted">Each level covers one part of the formula. Tap a part to open its level.</p>
      <ol class="mt-4 grid gap-2.5 md:grid-cols-2 md:gap-4 xl:grid-cols-4">
        <For each={units}>
          {(level, index) => {
            const done = () => doneIn(progress(), level);
            const isFull = () => done() === level.lessons.length;
            const isNow = () => next()?.unitId === level.unit.id;
            return (
              <li class="grid">
                <a href={links.level(level.unit.id)} class={['level-row', { 'level-row-done': isFull(), 'level-row-now': isNow() }]} style={{ ...levelColour(index()), '--done': `${done() / level.lessons.length}` }}>
                  <LevelSign unitId={level.unit.id} index={index()} isOn={done() > 0} />
                  <span class="min-w-0 flex-1 self-start leading-snug">
                    <span class="block text-base">
                      Level {index()}
                      <Show when={isNow()}>
                        {' '}
                        <span class="level-tag">Current level</span>
                      </Show>
                    </span>
                    <span class={['block', { 'font-bold': isNow() }]}>{level.unit.metadata.title}</span>
                    <span class="flex items-center gap-1 text-base">
                      <Show when={isFull()} fallback={count(progress(), level.lessons)}>
                        <Icon name="check" /> All {level.lessons.length} lessons
                      </Show>
                    </span>
                    <span class="mt-1 block">
                      <LevelBar share={done() / level.lessons.length} />
                    </span>
                  </span>
                  <Icon name="right" />
                </a>
              </li>
            );
          }}
        </For>
      </ol>
      <div class="mt-6 grid max-w-xl gap-3">
        <FinishedFormula />
      </div>
      <ul class="mt-4 divide-y divide-line border-y border-line md:grid md:grid-cols-3 md:gap-x-8 md:divide-y-0">
        <Row href={links.goals} name="Goal" icon="goal">
          {goalOf(progress(), { map })?.title ?? 'Choose a paper that you want to read'}
        </Row>
        <Row href={links.map} name="Map of ideas" icon="map">
          What each lesson is based on
        </Row>
        <Row href={links.allLessons} name="All lessons" icon="list">
          The whole course as a list
        </Row>
        <DownloadRow />
      </ul>
    </>
  );
}

/** Here until the whole course is on this device. When that happens while the page is open, the row still says so. */
function DownloadRow() {
  const [isOpen, setOpen] = createSignal(false);
  createEffect(
    () => !['looking', 'impossible', 'ready'].includes(offline.now().phase),
    isMissing => {
      if (isMissing) setOpen(true);
    },
  );
  return (
    <Show when={isOpen()}>
      <li class="flex md:col-span-3">
        <Download isRow />
      </li>
    </Show>
  );
}

/** One part of the formula, and the units that build it. */
export function Level() {
  const params = useParams();
  const { units } = useContext(CurriculumContext);
  const level = () => units.find(({ unit }) => unitSlug(unit.id) === params.level);
  return (
    <Show when={level()} keyed fallback={<NotFound />}>
      {found => <OneLevel level={found} />}
    </Show>
  );
}
function OneLevel(props: { readonly level: CurriculumUnit }) {
  const { units, map, progress, next, partOf, partsOf, lessonsOf } = useCourse();
  const navigate = useNavigate();
  const index = () => units.indexOf(props.level);
  /** The lesson of this level that comes next, also when the course goes on in another level. */
  const own = createMemo(() => nextLesson(progress(), { lessons: props.level.lessons, map }));
  return (
    <LevelLight unitId={props.level.unit.id}>
      <Title page={props.level.unit.metadata.title} />
      <Stage
        class="-mx-5 h-[38svh] min-h-48 md:mx-0"
        run={places => places.level(props.level.unit.id)}
        label={`The part of the formula that belongs to this level: ${formulaPart(props.level.unit.id)?.name ?? ''}. ${count(progress(), props.level.lessons)} are finished and lit.`}
        body={index()}
        onPick={id => {
          const part = partOf(id);
          if (part) navigate(links.part(part));
        }}
      />
      <p class="flex items-center gap-2 text-base text-muted">
        <Icon name={levelIcon(props.level.unit.id)} isOn /> Level {index()}
      </p>
      <h1 class="text-title">{props.level.unit.metadata.title}</h1>
      <p class="mt-2">{props.level.unit.metadata.summary}</p>
      <Show when={formulaPart(props.level.unit.id)}>
        {part => (
          <p class="mt-2 text-base text-muted">
            In the formula: {part().name}. {part().why}
          </p>
        )}
      </Show>
      <Show when={own() ?? next()}>
        {lesson => (
          <a href={links.lesson(lesson())} class="button mt-4 w-full max-w-md">
            <span>
              {own() ? (progress().nodes[lesson().nodeId] || doneIn(progress(), props.level) > 0 ? 'Continue' : 'Start') : `Continue with level ${units.findIndex(({ unit }) => unit.id === lesson().unitId)}`}
              <span class="sr-only">: {lesson().metadata.title}</span>
            </span>
          </a>
        )}
      </Show>
      <ol class={['mt-5 grid gap-3 md:grid-cols-2 md:gap-4', { 'xl:grid-cols-3': partsOf(props.level).length !== 4 }]}>
        <For each={partsOf(props.level)}>
          {part => {
            const done = () => doneIn(progress(), { lessons: lessonsOf(part) });
            const isNow = () => part.lessonIds.some(id => id === next()?.id);
            return (
              <li>
                <a href={links.part(part)} class={['topic-card', { 'topic-card-now': isNow() }]}>
                  <TopicPicture part={part} />
                  <span class="leading-snug">
                    <Show when={isNow()}>
                      <span class="level-tag mb-1">Current unit</span>
                    </Show>
                    <span class={['block', isNow() ? 'font-bold' : 'font-semibold']}>{part.title}</span>
                    <span class="block text-base text-muted">{part.about}</span>
                  </span>
                  <span class="col-span-2 self-end text-base">
                    <LevelBar share={done() / part.lessonIds.length} />
                    <span class="mt-1.5 flex items-center gap-1">
                      <Show when={done() === part.lessonIds.length} fallback={count(progress(), lessonsOf(part))}>
                        <Icon name="check" /> All {part.lessonIds.length} lessons
                      </Show>
                    </span>
                  </span>
                </a>
              </li>
            );
          }}
        </For>
      </ol>
      <nav aria-label="Levels" class="mt-5 flex justify-between gap-3 text-base text-muted">
        <Show when={units[index() - 1]} fallback={<span />}>
          {before => (
            <a href={links.level(before().unit.id)} class="flex min-h-11 items-center gap-1 pr-3">
              <Icon name="back" /> Level {index() - 1}
            </a>
          )}
        </Show>
        <Show when={units[index() + 1]}>
          {after => (
            <a href={links.level(after().unit.id)} class="flex min-h-11 items-center gap-1 pl-3">
              Level {index() + 1} <Icon name="right" />
            </a>
          )}
        </Show>
      </nav>
    </LevelLight>
  );
}

/** A cluster of glass: four to eight lessons. */
export function Part() {
  const params = useParams();
  const { map } = useContext(CurriculumContext);
  const part = () => map.parts.find(candidate => partSlug(candidate) === params.part && unitSlug(candidate.unitId) === params.level);
  return (
    <Show when={part()} keyed fallback={<NotFound />}>
      {found => <OnePart part={found} />}
    </Show>
  );
}
function OnePart(props: { readonly part: CoursePart }) {
  const { units, lessons, progress, next, lessonsOf } = useCourse();
  const navigate = useNavigate();
  const own = () => lessonsOf(props.part);
  return (
    <LevelLight unitId={props.part.unitId}>
      <Title page={props.part.title} />
      <Stage
        class="-mx-5 h-[36svh] min-h-44 md:mx-0"
        run={places => places.part(props.part)}
        label={`The part of the formula that belongs to this unit. ${count(progress(), own())} are finished and lit.`}
        body={units.findIndex(({ unit }) => unit.id === props.part.unitId)}
        onPick={id => {
          const lesson = lessons.find(candidate => candidate.id === id);
          if (lesson && props.part.lessonIds.includes(id)) navigate(links.about(props.part, lesson));
        }}
      />
      <p class="text-base text-muted">{units.find(({ unit }) => unit.id === props.part.unitId)?.unit.metadata.title}</p>
      <h1 class="text-title">{props.part.title}</h1>
      <p class="mt-2">{props.part.purpose}</p>
      <ol class="mt-4 divide-y divide-line md:grid md:grid-cols-2 md:gap-x-10 md:divide-y-0">
        <For each={own()}>{lesson => <LessonRow lesson={lesson} href={links.about(props.part, lesson)} isNext={next() === lesson} />}</For>
      </ol>
    </LevelLight>
  );
}

/** What a lesson is about, before it starts, and every piece of glass that belongs to it. */
export function About() {
  const params = useParams();
  const { map, lessons } = useContext(CurriculumContext);
  const found = () => {
    const part = map.parts.find(candidate => partSlug(candidate) === params.part);
    const info = lessons.find(candidate => lessonSlug(candidate) === params.lesson && part?.lessonIds.includes(candidate.id));
    return part && info ? { part, info } : undefined;
  };
  return (
    <Show when={found()} keyed fallback={<NotFound />}>
      {({ part, info }) => <AboutLesson part={part} info={info} />}
    </Show>
  );
}

const KIND: Readonly<Record<Lesson['steps'][number]['type'], string>> = {
  story: 'Explanation',
  mcq: 'Multiple choice',
  'fill-number': 'Number question',
  'match-pairs': 'Matching question',
  'tap-build': 'Build an expression',
  'slider-lab': 'Interactive picture',
  'spot-error': 'Find the mistake',
};

function AboutLesson(props: { readonly part: CoursePart; readonly info: LessonInfo }) {
  const { units, lessons, map, progress, partOf } = useCourse();
  const { symbols } = useContext(CurriculumContext);
  const [step, setStep] = createSignal<number | null>(null);
  const named = (ids: readonly LessonId[]) => lessons.filter(({ id }) => ids.includes(id));
  const needs = () => named(map.needs[props.info.id] ?? []);
  const opens = () => lessons.filter(({ id }) => map.needs[id]?.includes(props.info.id));
  return (
    <LevelLight unitId={props.part.unitId}>
      <Title page={props.info.metadata.title} />
      <div class="split">
        <Stage
          class="-mx-5 h-[32svh] min-h-40"
          run={places => places.lesson(props.info.id)}
          label="The part of the formula that belongs to this lesson, with one piece for each step."
          body={units.findIndex(({ unit }) => unit.id === props.part.unitId)}
          onPick={(id, picked) => id === props.info.id && setStep(picked)}
        />
        <div>
          <p class="text-base text-muted">
            {props.part.title}, {props.info.metadata.estimatedMinutes} minutes
          </p>
          <div class="flex items-start justify-between gap-2">
            <h1 class="text-title">{props.info.metadata.title}</h1>
            <BookmarkButton id={props.info.id} name={props.info.metadata.title} />
          </div>
          <a href={links.lesson(props.info)} class="button mt-4">
            {isDone(progress(), props.info) ? 'Repeat lesson' : progress().nodes[props.info.nodeId] ? 'Continue' : 'Start lesson'}
          </a>
          <LessonLoader id={props.info.id} isInMain>
            {lesson => {
              /** How many pieces are lit. */
              const lit = () => (isDone(progress(), lesson) ? lesson.steps.length : resumeIndex(progress(), lesson));
              const own = () => symbols.filter(({ id }) => id === lesson.introducesSymbolId);
              return (
                <>
                  <div role="status">
                    <Show when={step() !== null && lesson.steps[step()!]}>
                      {found => (
                        <p class="card mt-4 p-5">
                          <strong>Step {step()! + 1}</strong> of {lesson.steps.length}: {KIND[found().type]}.{' '}
                          <Show when={step()! < lit()} fallback="Not finished.">
                            <a href={`${links.lesson(props.info)}?step=${step()! + 1}`} class="font-semibold text-primary underline">
                              Open step
                            </a>
                          </Show>
                        </p>
                      )}
                    </Show>
                  </div>
                  <h2 class="mt-7 text-xl">You will learn to</h2>
                  <ul class="mt-1 grid gap-1">
                    <For each={lesson.objectives}>
                      {({ statement }) => (
                        <li>
                          <RichText text={statement} />
                        </li>
                      )}
                    </For>
                  </ul>
                  <Show when={own().length > 0}>
                    <h2 class="mt-6 text-xl">New symbol</h2>
                    <div class="mt-2">
                      <SymbolChips symbols={own()} />
                    </div>
                  </Show>
                  <h2 class="mt-6 text-xl">Use in AI</h2>
                  <p class="mt-1">
                    <RichText text={lesson.aiApplications[0].title} />. <RichText text={lesson.aiApplications[0].explanation} />
                  </p>
                  <Ways title="Before this lesson" lessons={needs()} partOf={partOf} empty="No other lesson is needed." />
                  <Ways title="After this lesson" lessons={opens()} partOf={partOf} />
                  <a href={links.idea(props.info)} class="mt-2 inline-flex min-h-11 items-center gap-2 font-semibold text-primary">
                    <Icon name="map" /> Show on map
                  </a>
                  <details class="group mt-6">
                    <summary class="flex min-h-11 cursor-pointer items-center gap-4 text-xl">
                      <span class="flex-1">All {lesson.steps.length} steps</span>
                      <span class="text-2xl text-muted group-open:rotate-45" aria-hidden="true">
                        +
                      </span>
                    </summary>
                    <ol class="grid gap-1 pt-1">
                      <For each={lesson.steps}>
                        {({ type }, index) => (
                          <li class="flex min-h-11 items-center gap-3">
                            <Icon name={index() < lit() ? 'check' : 'open'} />
                            <Show
                              when={index() < lit()}
                              fallback={
                                <span class="text-muted">
                                  {KIND[type]}
                                  <span class="sr-only">, not finished</span>
                                </span>
                              }
                            >
                              <a href={`${links.lesson(props.info)}?step=${index() + 1}`} class="py-2 underline">
                                {KIND[type]}
                              </a>
                            </Show>
                          </li>
                        )}
                      </For>
                    </ol>
                  </details>
                </>
              );
            }}
          </LessonLoader>
        </div>
      </div>
    </LevelLight>
  );
}

function Ways(props: {
  readonly title: string;
  readonly lessons: readonly LessonInfo[];
  readonly partOf: (id: LessonId) => CoursePart | undefined;
  readonly empty?: string;
}) {
  return (
    <Show when={props.lessons.length > 0 || props.empty}>
      <h2 class="mt-6 text-xl">{props.title}</h2>
      <Show when={props.lessons.length > 0} fallback={<p class="mt-1">{props.empty}</p>}>
        <ul>
          <For each={props.lessons}>
            {lesson => (
              <li>
                <a href={links.about(props.partOf(lesson.id)!, lesson)} class="flex min-h-11 items-center underline">
                  {lesson.metadata.title}
                </a>
              </li>
            )}
          </For>
        </ul>
      </Show>
    </Show>
  );
}
