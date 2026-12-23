import { createSignal } from 'solid-js';
import type { SpotErrorStep } from '../../contracts/curriculum.ts';
import { gradeSpotError } from '../../services/grading.ts';
import { createAttempt } from '../../state/attempt.ts';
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
    attempt.submit(grade);
  };

  return (
    <StepFrame
      {...props}
      question={{ attempt, canCheck: chosen() !== null, onCheck: check, onReveal: () => setChosen(null), waiting: 'Tap the wrong line' }}
    >
      <ChoiceList
        options={options()}
        chosen={chosen()}
        tried={tried()}
        isOver={attempt.isOver()}
        label="Lines of the solution"
        onChoose={setChosen}
      >
        {line => (
          <>
            <RichText text={`$${line.latex}$`} />
            {attempt.isRevealed() && line.isError && (
              <span class="mt-1 block">
                It should be: <RichText text={line.correction} />
              </span>
            )}
          </>
        )}
      </ChoiceList>
    </StepFrame>
  );
}
