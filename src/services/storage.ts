import { Dexie, type EntityTable } from 'dexie';
import { PROGRESS_SCHEMA_VERSION, type LearnerProgress } from '../contracts/progress.ts';
import { upgradeProgress } from './backup.ts';
import { newProgress } from './progress.ts';

interface SavedProgress {
  readonly id: 'learner';
  readonly schemaVersion: number;
  /** In the shape of its own `schemaVersion`, which an older app may have written. */
  readonly progress: LearnerProgress;
}

const db = new Dexie('ai-math-quest') as Dexie & { progress: EntityTable<SavedProgress, 'id'> };
db.version(1).stores({ progress: 'id' });

/** Data from a newer app version must be left alone, never overwritten. */
function read(saved: SavedProgress | undefined): LearnerProgress {
  if (!saved) return newProgress(new Date());
  if (saved.schemaVersion === PROGRESS_SCHEMA_VERSION) return saved.progress;
  const upgraded = upgradeProgress({ ...saved.progress }, new Date());
  if (!upgraded.ok) throw new Error(upgraded.detail);
  return upgraded.progress;
}

export const loadProgress = async (): Promise<LearnerProgress> => read(await db.progress.get('learner'));

/** Tells the other open tabs that the saved progress was deleted. They still hold the old one, and perhaps answers that were never saved. */
const tabs = typeof BroadcastChannel === 'undefined' ? null : new BroadcastChannel('ai-math-quest-reset');
export async function resetStoredProgress(): Promise<void> {
  await changeStoredProgress(() => newProgress(new Date()));
  tabs?.postMessage(null);
}
export const onResetElsewhere = (listener: () => void) => tabs?.addEventListener('message', listener);

/** Changes the stored copy in one transaction, so two open tabs cannot overwrite each other. */
export async function changeStoredProgress(change: (progress: LearnerProgress) => LearnerProgress): Promise<void> {
  await db.transaction('rw', db.progress, async () => {
    const progress = change(read(await db.progress.get('learner')));
    await db.progress.put({ id: 'learner', schemaVersion: PROGRESS_SCHEMA_VERSION, progress });
  });
}
