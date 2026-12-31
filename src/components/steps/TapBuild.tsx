import { createSignal, For, Show } from 'solid-js';
import type { TapBuildStep } from '../../contracts/curriculum.ts';
import { gradeTapBuild } from '../../services/grading.ts';
import { shuffle } from '../../services/shuffle.ts';
import { createAttempt } from '../../state/attempt.ts';
import { RichText } from '../RichText.tsx';
import { StepFrame, type StepProps } from './StepFrame.tsx';

export function TapBuild(props: StepProps<TapBuildStep>) {
  const attempt = createAttempt();
  const [order, setOrder] = createSignal<readonly string[]>([]);
  const tray = () =>
    shuffle(props.step.tokens, props.step.id, tokens => gradeTapBuild(props.step, tokens.map(({ id }) => id)).correct);
  const label = (id: string) => props.step.tokens.find(token => token.id === id)?.label ?? '';
  const toggle = (id: string) => {
    if (attempt.isOver()) return;
    setOrder(ids => (ids.includes(id) ? ids.filter(other => other !== id) : [...ids, id]));
  };
  let parts!: HTMLElement;
  /** The piece disappears with the focus on it, so the focus goes to its place among the parts. */
  const remove = (id: string) => {
    toggle(id);
    if (!attempt.isOver()) [...parts.querySelectorAll('button')].find(({ value }) => value === id)?.focus();
  };

  return (
    <StepFrame
      {...props}
      question={{
        attempt,
        whyCorrect: props.step.whyCorrect,
        canCheck: order().length > 0,
        onCheck: () => attempt.submit(gradeTapBuild(props.step, order())),
        onReveal: () => setOrder(props.step.answers[0]),
      }}
    >
      <div
        role="group"
        aria-label="Your answer"
        class={[
          'flex min-h-20 flex-wrap items-center justify-center gap-2 rounded-card border-2 border-dashed p-3',
          attempt.isOver() ? 'border-right-ink bg-right-soft' : 'border-edge',
        ]}
      >
        <For each={order()} fallback={<span class="text-muted">Tap the parts below</span>}>
          {id => (
            <button type="button" class="token" onClick={() => remove(id)}>
              <span class="sr-only">Remove </span>
              <span>
                <RichText text={label(id)} />
              </span>
            </button>
          )}
        </For>
      </div>
      <Show when={!attempt.isOver()}>
        <div ref={element => (parts = element)} role="group" aria-label="Parts" class="mt-4 flex flex-wrap justify-center gap-2">
          <For each={tray()}>
            {token => (
              // A used piece keeps its place, so nothing jumps and the keyboard focus is not lost.
              <button
                type="button"
                value={token.id}
                class="token aria-pressed:opacity-30"
                aria-pressed={order().includes(token.id) ? 'true' : 'false'}
                onClick={() => toggle(token.id)}
              >
                <span>
                  <RichText text={token.label} />
                </span>
              </button>
            )}
          </For>
        </div>
      </Show>
    </StepFrame>
  );
}
