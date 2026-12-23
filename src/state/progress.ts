import { createContext, createSignal, type Accessor } from 'solid-js';
import type { LearnerProgress } from '../contracts/progress.ts';

export type ProgressChange = (progress: LearnerProgress) => LearnerProgress;

export interface ProgressState {
  readonly progress: Accessor<LearnerProgress>;
  /** True while the latest changes exist only in this open page. */
  readonly unsaved: Accessor<boolean>;
  readonly change: (change: ProgressChange) => Promise<void>;
}

export const ProgressContext = createContext<ProgressState>();

/**
 * Shows every change at once and saves it in the background. Changes that could not be saved are
 * kept and retried together with the next one, so a full disk costs nothing while the page is open.
 */
export function createProgressState(
  initial: LearnerProgress,
  save: (change: ProgressChange) => Promise<void>,
): ProgressState {
  const [progress, setProgress] = createSignal(initial);
  const [unsaved, setUnsaved] = createSignal(false);
  const waiting: ProgressChange[] = [];
  let saving = Promise.resolve();

  const saveWaiting = async () => {
    const batch = [...waiting];
    if (batch.length === 0) return;
    try {
      await save(stored => batch.reduce((value, change) => change(value), stored));
      waiting.splice(0, batch.length);
      setUnsaved(false);
    } catch {
      setUnsaved(true);
    }
  };

  return {
    progress,
    unsaved,
    change(change) {
      setProgress(change);
      waiting.push(change);
      saving = saving.then(saveWaiting);
      return saving;
    },
  };
}
