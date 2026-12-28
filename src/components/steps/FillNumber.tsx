import { createMemo, createSignal, For, Show } from 'solid-js';
import type { FillNumberStep } from '../../contracts/curriculum.ts';
import { walkInWords, walkOf } from '../../services/light-walk.ts';
import { gradeNumber } from '../../services/grading.ts';
import { evaluate, formatNumber, parseNumber, toLatex } from '../../services/math.ts';
import { createAttempt } from '../../state/attempt.ts';
import { Icon } from '../Icon.tsx';
import { RichText } from '../RichText.tsx';
import { LightWalk } from '../visuals/LightWalk.tsx';
import { StepFrame, type StepProps } from './StepFrame.tsx';

export function FillNumber(props: StepProps<FillNumberStep>) {
  const attempt = createAttempt();
  const [typed, setTyped] = createSignal('');
  const value = () => parseNumber(typed());
  const isDecimal = () => props.step.notation === 'decimal';
  /** A beginner sees no minus, slash or decimal point until some plausible answer needs one. */
  const keys = () => {
    const possible = [props.step.answer, ...props.step.mistakes.map(mistake => mistake.value)].map(expr => evaluate(expr));
    const minus = possible.some(number => number < 0) ? '−' : '';
    const part = possible.some(number => !Number.isInteger(number)) ? (isDecimal() ? '.' : '/') : '';
    return [...'1234567890', minus, part, 'delete'].filter(Boolean);
  };
  /** A sum of products has a second picture: its rods of glass and their shadow. */
  const walk = createMemo(() =>
    props.step.check.kind === 'numeric' ? walkOf(props.step.check.expression, props.step.mistakes.map(({ value }) => evaluate(value))) : null,
  );
  /** Every wrong try lights one more product, but never the last one: that would show the answer. */
  const lit = (parts: number) => (attempt.isOver() ? parts : Math.min(attempt.tries(), parts - 1));
  /** Before the first answer the picture would be an empty line, which explains nothing. */
  const hasLight = createMemo(() => lit(walk()?.parts.length ?? 0) > 0);
  const [said, setSaid] = createSignal<string>();
  const press = (key: string) => setTyped(text => (key === 'delete' ? text.slice(0, -1) : text + key));
  const check = () => {
    const number = value();
    if (number === null) return;
    setSaid(typed());
    attempt.submit(gradeNumber(props.step, number), typed());
  };

  const Walk = () => (
    <Show when={walk()}>
      {found => (
        <>
          <LightWalk walk={found()} lit={lit(found().parts.length)} mark={attempt.isOver() ? evaluate(props.step.answer) : value()} />
          <Show when={lit(found().parts.length)} keyed>
            {parts => (
              // The words come when the last shadow has fallen.
              <p class="light-said text-center text-base text-muted" style={{ '--delay': `${parts * 420}ms` }}>
                {walkInWords(found(), parts)}
              </p>
            )}
          </Show>
        </>
      )}
    </Show>
  );

  return (
    <StepFrame
      {...props}
      question={{ attempt, whyCorrect: props.step.whyCorrect, canCheck: value() !== null, onCheck: check, onReveal: () => setTyped(''), said: said() }}
      explains={hasLight() ? Walk : undefined}
    >
      <Show
        when={!attempt.isOver()}
        fallback={
          <p class="rounded-card bg-right-soft p-4 text-center text-3xl">
            <RichText text={`$${isDecimal() ? formatNumber(evaluate(props.step.answer), 6) : toLatex(props.step.answer)}$`} />
          </p>
        }
      >
        <div class="group-data-stale:hidden">
          {/* The keys below replace the phone's keyboard, which has no minus sign on iOS. */}
          <input
            type="text"
            inputmode="none"
            autocomplete="off"
            aria-label="Your answer"
            class="h-12 w-full rounded-card border-2 border-edge bg-surface text-center font-(family-name:--font-tick) text-3xl"
            value={typed()}
            onInput={event => setTyped(event.currentTarget.value)}
            onKeyDown={event => event.key === 'Enter' && check()}
          />
          {/* With 13 keys, six in a row would leave one alone. */}
          <div role="group" aria-label="Number keys" class={['mx-auto mt-2 grid max-w-md gap-[3px]', keys().length > 12 ? 'grid-cols-5' : 'grid-cols-6']}>
            <For each={keys()}>
              {key => (
                <button type="button" class="token min-w-0 px-0" aria-label={KEY_NAMES[key]} onClick={() => press(key)}>
                  {key === 'delete' ? <Icon name="delete" /> : key}
                </button>
              )}
            </For>
          </div>
          <Show when={keys().includes('/')}>
            <p class="mt-3 text-center text-base text-muted">
              Use / to write a fraction. For example, 3/4 is three quarters.
            </p>
          </Show>
        </div>
      </Show>
    </StepFrame>
  );
}

const KEY_NAMES: Readonly<Record<string, string>> = {
  delete: 'Delete last digit',
  '−': 'minus',
  '.': 'decimal point',
  '/': 'divided by',
};
