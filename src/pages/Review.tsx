import { useLocation, useParams } from '@solidjs/router';
import { createMemo, createSignal, For, onSettled, Show, useContext } from 'solid-js';
import { LessonLoader } from '../components/LessonLoader.tsx';
import { PlayerHeader } from '../components/PlayerHeader.tsx';
import { StepPlayer } from '../components/steps/StepPlayer.tsx';
import { Title } from '../components/Title.tsx';
import type { Lesson, LessonStep } from '../contracts/curriculum.ts';
import type { LearnerProgress } from '../contracts/progress.ts';
import type { LessonInfo } from '../services/content.ts';
import { isQuestion } from '../services/grading.ts';
import { isDone } from '../services/journey.ts';
import { asked, lessonSlug, links, reportLink, partSlug } from '../services/links.ts';
import { mistakesOf, noteMistake, recordRepeat, type StepResult } from '../services/progress.ts';
import { dueReviews, nextReviewAt, onDay, recordReview, reviewStep, ROUND } from '../services/reviews.ts';
import { earnBadges } from '../services/rewards.ts';
import { shuffle } from '../services/shuffle.ts';
import { CurriculumContext } from '../state/curriculum.ts';
import { ProgressContext } from '../state/progress.ts';
import { NotFound } from './NotFound.tsx';

interface Item {
  readonly lesson: LessonInfo;
  /** Tells two questions apart. */
  readonly key: string;
  readonly pick: (lesson: Lesson) => LessonStep;
}
/** What a round is made of. */
type Kind = 'review' | 'mistakes' | 'topic';
interface Answered {
  readonly key: string;
  readonly lesson: LessonInfo;
  readonly isRight: boolean;
}

/** A short round of questions from finished lessons. */
export function Review() {
  const { lessons } = useContext(CurriculumContext);
  const { progress } = useContext(ProgressContext);
  const openedAt = new Date();
  return (
    <Round
      kind="review"
      // An answer moves its lesson to a later day, so the first one that is due is always the next question.
      waiting={dueReviews(progress(), lessons, openedAt).map(({ lesson, card }) => ({
        lesson,
        key: `${lesson.id} ${card.reps}`,
        pick: loaded => reviewStep(loaded, card),
      }))}
      record={(saved, { lesson }, result, now) => noteMistake(recordReview(saved, lesson, result.correct, now), lesson.id, result, now)}
    />
  );
}

/** A round of questions that were wrong before, or only the one in the address. */
export function Repeat() {
  const { lessons } = useContext(CurriculumContext);
  const { progress } = useContext(ProgressContext);
  const location = useLocation();
  const openedAt = new Date().toISOString();
  const isWanted = (lesson: LessonInfo, stepId: string) => {
    const [slug, step] = [asked(location, 'lesson'), asked(location, 'step')];
    return slug === null || (slug === lessonSlug(lesson) && step === stepId);
  };
  return (
    <Round
      kind="mistakes"
      // A wrong answer writes the entry again, with a later time. So it waits for the next round.
      waiting={mistakesOf(progress(), lessons)
        .filter(({ mistake, lesson }) => mistake.madeAt < openedAt && isWanted(lesson, mistake.stepId))
        .map(({ mistake: { stepId }, lesson }) => ({
          lesson,
          key: `${lesson.id} ${stepId}`,
          pick: loaded => loaded.steps.find(({ id }) => id === stepId) ?? loaded.steps[0],
        }))}
      record={(saved, { lesson }, result, now) => recordRepeat(saved, lesson.id, result, now)}
    />
  );
}

/** Questions about one unit, in a new order each time. They come from its finished lessons, or from all of them when none is finished. */
export function Topic() {
  const params = useParams();
  const { lessons, map } = useContext(CurriculumContext);
  const { progress } = useContext(ProgressContext);
  const part = () => map.parts.find(candidate => partSlug(candidate) === params.topic);
  return (
    <Show
      when={part()}
      keyed
      fallback={
        <main class="mx-auto max-w-xl px-5 pt-10">
          <NotFound />
        </main>
      }
    >
      {found => {
        const [turn, setTurn] = createSignal(new Date().toISOString());
        /** Decided once for each round, because a round must not change while it runs. */
        const own = lessons.filter(({ id }) => found.lessonIds.includes(id));
        const pool = () => (own.some(lesson => isDone(progress(), lesson)) ? own.filter(lesson => isDone(progress(), lesson)) : own);
        const waiting = createMemo((): Item[] => {
          const order = shuffle(pool(), turn());
          return Array.from({ length: ROUND }, (_, index) => ({
            lesson: order[index % order.length]!,
            key: `${turn()} ${index}`,
            pick: loaded => {
              const questions = shuffle(loaded.steps.filter(isQuestion), turn());
              return questions[Math.floor(index / order.length) % questions.length] ?? loaded.steps[0];
            },
          }));
        });
        return (
          <Round
            kind="topic"
            name={found.title}
            waiting={waiting()}
            record={(saved, { lesson }, result, now) => recordRepeat(saved, lesson.id, result, now)}
            onAgain={() => setTurn(new Date().toISOString())}
          />
        );
      }}
    </Show>
  );
}

function Round(props: {
  readonly kind: Kind;
  /** The unit. */
  readonly name?: string;
  readonly onAgain?: () => void;
  /** The questions that are left, the next one first. */
  readonly waiting: readonly Item[];
  readonly record: (progress: LearnerProgress, item: Item, result: StepResult, now: Date) => LearnerProgress;
}) {
  const { lessons, badges } = useContext(CurriculumContext);
  const { change } = useContext(ProgressContext);
  const [answered, setAnswered] = createSignal<readonly Answered[]>([]);
  const left = createMemo(() => props.waiting.filter(({ key }) => !answered().some(old => old.key === key)).slice(0, ROUND - answered().length));
  const current = createMemo(() => left()[0], { equals: (a, b) => a?.key === b?.key });
  const total = () => answered().length + left().length;

  const done = (item: Item, stepId: string, result: StepResult | null) => {
    const now = new Date();
    // A lesson without a question shows a page to read again.
    const own = result ?? { stepId: stepId as StepResult['stepId'], correct: true, tries: 1 };
    void change(saved => earnBadges(props.record(saved, item, own, now), badges, lessons, now));
    setAnswered(before => [...before, { key: item.key, lesson: item.lesson, isRight: own.correct }]);
    window.scrollTo(0, 0);
  };

  return (
    <div class="player">
      <Title page={{ review: 'Review', mistakes: 'My mistakes', topic: `Practice: ${props.name}` }[props.kind]} />
      <PlayerHeader
        closeLabel={props.kind === 'review' ? 'Close review' : 'Close questions'}
        closeTo={props.kind === 'mistakes' ? links.mistakes : links.practice}
        share={total() === 0 ? 1 : answered().length / total()}
      />
      <Show
        when={current()}
        keyed
        fallback={
          <Outcome
            answered={answered()}
            kind={props.kind}
            name={props.name}
            onAgain={() => {
              setAnswered([]);
              props.onAgain?.();
            }}
          />
        }
      >
        {item => (
          <>
            <p id="position" class="player-position px-5 pt-2 text-base text-muted">
              Question {answered().length + 1} of {total()}: {item.lesson.metadata.title}
            </p>
            <LessonLoader id={item.lesson.id}>
              {loaded => <StepPlayer step={item.pick(loaded)} onDone={result => done(item, item.pick(loaded).id, result)} report={reportLink(loaded, item.pick(loaded))} />}
            </LessonLoader>
          </>
        )}
      </Show>
    </div>
  );
}

/** The end of a round, or what to say when there is nothing to review. */
function Outcome(props: { readonly answered: readonly Answered[]; readonly kind: Kind; readonly name: string | undefined; readonly onAgain: () => void }) {
  const { lessons } = useContext(CurriculumContext);
  const { progress } = useContext(ProgressContext);
  const next = () => nextReviewAt(progress(), lessons);
  const missed = () => props.answered.filter(({ isRight }) => !isRight);
  let heading!: HTMLHeadingElement;
  onSettled(() => heading.focus());
  const left = () => mistakesOf(progress(), lessons).length;
  const when = () => {
    if (props.kind === 'topic') return `Topic: ${props.name}.`;
    if (props.kind === 'mistakes')
      return left() === 0 ? 'There are no mistakes to repeat.' : `${left()} ${left() === 1 ? 'question is' : 'questions are'} left in your list.`;
    const at = next();
    if (at === null) return 'Questions from finished lessons return after a few days to help you remember them.';
    if (new Date(at) <= new Date()) return 'More questions are due.';
    return `The next review is on ${onDay(at)}.`;
  };
  return (
    <main class="player-page">
      <h1 ref={heading} tabindex="-1" class="text-title">
        {props.answered.length === 0
          ? props.kind === 'review'
            ? 'No reviews due'
            : left() === 0
              ? 'No questions left'
              : 'Question already answered'
          : props.kind === 'review'
            ? 'Review finished'
            : 'Practice finished'}
      </h1>
      <Show when={props.answered.length > 0}>
        <p class="mt-2">
          {props.answered.length - missed().length} of {props.answered.length} correct on the first try.
        </p>
      </Show>
      <p class="mt-2 text-muted">{when()}</p>
      <Show when={missed().length > 0}>
        <h2 class="mt-8 text-xl">Lessons to repeat</h2>
        <ul class="mt-3 grid gap-3">
          <For each={[...new Set(missed().map(({ lesson }) => lesson))]}>
            {lesson => (
              <li>
                <a href={links.lesson(lesson)} class="button button-quiet">
                  {lesson.metadata.title}
                </a>
              </li>
            )}
          </For>
        </ul>
      </Show>
      <div class="mt-8 grid gap-3">
        <Show when={props.kind === 'topic'}>
          <button type="button" class="button" onClick={() => props.onAgain()}>
            {ROUND} more questions
          </button>
          <a href={links.practice} class="button button-quiet">
            Choose topic
          </a>
        </Show>
        <Show when={props.kind === 'mistakes' && left() > 0}>
          <a href={links.mistakes} class="button button-quiet">
            Show my mistakes
          </a>
        </Show>
        <a href={links.home} class={['button', { 'button-quiet': props.kind === 'topic' }]}>
          Go to Today
        </a>
      </div>
    </main>
  );
}
