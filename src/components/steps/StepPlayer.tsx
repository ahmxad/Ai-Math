import { Match, Switch } from 'solid-js';
import type { LessonStep, LessonStepType } from '../../contracts/curriculum.ts';
import { FillNumber } from './FillNumber.tsx';
import { MatchPairs } from './MatchPairs.tsx';
import { Mcq } from './Mcq.tsx';
import { SliderLab } from './SliderLab.tsx';
import { SpotError } from './SpotError.tsx';
import type { StepProps } from './StepFrame.tsx';
import { Story } from './Story.tsx';
import { TapBuild } from './TapBuild.tsx';

/** Plays one step of any type. */
export function StepPlayer(props: StepProps<LessonStep>) {
  /** The step if it is of this type, so that each player receives its own type. */
  const as = <T extends LessonStepType>(type: T) =>
    props.step.type === type && (props.step as Extract<LessonStep, { type: T }>);
  return (
    <Switch>
      <Match when={as('story')}>{step => <Story {...props} step={step()} />}</Match>
      <Match when={as('mcq')}>{step => <Mcq {...props} step={step()} />}</Match>
      <Match when={as('tap-build')}>{step => <TapBuild {...props} step={step()} />}</Match>
      <Match when={as('match-pairs')}>{step => <MatchPairs {...props} step={step()} />}</Match>
      <Match when={as('fill-number')}>{step => <FillNumber {...props} step={step()} />}</Match>
      <Match when={as('slider-lab')}>{step => <SliderLab {...props} step={step()} />}</Match>
      <Match when={as('spot-error')}>{step => <SpotError {...props} step={step()} />}</Match>
    </Switch>
  );
}
