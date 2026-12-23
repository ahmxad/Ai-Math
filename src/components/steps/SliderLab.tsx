import { createSignal } from 'solid-js';
import type { SliderLabStep } from '../../contracts/curriculum.ts';
import { gradeSlider } from '../../services/grading.ts';
import { evaluate, type Values } from '../../services/math.ts';
import { createAttempt } from '../../state/attempt.ts';
import { MovablePicture } from '../visuals/Picture.tsx';
import { StepFrame, type StepProps } from './StepFrame.tsx';

export function SliderLab(props: StepProps<SliderLabStep>) {
  const attempt = createAttempt();
  const parameters = () =>
    props.step.parameters.map(({ id, label, min, max, step, initial }) => ({
      id,
      label,
      min: evaluate(min),
      max: evaluate(max),
      step: evaluate(step),
      initial: evaluate(initial),
    }));
  const [moved, setMoved] = createSignal<Values>({});
  const values = (): Values => ({ ...Object.fromEntries(parameters().map(({ id, initial }) => [id, initial])), ...moved() });

  return (
    <StepFrame
      {...props}
      picture={
        <MovablePicture
          visual={props.step.visual}
          parameters={parameters()}
          values={values()}
          onChange={next => {
            if (props.step.goal && attempt.isOver()) return;
            setMoved(next);
            // What was said about the old position no longer fits.
            attempt.clear();
          }}
        />
      }
      question={
        props.step.goal
          ? {
              attempt,
              whyCorrect: props.step.goal.whyCorrect,
              canCheck: true,
              onCheck: () => {
                const { goal } = props.step;
                if (goal) attempt.submit(gradeSlider(goal, values()));
              },
              onReveal: () => {
                const { goal } = props.step;
                if (!goal) return;
                const reached = goal.targets.map(({ parameterId, target }) => [parameterId, evaluate(target)]);
                setMoved({ ...values(), ...Object.fromEntries(reached) });
              },
            }
          : undefined
      }
    />
  );
}
