import { createUniqueId, For, Show } from 'solid-js';
import type { JSX } from '@solidjs/web';
import { Icon } from '../Icon.tsx';

interface Option {
  readonly id: string;
  readonly isAnswer: boolean;
}

/** One choice out of several, as native radio buttons: arrow keys and screen readers just work. */
export function ChoiceList<T extends Option>(props: {
  readonly options: readonly T[];
  readonly chosen: string | null;
  readonly tried: readonly string[];
  /** Marks the answer and stops further changes. */
  readonly isOver: boolean;
  readonly label: string;
  /** In "find the mistake", the answer is a false line and must not look right. */
  readonly answerIsMistake?: boolean;
  readonly onChoose: (id: string) => void;
  readonly children: (option: T) => JSX.Element;
}) {
  const name = createUniqueId();
  const isTried = (option: T) => props.tried.includes(option.id);
  const isShown = (option: T) => props.isOver && option.isAnswer;
  return (
    <div role="radiogroup" aria-label={props.label} class="grid grid-cols-1 gap-3">
      <For each={props.options}>
        {option => (
          <label
            data-testid={isShown(option) ? (props.answerIsMistake ? 'the-mistake' : 'right-answer') : undefined}
            class={['choice', { [props.answerIsMistake ? 'choice-mistake' : 'choice-answer']: isShown(option), 'choice-tried': isTried(option) }]}
          >
            <input
              type="radio"
              class="choice-dot"
              name={name}
              value={option.id}
              checked={props.chosen === option.id}
              disabled={props.isOver}
              onChange={() => props.onChoose(option.id)}
            />
            <span class="min-w-0 flex-1 overflow-x-auto overflow-y-hidden">{props.children(option)}</span>
            <Show when={isShown(option) && !props.answerIsMistake}>
              <span class="text-right-ink">
                <Icon name="check" />
                <span class="sr-only">Correct answer</span>
              </span>
            </Show>
            <Show when={isTried(option)}>
              <span class="text-base text-muted">Tried</span>
            </Show>
          </label>
        )}
      </For>
    </div>
  );
}
