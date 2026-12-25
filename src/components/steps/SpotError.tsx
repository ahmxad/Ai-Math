import { createSignal, Show } from 'solid-js';
import type { SpotErrorStep } from '../../contracts/curriculum.ts';
import { gradeSpotError } from '../../services/grading.ts';
import { createAttempt } from '../../state/attempt.ts';
import { Icon } from '../Icon.tsx';
import { RichText } from '../RichText.tsx';
import { ChoiceList } from './ChoiceList.tsx';
import { StepFrame, type StepProps } from './StepFrame.tsx';

export function SpotError(props: StepProps<SpotErrorStep>) {
  const attempt = createAttempt();
  const [chosen, setChosen] = createSignal<string | null>(null);
  const [tried, setTried] = createSignal<readonly string[]>([]);
  const options = () => props.step.lines.map(line => ({ ...line, isAnswer: line.isError }));

  const check = () => {
    const id = chosen();
    if (id === null) return;
    const grade = gradeSpotError(props.step, id);
    if (!grade.correct) setTried(ids => [...ids.filter(other => other !== id), id]);
    const line = props.step.lines.find(other => other.id === id);
    attempt.submit(grade, line && `$${line.latex}$`);
  };

  return (
    <StepFrame
      {...props}
      question={{ attempt, whyCorrect: props.step.whyCorrect, canCheck: chosen() !== null, onCheck: check, onReveal: () => setChosen(null) }}
    >
      <ChoiceList
        options={options()}
        chosen={chosen()}
        tried={tried()}
        isOver={attempt.isOver()}
        label="Rows of the solution"
        answerIsMistake
        onChoose={setChosen}
      >
        {line => (
          <Show when={attempt.isOver() && line.isError && line} fallback={<RichText text={`$${line.latex}$`} />}>
            {mistake => (
              <>
                <span class="block text-base font-semibold text-hint-ink">Mistake</span>
                <span class="relative after:absolute after:inset-x-0 after:top-1/2 after:h-0.5 after:bg-hint-ink">
                  <RichText text={`$${mistake().latex}$`} />
                </span>
                <span class="mt-2 flex items-center gap-2 text-right-ink">
                  <Icon name="check" />
                  <span>
                    <span class="sr-only">Corrected: </span>
                    <RichText text={`$${mistake().corrected.latex}$`} />
                  </span>
                </span>
              </>
            )}
          </Show>
        )}
      </ChoiceList>
    </StepFrame>
  );
}
