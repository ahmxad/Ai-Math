import { createSignal, For, Show } from 'solid-js';
import type { FillNumberStep } from '../../contracts/curriculum.ts';
import { gradeNumber } from '../../services/grading.ts';
import { evaluate, parseNumber, toLatex } from '../../services/math.ts';
import { createAttempt } from '../../state/attempt.ts';
import { Icon } from '../Icon.tsx';
import { RichText } from '../RichText.tsx';
import { StepFrame, type StepProps } from './StepFrame.tsx';

export function FillNumber(props: StepProps<FillNumberStep>) {
  const attempt = createAttempt();
  const [typed, setTyped] = createSignal('');
  const value = () => parseNumber(typed());
  /** A beginner sees no minus or decimal key until some plausible answer needs one. */
  const keys = () => {
    const possible = [props.step.answer, ...props.step.mistakes.map(mistake => mistake.value)].map(expr => evaluate(expr));
    return [
      ...'123456789',
      possible.some(number => number < 0) ? '−' : '',
      '0',
      'delete',
      ...(possible.some(number => !Number.isInteger(number)) ? ['.', '/'] : []),
    ];
  };
  const press = (key: string) => setTyped(text => (key === 'delete' ? text.slice(0, -1) : text + key));
  const check = () => {
    const number = value();
    if (number !== null) attempt.submit(gradeNumber(props.step, number));
  };

  return (
    <StepFrame
      {...props}
      question={{ attempt, canCheck: value() !== null, onCheck: check, onReveal: () => setTyped(''), waiting: 'Enter a number' }}
    >
      <Show
        when={!attempt.isOver()}
        fallback={
          <p class="rounded-card bg-right-soft p-4 text-center text-3xl">
            <RichText text={`$${toLatex(props.step.answer)}$`} />
          </p>
        }
      >
        {/* The keys below replace the phone's keyboard, which has no minus sign on iOS. */}
        <input
          type="text"
          inputmode="none"
          autocomplete="off"
          aria-label="Your answer"
          class="h-16 w-full rounded-card border-2 border-edge bg-surface text-center text-3xl"
          value={typed()}
          onInput={event => setTyped(event.currentTarget.value)}
          onKeyDown={event => event.key === 'Enter' && check()}
        />
        <div role="group" aria-label="Number keys" class="mx-auto mt-3 grid max-w-xs grid-cols-3 gap-2">
          <For each={keys()}>
            {key => (
              <Show when={key} fallback={<span />}>
                <button type="button" class="token" aria-label={KEY_NAMES[key]} onClick={() => press(key)}>
                  {key === 'delete' ? <Icon name="delete" /> : key}
                </button>
              </Show>
            )}
          </For>
        </div>
      </Show>
    </StepFrame>
  );
}

const KEY_NAMES: Readonly<Record<string, string>> = {
  delete: 'Delete the last digit',
  '−': 'minus',
  '.': 'decimal point',
  '/': 'divided by',
};
