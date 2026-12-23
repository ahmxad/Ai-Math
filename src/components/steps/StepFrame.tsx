import { createEffect, onSettled, Show, useContext } from 'solid-js';
import type { JSX } from '@solidjs/web';
import type { LessonStep, MistakeFeedback } from '../../contracts/curriculum.ts';
import type { StepResult } from '../../services/progress.ts';
import { formulasIn, symbolsIn } from '../../services/text.ts';
import type { Attempt } from '../../state/attempt.ts';
import { CurriculumContext } from '../../state/curriculum.ts';
import { Icon } from '../Icon.tsx';
import { RichText } from '../RichText.tsx';
import { SymbolChips } from '../SymbolDecoder.tsx';
import { Picture } from '../visuals/Picture.tsx';

/** What every step player receives. `onDone` gets null when there was nothing to answer. */
export interface StepProps<S extends LessonStep> {
  readonly step: S;
  readonly onDone: (result: StepResult | null) => void;
  /** Goes to the previous step. Absent on the first one. */
  readonly onBack?: () => void;
}

interface Question {
  readonly attempt: Attempt;
  readonly canCheck: boolean;
  readonly onCheck: () => void;
  /** Puts the right answer on the screen. */
  readonly onReveal: () => void;
  /** Said on the button while there is nothing to check yet. */
  readonly waiting?: string;
}

interface StepFrameProps extends StepProps<LessonStep> {
  /** Absent when the step only shows or explores something. */
  readonly question?: Question;
  /** Replaces the picture of the step. */
  readonly picture?: JSX.Element;
  readonly children?: JSX.Element;
}

/** After this many wrong tries, the learner may look at the answer. */
const TRIES_BEFORE_ANSWER = 2;

/** The layout and the flow shared by all steps: prompt, picture, answer, feedback, next. */
export function StepFrame(props: StepFrameProps) {
  const { symbols } = useContext(CurriculumContext);
  const isOver = () => props.question?.attempt.isOver() ?? true;
  const used = () => symbolsIn(formulasIn(props.step).join(' '), symbols);
  let heading!: HTMLHeadingElement;
  onSettled(() => heading.focus());

  const next = () => {
    const { question } = props;
    if (!question) return props.onDone(null);
    if (!isOver()) return question.onCheck();
    const tries = question.attempt.tries();
    props.onDone({ stepId: props.step.id, correct: tries === 1 && !question.attempt.isRevealed(), tries });
  };

  return (
    <>
      <main class="flex-1 px-5 pt-4 pb-8">
        <h1 ref={heading} tabindex="-1" class="mb-4 text-2xl">
          <RichText text={props.step.prompt} />
        </h1>
        {props.picture ?? <Picture visual={props.step.visual} />}
        <div class="mt-5">{props.children}</div>
        <Show when={props.question}>
          {question => (
            <Feedback
              attempt={question().attempt}
              onReveal={() => {
                question().onReveal();
                question().attempt.reveal();
              }}
            />
          )}
        </Show>
        <Show when={used().length > 0}>
          <div class="mt-6">
            <SymbolChips symbols={used()} />
          </div>
        </Show>
      </main>
      <footer class="sticky bottom-0 flex gap-3 border-t border-line bg-ground px-5 pt-3 pb-[calc(0.75rem+env(safe-area-inset-bottom))]">
        <Show when={props.onBack}>
          <button type="button" class="button button-quiet px-4" aria-label="Previous step" onClick={() => props.onBack?.()}>
            <Icon name="back" />
          </button>
        </Show>
        <button type="button" class="button flex-1" disabled={!isOver() && !props.question?.canCheck} onClick={next}>
          {isOver() ? 'Continue' : ((!props.question?.canCheck && props.question?.waiting) || 'Check')}
        </button>
      </footer>
    </>
  );
}

function Feedback(props: { readonly attempt: Attempt; readonly onReveal: () => void }) {
  let panel!: HTMLDivElement;
  const wrong = (): MistakeFeedback | undefined => {
    const grade = props.attempt.grade();
    return grade && !grade.correct ? grade.feedback : undefined;
  };
  const note = () => {
    const grade = props.attempt.grade();
    return grade?.correct ? grade.note : undefined;
  };
  // The panel can start below the visible part of a small screen.
  createEffect(
    () => props.attempt.grade() !== null || props.attempt.isRevealed(),
    isShown => {
      if (isShown) panel.scrollIntoView?.({ block: 'nearest', behavior: 'smooth' });
    },
  );
  return (
    <div ref={panel} role="status" class="scroll-mb-28">
      <Show when={props.attempt.grade()?.correct}>
        <div class="mt-5 rounded-card bg-right-soft p-5">
          <p class="flex items-center gap-2 text-xl font-bold text-right-ink">
            <Icon name="check" /> That’s right
          </p>
          <Show when={note()}>
            {text => (
              <p class="mt-2">
                It should be: <RichText text={text()} />
              </p>
            )}
          </Show>
        </div>
      </Show>
      <Show when={props.attempt.isRevealed()}>
        <p class="mt-5 rounded-card bg-primary-soft p-5">
          The answer is shown above. Take your time with it, then carry on. You can practise this lesson again whenever you
          like.
        </p>
      </Show>
      <Show when={wrong()}>
        {feedback => (
          <div class="mt-5 rounded-card bg-hint-soft p-5">
            <p class="flex items-center gap-2 text-xl font-bold text-hint-ink">
              <Icon name="hint" /> Not yet
            </p>
            <p class="mt-2">
              <RichText text={feedback().explanation} />
            </p>
            <p class="mt-3">
              <strong>An easy mix-up:</strong> <RichText text={feedback().misconception} />
            </p>
            <p class="mt-3">
              <strong>Try this:</strong> <RichText text={feedback().hint} />
            </p>
            <Show when={props.attempt.tries() >= TRIES_BEFORE_ANSWER}>
              <button type="button" class="button button-quiet mt-4 w-full" onClick={() => props.onReveal()}>
                Show me the answer
              </button>
            </Show>
          </div>
        )}
      </Show>
    </div>
  );
}
