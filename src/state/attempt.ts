import { createSignal, type Accessor } from 'solid-js';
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
  readonly submit: (grade: Grade) => void;
  readonly clear: () => void;
  readonly reveal: () => void;
}

export function createAttempt(): Attempt {
  const [grade, setGrade] = createSignal<Grade | null>(null);
  const [tries, setTries] = createSignal(0);
  const [isRevealed, setRevealed] = createSignal(false);
  return {
    grade,
    tries,
    isRevealed,
    isOver: () => isRevealed() || grade()?.correct === true,
    submit(result) {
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
