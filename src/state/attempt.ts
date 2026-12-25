import { createSignal, type Accessor } from 'solid-js';
import type { Mistake } from '../contracts/progress.ts';
import type { Grade } from '../services/grading.ts';

/** One learner working on one question. Tries are unlimited. */
export interface Attempt {
  /** The result of the last check, or null when there is nothing to say. */
  readonly grade: Accessor<Grade | null>;
  readonly tries: Accessor<number>;
  /** The learner asked to see the answer. */
  readonly isRevealed: Accessor<boolean>;
  /** Answered or revealed: the learner can move on. */
  readonly isOver: Accessor<boolean>;
  /** The first wrong answer, for the notebook of mistakes. */
  readonly mistake: Accessor<Pick<Mistake, 'said' | 'why'> | undefined>;
  /** `said` is the answer as text, where it is one. */
  readonly submit: (grade: Grade, said?: string) => void;
  readonly clear: () => void;
  readonly reveal: () => void;
}

export function createAttempt(): Attempt {
  const [grade, setGrade] = createSignal<Grade | null>(null);
  const [tries, setTries] = createSignal(0);
  const [isRevealed, setRevealed] = createSignal(false);
  const [mistake, setMistake] = createSignal<Pick<Mistake, 'said' | 'why'>>();
  return {
    grade,
    tries,
    isRevealed,
    isOver: () => isRevealed() || grade()?.correct === true,
    mistake,
    submit(result, said) {
      if (!result.correct) setMistake(first => first ?? { said: said ?? null, why: result.feedback.explanation });
      setTries(count => count + 1);
      setGrade(result);
    },
    clear: () => setGrade(null),
    reveal() {
      setGrade(null);
      setRevealed(true);
    },
  };
}
