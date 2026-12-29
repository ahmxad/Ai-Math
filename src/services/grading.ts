import type {
  LessonStep,
  FillNumberStep,
  MatchPairsStep,
  McqStep,
  MistakeFeedback,
  Rational,
  SliderGoal,
  SpotErrorStep,
  TapBuildStep,
} from '../contracts/curriculum.ts';
import { evaluate, type Values } from './math.ts';

export type Grade =
  | { readonly correct: true }
  | { readonly correct: false; readonly feedback: MistakeFeedback };

const RIGHT: Grade = { correct: true };
const wrong = (feedback: MistakeFeedback): Grade => ({ correct: false, feedback });

const sameOrder = (a: readonly string[], b: readonly string[]) =>
  a.length === b.length && a.every((id, index) => id === b[index]);

/** The tiny margin only absorbs floating-point noise. */
const isClose = (value: number, target: number, tolerance?: Rational) =>
  Math.abs(value - target) <= (tolerance ? evaluate(tolerance) : 0) + 1e-9;

export function gradeMcq(step: McqStep, choiceId: string): Grade {
  const choice = step.choices.find(({ id }) => id === choiceId);
  if (!choice) throw new Error(`${step.id} has no choice ${choiceId}`);
  return choice.correct ? RIGHT : wrong(choice.feedback);
}

export function gradeTapBuild(step: TapBuildStep, order: readonly string[]): Grade {
  if (step.answers.some(answer => sameOrder(answer, order))) return RIGHT;
  const known = step.mistakes.find(mistake => sameOrder(mistake.order, order));
  return wrong(known?.feedback ?? step.fallbackFeedback);
}

export function gradePair(step: MatchPairsStep, leftPairId: string, rightPairId: string): Grade {
  if (leftPairId === rightPairId) return RIGHT;
  const known = step.mistakes.find(
    mistake => mistake.leftPairId === leftPairId && mistake.rightPairId === rightPairId,
  );
  return wrong(known?.feedback ?? step.fallbackFeedback);
}

/** Whether a number is a target such as 1/3, typed with only two or more of its decimals: 0.33 or 0.333. */
function isShortened(value: number, target: number): boolean {
  const places = String(value).split('.')[1]?.length ?? 0;
  return places >= 2 && Math.abs(value - target) < 10 ** -places - 1e-9;
}

export function gradeNumber(step: FillNumberStep, value: number): Grade {
  if (isClose(value, evaluate(step.answer), step.tolerance)) return RIGHT;
  const known =
    step.mistakes.find(mistake => isClose(value, evaluate(mistake.value))) ??
    (step.notation === 'decimal' ? step.mistakes.find(mistake => isShortened(value, evaluate(mistake.value))) : undefined);
  return wrong(known?.feedback ?? step.fallbackFeedback);
}

export function gradeSlider(goal: SliderGoal, values: Values): Grade {
  const at = (id: string) => values[id] ?? NaN;
  if (goal.targets.every(({ parameterId, target, tolerance }) => isClose(at(parameterId), evaluate(target), tolerance))) {
    return RIGHT;
  }
  const known = goal.mistakes.find(mistake =>
    Object.entries(mistake.values).every(([id, value]) => isClose(at(id), evaluate(value))),
  );
  return wrong(known?.feedback ?? goal.fallbackFeedback);
}

export function gradeSpotError(step: SpotErrorStep, lineId: string): Grade {
  const line = step.lines.find(({ id }) => id === lineId);
  if (!line) throw new Error(`${step.id} has no line ${lineId}`);
  return line.isError ? RIGHT : wrong(line.feedback);
}

/** Whether a step asks for an answer. A picture without a goal is only for playing. */
export const isQuestion = (step: LessonStep) => step.type !== 'story' && !(step.type === 'slider-lab' && step.goal === null);
