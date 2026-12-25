import { createSignal } from 'solid-js';
import type { McqStep } from '../../contracts/curriculum.ts';
import { gradeMcq } from '../../services/grading.ts';
import { shuffle } from '../../services/shuffle.ts';
import { createAttempt } from '../../state/attempt.ts';
import { RichText } from '../RichText.tsx';
import { ChoiceList } from './ChoiceList.tsx';
import { StepFrame, type StepProps } from './StepFrame.tsx';

export function Mcq(props: StepProps<McqStep>) {
  const attempt = createAttempt();
  const [chosen, setChosen] = createSignal<string | null>(null);
  const [tried, setTried] = createSignal<readonly string[]>([]);
  const options = () =>
    shuffle(props.step.choices, props.step.id).map(({ id, label, correct }) => ({ id, label, isAnswer: correct }));

  const check = () => {
    const id = chosen();
    if (id === null) return;
    const grade = gradeMcq(props.step, id);
    if (!grade.correct) setTried(ids => [...ids.filter(other => other !== id), id]);
    attempt.submit(grade, props.step.choices.find(choice => choice.id === id)?.label);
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
        label="Answers"
        onChoose={setChosen}
      >
        {option => <RichText text={option.label} />}
      </ChoiceList>
    </StepFrame>
  );
}
