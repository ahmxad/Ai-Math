import { For, Show } from 'solid-js';
import type { StoryStep } from '../../contracts/curriculum.ts';
import { Formula, RichText } from '../RichText.tsx';
import { StepFrame, type StepProps } from './StepFrame.tsx';

export function Story(props: StepProps<StoryStep>) {
  return (
    <StepFrame {...props}>
      <For each={props.step.body}>
        {paragraph => (
          <p class="mb-3">
            <RichText text={paragraph} />
          </p>
        )}
      </For>
      <Show when={props.step.latex}>{latex => <Formula latex={latex()} />}</Show>
    </StepFrame>
  );
}
