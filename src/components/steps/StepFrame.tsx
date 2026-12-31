import { createEffect, createMemo, createSignal, onSettled, Show, useContext } from 'solid-js';
import type { JSX } from '@solidjs/web';
import type { LessonStep, MistakeFeedback } from '../../contracts/curriculum.ts';
import { scrollBehavior } from '../../services/motion.ts';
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
  /** The question was answered right. */
  readonly onRight?: () => void;
  /** Where a mistake in this step can be reported. */
  readonly report?: string;
}

interface Question {
  readonly attempt: Attempt;
  /** Shown after a right answer and after showing the answer. */
  readonly whyCorrect: string;
  readonly canCheck: boolean;
  readonly onCheck: () => void;
  /** Puts the right answer on the screen. */
  readonly onReveal: () => void;
  /** The last answer, repeated beside the feedback, because it can have left the screen. */
  readonly said?: string;
}

interface StepFrameProps extends StepProps<LessonStep> {
  /** Absent when the step only shows or explores something. */
  readonly question?: Question;
  /** Replaces the picture of the step. */
  readonly picture?: JSX.Element;
  /** A second picture, which explains the answer. It is below the answers on a phone, and with the first picture on a wide screen. */
  readonly explains?: (() => JSX.Element) | undefined;
  readonly children?: JSX.Element;
}

/** After this many wrong tries, the learner may look at the answer. */
const TRIES_BEFORE_ANSWER = 2;
/** More symbol buttons than this would push everything else off a phone. They wait behind one line. */
const MANY_SIGNS = 4;
/** Pixels between the bars that a question has to leave for the answers and the explanation if it stays there. */
const LEAST_ROOM = 144;
/** Milliseconds in which a second tap still belongs to the tap on "Check answer". */
export const DOUBLE_TAP = 400;

/** The layout and the flow shared by all steps: prompt, picture, answer, feedback, next. */
export function StepFrame(props: StepFrameProps) {
  const { symbols } = useContext(CurriculumContext);
  const isOver = () => props.question?.attempt.isOver() ?? true;
  const help = () => ('help' in props.step ? props.step.help : undefined);
  /** Without a picture, a wide screen has one column in the middle, also when an explanation comes later. */
  const hasPicture = () => Boolean(props.step.visual);
  const latex = () => formulasIn(props.step).join(' ');
  const used = () => symbolsIn(latex(), symbols);
  let main!: HTMLElement;
  let heading!: HTMLHeadingElement;
  let button!: HTMLButtonElement;
  let foot!: HTMLElement;
  let end!: HTMLDivElement;
  let overSince = -Infinity;
  const [hasMore, setMore] = createSignal(false);
  // As a memo, because `question` is a new object after every key, and only a new grade counts.
  const grade = createMemo(() => props.question?.attempt.grade() ?? null);
  /** The answer on the screen is still the wrong one, so there is nothing new to check. Every new grade sets it, and touching the answer clears it. */
  const [isStale, setStale] = createSignal(() => grade()?.correct === false);
  let staleSince = -Infinity;
  /** The height of the question, or null when it leaves too little room to stay at the top. */
  const [height, setHeight] = createSignal<number | null>(null);
  /** While a mistake is explained, the question stays below the bar, however far the page scrolls. */
  const staying = createMemo(() => (grade()?.correct === false ? height() : null));
  /** The height of the question on a wide screen, where the styles keep it at the top all the time. */
  const [wideHeight, setWideHeight] = createSignal<number | null>(null);
  onSettled(() => {
    // The page is at its top already. Scrolling to the question would hide a message above it.
    heading.focus({ preventScroll: true });
    // The bar at the bottom covers the page, so what is behind it does not count as visible.
    const observer = new IntersectionObserver(
      // A busy device reports several changes at once. Only the last one is true now.
      entries => {
        const { isIntersecting, boundingClientRect } = entries.at(-1)!;
        setMore(!isIntersecting && boundingClientRect.top > 0);
      },
      { rootMargin: `0px 0px -${foot.offsetHeight}px` },
    );
    observer.observe(end);
    return () => observer.disconnect();
  });
  onSettled(() => {
    const measure = () => {
      const left = window.innerHeight - main.offsetTop - foot.offsetHeight - heading.offsetHeight;
      setHeight(left >= LEAST_ROOM ? heading.offsetHeight : null);
      setWideHeight(window.matchMedia?.('(min-width: 64rem)').matches ? heading.offsetHeight : null);
    };
    measure();
    window.addEventListener('resize', measure);
    // The fonts of its formulas can arrive later.
    const watch = typeof ResizeObserver === 'undefined' ? undefined : new ResizeObserver(measure);
    watch?.observe(heading);
    return () => {
      window.removeEventListener('resize', measure);
      watch?.disconnect();
    };
  });
  createEffect(
    () => props.question !== undefined && isOver(),
    isAnswered => {
      if (!isAnswered) return;
      overSince = performance.now();
      // The control with the focus can be gone now, such as the number field.
      if (!document.activeElement || document.activeElement === document.body) button.focus({ preventScroll: true });
    },
  );

  createEffect(grade, now => {
    staleSince = performance.now();
    // The field that had the focus is away now.
    if (now?.correct === false && document.activeElement instanceof HTMLInputElement) button.focus({ preventScroll: true });
  });
  createEffect(
    () => wideHeight() ?? staying(),
    height => {
      if (height === null) return;
      // Whatever gets the focus or scrolls into view has to stop below it.
      const { style } = document.documentElement;
      style.scrollPaddingTop = `calc(4.5rem + env(safe-area-inset-top) + ${height}px)`;
      return () => void (style.scrollPaddingTop = '');
    },
  );
  createEffect(
    () => (grade()?.correct ? props.onRight : undefined),
    // In braces: what an effect returns is its cleanup.
    onRight => {
      onRight?.();
    },
  );

  const next = () => {
    const { question } = props;
    if (!question) return props.onDone(null);
    if (!isOver() && isStale()) {
      if (performance.now() - staleSince < DOUBLE_TAP) return;
      setStale(false);
      heading.focus({ preventScroll: true });
      return window.scrollTo({ top: 0, behavior: scrollBehavior() });
    }
    if (!isOver()) return question.onCheck();
    if (performance.now() - overSince < DOUBLE_TAP) return;
    const tries = question.attempt.tries();
    const mistake = question.attempt.mistake();
    props.onDone({ stepId: props.step.id, correct: tries === 1 && !question.attempt.isRevealed(), tries, ...(mistake && { mistake }) });
  };

  return (
    <>
      <main ref={main} class={['player-main', { 'player-plain': !hasPicture() }]}>
        <h1
          ref={heading}
          tabindex="-1"
          // Which question of how many, for whoever hears the page. The page around the step writes it.
          aria-describedby="position"
          class={[
            props.question ? 'text-xl' : 'mb-1 text-2xl',
            '-mx-5 px-5 pb-3',
            { 'sticky top-[calc(4rem+env(safe-area-inset-top))] z-5 player-question bg-ground shadow-[0_1px_0_var(--color-line)]': staying() !== null },
          ]}
        >
          <RichText text={props.step.prompt} />
        </h1>
        {/* Whatever changes the answer, in the picture or below it, makes it worth checking again. Until then the field for a number is away, so that the question and the explanation fit on one screen. */}
        <div class="group player-work" data-stale={isStale() ? '' : undefined} onInput={() => setStale(false)} onClick={() => setStale(false)} onPointerDown={() => setStale(false)} onKeyDown={() => setStale(false)}>
          <Show when={hasPicture() || props.explains}>
            <div class="player-picture">
              {props.picture ?? <Show when={props.step.visual}>{visual => <Picture visual={visual()} />}</Show>}
              <Show when={props.explains}>{explains => <div class="player-explains">{explains()()}</div>}</Show>
            </div>
          </Show>
          <div class="player-answer">{props.children}</div>
        </div>
        <Show when={help()}>
          {text => (
            <OnRequest label="Show help">
              <RichText text={text()} />
            </OnRequest>
          )}
        </Show>
        <Show when={props.question}>
          {question => (
            <Feedback
              attempt={question().attempt}
              said={question().said}
              whyCorrect={question().whyCorrect}
              hintWaits={help() !== undefined}
              onReveal={() => {
                question().onReveal();
                question().attempt.reveal();
              }}
            />
          )}
        </Show>
        <Show when={used().length > 0}>
          <div class="mt-6">
            <Show when={used().length > MANY_SIGNS} fallback={<SymbolChips symbols={used()} latex={latex()} />}>
              <OnRequest label="Show symbols">
                <SymbolChips symbols={used()} latex={latex()} />
              </OnRequest>
            </Show>
          </div>
        </Show>
        <Show when={props.report}>
          {href => (
            <p class="mt-6">
              <a href={href()} target="_blank" rel="noopener noreferrer" class="inline-flex min-h-11 items-center text-base text-muted underline">
                Report a mistake
                <span class="sr-only"> on GitHub</span>
              </a>
            </p>
          )}
        </Show>
        <div ref={end} />
      </main>
      <footer ref={foot} class={['player-foot', { 'player-plain': !hasPicture() }]}>
        <div class="player-keys">
          <Show when={props.onBack}>
            <button type="button" class="button button-quiet px-4" aria-label="Previous step" onClick={() => props.onBack?.()}>
              <Icon name="back" />
            </button>
          </Show>
          <button ref={button} data-testid="main-button" type="button" class="button flex-1" disabled={!isOver() && !props.question?.canCheck} onClick={next}>
            {isOver() ? 'Continue' : isStale() && props.question?.canCheck ? 'Try again' : 'Check answer'}
          </button>
          <Show when={hasMore()}>
            <button
              type="button"
              class="icon-button size-13 bg-primary-soft text-primary"
              aria-label="Scroll down"
              onClick={() => window.scrollBy({ top: window.innerHeight / 2, behavior: scrollBehavior() })}
            >
              <Icon name="down" />
            </button>
          </Show>
        </div>
      </footer>
    </>
  );
}

/** Text that waits until the learner asks for it. */
function OnRequest(props: { readonly label: string; readonly children: JSX.Element }) {
  return (
    <details class="mt-4">
      <summary class="button button-quiet w-full cursor-pointer">{props.label}</summary>
      <div class="mt-3">{props.children}</div>
    </details>
  );
}

function Feedback(props: {
  readonly attempt: Attempt;
  readonly said: string | undefined;
  readonly whyCorrect: string;
  /** The hint opens only when the learner asks for it. */
  readonly hintWaits: boolean;
  readonly onReveal: () => void;
}) {
  let panel!: HTMLDivElement;
  const wrong = (): MistakeFeedback | undefined => {
    const grade = props.attempt.grade();
    return grade && !grade.correct ? grade.feedback : undefined;
  };
  // As a memo: `attempt` is a new object after every key, and only a new grade may move the page.
  const shown = createMemo(() => props.attempt.isRevealed() || props.attempt.grade());
  // The panel can start below the visible part of a small screen.
  createEffect(shown, isShown => {
    if (!isShown) return;
    const { scrollPaddingTop, scrollPaddingBottom } = getComputedStyle(document.documentElement);
    // If it is higher than the room between the bars, its beginning counts.
    const isHigh = panel.offsetHeight > window.innerHeight - parseFloat(scrollPaddingTop) - parseFloat(scrollPaddingBottom);
    panel.scrollIntoView?.({ block: isHigh ? 'start' : 'nearest', behavior: scrollBehavior() });
  });
  return (
    <div ref={panel} role="status">
      <Show when={props.attempt.grade()?.correct}>
        <div class="mt-5 rounded-card bg-right-soft p-5">
          <p class="flex items-center gap-2 text-xl font-bold text-right-ink">
            <Icon name="check" /> Correct
          </p>
          <p class="mt-2">
            <RichText text={props.whyCorrect} />
          </p>
        </div>
      </Show>
      <Show when={props.attempt.isRevealed()}>
        <div class="mt-5 rounded-card bg-primary-soft p-5">
          <p class="text-xl font-bold">Explanation</p>
          <p class="mt-2">
            <RichText text={props.whyCorrect} />
          </p>
        </div>
      </Show>
      <Show when={wrong()}>
        {feedback => (
          <div class="mt-5 rounded-card bg-hint-soft p-5">
            <p class="flex flex-wrap items-center gap-x-2 text-xl font-bold text-hint-ink">
              <Icon name="hint" /> Not correct
              <Show when={props.said}>{said => <span class="text-base font-normal">Your answer: {said()}</span>}</Show>
            </p>
            <p class="mt-2">
              <RichText text={feedback().explanation} />
            </p>
            <Show when={props.hintWaits} fallback={<Hint feedback={feedback()} />}>
              <OnRequest label="Show hint">
                <Hint feedback={feedback()} />
              </OnRequest>
            </Show>
            <Show when={props.attempt.tries() >= TRIES_BEFORE_ANSWER}>
              <button type="button" class="button button-quiet mt-4 w-full" onClick={() => props.onReveal()}>
                Show answer
              </button>
            </Show>
          </div>
        )}
      </Show>
    </div>
  );
}

function Hint(props: { readonly feedback: MistakeFeedback }) {
  return (
    <>
      <Show when={props.feedback.misconception}>
        {reason => (
          <p class="mt-3">
            <RichText text={reason()} />
          </p>
        )}
      </Show>
      <p class="mt-3">
        <strong>Hint:</strong> <RichText text={props.feedback.hint} />
      </p>
    </>
  );
}
