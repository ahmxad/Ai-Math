import { createContext, createSignal, type Accessor } from 'solid-js';
import type { LearnerProgress } from '../contracts/progress.ts';

export type ProgressChange = (progress: LearnerProgress) => LearnerProgress;

/** Where progress is kept. All functions reject when the device refuses. */
export interface ProgressStorage {
  readonly load: () => Promise<LearnerProgress>;
  readonly change: (change: ProgressChange) => Promise<void>;
  /** Deletes the saved progress, for all open tabs. */
  readonly reset: () => Promise<void>;
}

export interface ProgressState {
  readonly progress: Accessor<LearnerProgress>;
  /** True while the latest changes exist only in this open page. */
  readonly unsaved: Accessor<boolean>;
  /** True while the saved progress could not be read, so that the page shows none. */
  readonly unread: Accessor<boolean>;
  /** Resolves with whether the change was saved. */
  readonly change: (change: ProgressChange) => Promise<boolean>;
  /** Reads the saved progress again, which another tab may have changed. Resolves with the newest. */
  readonly refresh: () => Promise<LearnerProgress>;
  /** Deletes all progress. Resolves with false, and changes nothing, when the device refuses. */
  readonly reset: () => Promise<boolean>;
  /** Another tab deleted the progress: changes from before that must not come back. */
  readonly forget: () => Promise<LearnerProgress>;
}

export const ProgressContext = createContext<ProgressState>();

/**
 * Shows every change at once and saves it in the background. Changes that could not be saved are
 * kept and retried together with the next one, so a full disk costs nothing while the page is open.
 */
export function createProgressState(
  initial: LearnerProgress,
  storage: ProgressStorage,
  isInitialRead = true,
): ProgressState {
  const [progress, setProgress] = createSignal(initial);
  const [unsaved, setUnsaved] = createSignal(false);
  const [unread, setUnread] = createSignal(!isInitialRead);
  const waiting: ProgressChange[] = [];
  const applyWaiting = (stored: LearnerProgress) => waiting.reduce((value, change) => change(value), stored);
  let saving: Promise<unknown> = Promise.resolve();

  const saveWaiting = async () => {
    const batch = [...waiting];
    if (batch.length === 0) return true;
    try {
      await storage.change(stored => batch.reduce((value, change) => change(value), stored));
      waiting.splice(0, batch.length);
      setUnsaved(false);
      return true;
    } catch {
      setUnsaved(true);
      return false;
    }
  };
  const readAgain = async () => {
    try {
      const newest = applyWaiting(await storage.load());
      setProgress(() => newest);
      setUnread(false);
      return newest;
    } catch {
      return progress();
    }
  };

  const forget = () => {
    waiting.length = 0;
    setUnsaved(false);
    return readAgain();
  };
  const next = <T,>(work: () => Promise<T>) => {
    const result = saving.then(work);
    saving = result;
    return result;
  };

  return {
    progress,
    unsaved,
    unread,
    change(change) {
      setProgress(change);
      waiting.push(change);
      return next(saveWaiting);
    },
    refresh: () => next(readAgain),
    reset: () =>
      next(async () => {
        try {
          await storage.reset();
        } catch {
          return false;
        }
        await forget();
        return true;
      }),
    forget: () => next(forget),
  };
}
