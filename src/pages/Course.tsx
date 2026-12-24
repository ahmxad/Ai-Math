import { useNavigate, useParams } from '@solidjs/router';
import { createMemo, createSignal, For, Show, useContext } from 'solid-js';
import { Icon, levelIcon } from '../components/Icon.tsx';
import { LessonLoader } from '../components/LessonLoader.tsx';
import { LessonRow } from '../components/LessonRow.tsx';
import { RichText } from '../components/RichText.tsx';
import { Stage } from '../components/Stage.tsx';
import { SymbolChips } from '../components/SymbolDecoder.tsx';
import { Title } from '../components/Title.tsx';
import type { CoursePart, Lesson, LessonId } from '../contracts/curriculum.ts';
import type { CurriculumUnit, LessonInfo } from '../services/content.ts';
import { formulaPart } from '../services/formula.ts';
import { doneIn, isDone, nextLesson } from '../services/journey.ts';
import { lessonSlug, links, partSlug, unitSlug } from '../services/links.ts';
import { resumeIndex } from '../services/progress.ts';
import { CurriculumContext } from '../state/curriculum.ts';
import { ProgressContext } from '../state/progress.ts';
import { NotFound } from './NotFound.tsx';

/** What the four pages of the course share. */
function useCourse() {
  const { units, lessons, map } = useContext(CurriculumContext);
  const { progress } = useContext(ProgressContext);
  const next = createMemo(() => nextLesson(progress(), lessons));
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

/** The whole formula. Touching a piece flies to its level. */
export function Course() {
  const { units, lessons, progress, next, partOf } = useCourse();
  const navigate = useNavigate();
  const isStarted = () => units.some(({ lessons: own }) => own.every(lesson => isDone(progress(), lesson)));
  return (
    <>
      <Title page="Course" />
      <h1 class="sr-only">Course</h1>
      <Stage
        class="-mx-5 h-[40svh] min-h-52"
        label={`The whole formula. ${count(progress(), lessons)} are lit. Every level is one part of it.`}
        body={Math.max(0, units.findIndex(({ unit }) => unit.id === next()?.unitId))}
        onPick={id => navigate(links.level(partOf(id)!.unitId))}
      />
      <Show
        when={isStarted()}
        fallback={
          <p class="mt-1 text-center">
            You do not need to understand this picture yet. It is the formula with which an AI like ChatGPT finds out which words matter to each other. Each level lights one part of it.{' '}
            <strong>Start with {units[0]?.unit.metadata.title}.</strong>
          </p>
        }
      >
        <p class="mt-1 text-center text-base text-muted">Each level lights one part. Touch a part to open its lessons.</p>
      </Show>
      <ol class="mt-4 grid gap-px">
        <For each={units}>
          {(level, index) => (
            <li>
              <a href={links.level(level.unit.id)} class="flex min-h-16 items-center gap-4 rounded-card py-2">
                <span class="w-14 flex-none text-center text-xl" style={{ color: doneIn(progress(), level) > 0 ? `color-mix(in oklab, var(--color-level-${index() + 1}), var(--color-ink) 35%)` : 'var(--color-muted)' }} aria-hidden="true">
                  <Show when={formulaPart(level.unit.id)} fallback={<Icon name={levelIcon(level.unit.id)} />}>
                    {part => <RichText text={`$${part().latex}$`} />}
                  </Show>
                </span>
                <span class="flex-1 leading-snug">
                  <span class={{ 'font-bold': next()?.unitId === level.unit.id }}>{level.unit.metadata.title}</span>
                  <span class="block text-base text-muted">
                    <Show when={doneIn(progress(), level) === level.lessons.length} fallback={count(progress(), level.lessons)}>
                      <span class="flex items-center gap-1 text-right-ink">
                        <Icon name="check" /> All {level.lessons.length} lessons
                      </span>
                    </Show>
                    <Show when={next()?.unitId === level.unit.id}>, you are here</Show>
                  </span>
                </span>
                <Icon name="right" />
              </a>
            </li>
          )}
        </For>
      </ol>
      <a href={links.allLessons} class="button button-quiet mt-6">
        <Icon name="list" /> All lessons as a list
      </a>
    </>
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
  const { units, progress, next, partOf, partsOf, lessonsOf } = useCourse();
  const navigate = useNavigate();
  const index = () => units.indexOf(props.level);
  return (
    <>
      <Title page={props.level.unit.metadata.title} />
      <Stage
        class="-mx-5 h-[38svh] min-h-48"
        run={places => places.level(props.level.unit.id)}
        label={`The part of the formula that belongs to this level: ${formulaPart(props.level.unit.id)?.name ?? ''}. ${count(progress(), props.level.lessons)} are lit.`}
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
      <Show when={doneIn(progress(), props.level) > 0 && formulaPart(props.level.unit.id)}>
        {part => (
          <p class="mt-2 text-base text-muted">
            In the formula it lights {part().name}. {part().why}
          </p>
        )}
      </Show>
      <ol class="mt-5 grid gap-px">
        <For each={partsOf(props.level)}>
          {part => (
            <li>
              <a href={links.part(part)} class="flex min-h-16 items-center gap-4 py-2">
                <span class="flex-1 leading-snug">
                  <span class={{ 'font-bold': part.lessonIds.some(id => id === next()?.id) }}>{part.title}</span>
                  <span class="block text-base text-muted">
                    {part.about}.{' '}
                    <Show when={doneIn(progress(), { lessons: lessonsOf(part) }) === part.lessonIds.length} fallback={count(progress(), lessonsOf(part))}>
                      <span class="flex items-center gap-1 text-right-ink">
                        <Icon name="check" /> All {part.lessonIds.length} lessons
                      </span>
                    </Show>
                  </span>
                </span>
                <Icon name="right" />
              </a>
            </li>
          )}
        </For>
      </ol>
      <nav aria-label="Levels" class="mt-6 flex justify-between gap-3">
        <Show when={units[index() - 1]} fallback={<span />}>
          {before => (
            <a href={links.level(before().unit.id)} class="button button-quiet">
              <Icon name="back" /> Level {index() - 1}
            </a>
          )}
        </Show>
        <Show when={units[index() + 1]}>
          {after => (
            <a href={links.level(after().unit.id)} class="button button-quiet">
              Level {index() + 1} <Icon name="right" />
            </a>
          )}
        </Show>
      </nav>
    </>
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
    <>
      <Title page={props.part.title} />
      <Stage
        class="-mx-5 h-[36svh] min-h-44"
        run={places => places.part(props.part)}
        label={`The glass of this unit. ${count(progress(), own())} are lit.`}
        body={units.findIndex(({ unit }) => unit.id === props.part.unitId)}
        onPick={id => {
          const lesson = lessons.find(candidate => candidate.id === id);
          if (lesson && props.part.lessonIds.includes(id)) navigate(links.about(props.part, lesson));
        }}
      />
      <p class="text-base text-muted">{props.part.about}</p>
      <h1 class="text-title">{props.part.title}</h1>
      <p class="mt-2">{props.part.purpose}</p>
      <ol class="mt-4 divide-y divide-line">
        <For each={own()}>{lesson => <LessonRow lesson={lesson} href={links.about(props.part, lesson)} isNext={next() === lesson} />}</For>
      </ol>
    </>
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
  story: 'Something to read',
  mcq: 'A choice',
  'fill-number': 'A number to find',
  'match-pairs': 'Pairs to match',
  'tap-build': 'A formula to build',
  'slider-lab': 'A picture to move',
  'spot-error': 'A mistake to find',
};

function AboutLesson(props: { readonly part: CoursePart; readonly info: LessonInfo }) {
  const { units, lessons, map, progress, partOf } = useCourse();
  const { symbols } = useContext(CurriculumContext);
  const [step, setStep] = createSignal<number | null>(null);
  const named = (ids: readonly LessonId[]) => lessons.filter(({ id }) => ids.includes(id));
  const needs = () => named(map.needs[props.info.id] ?? []);
  const opens = () => lessons.filter(({ id }) => map.needs[id]?.includes(props.info.id));
  return (
    <>
      <Title page={props.info.metadata.title} />
      <Stage
        class="-mx-5 h-[32svh] min-h-40"
        run={places => places.lesson(props.info.id)}
        label="The pieces of glass of this lesson, one for each step."
        body={units.findIndex(({ unit }) => unit.id === props.part.unitId)}
        onPick={(id, picked) => id === props.info.id && setStep(picked)}
      />
      <p class="text-base text-muted">
        About {props.info.metadata.estimatedMinutes} minutes, in “{props.part.title}”
      </p>
      <h1 class="text-title">{props.info.metadata.title}</h1>
      <a href={links.lesson(props.info)} class="button mt-4">
        {isDone(progress(), props.info) ? 'Practise again' : progress().nodes[props.info.nodeId] ? 'Continue' : 'Start'}
      </a>
      <LessonLoader id={props.info.id}>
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
                      <strong>Step {step()! + 1}</strong> of {lesson.steps.length}. {KIND[found().type]}.{' '}
                      <Show when={step()! < lit()} fallback="Not lit yet.">
                        You lit it.{' '}
                        <a href={`${links.lesson(props.info)}?step=${step()! + 1}`} class="font-semibold text-primary underline">
                          See this step again
                        </a>
                      </Show>
                    </p>
                  )}
                </Show>
              </div>
              <h2 class="mt-7 text-xl">You will be able to</h2>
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
              <h2 class="mt-6 text-xl">Where AI uses it</h2>
              <p class="mt-1">
                <RichText text={lesson.aiApplications[0].title} />. <RichText text={lesson.aiApplications[0].explanation} />
              </p>
              <Ways title="Builds on" lessons={needs()} partOf={partOf} empty="Nothing. You can start here." />
              <Ways title="Opens up" lessons={opens()} partOf={partOf} />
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
                              <span class="sr-only">, not lit yet</span>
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
    </>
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
