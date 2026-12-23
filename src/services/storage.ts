import { Dexie, type EntityTable } from 'dexie';
import { PROGRESS_SCHEMA_VERSION, type LearnerProgress } from '../contracts/progress.ts';
import { newProgress } from './progress.ts';

interface SavedProgress {
  readonly id: 'learner';
  readonly schemaVersion: number;
  readonly progress: LearnerProgress;
}

const db = new Dexie('ai-math-quest') as Dexie & { progress: EntityTable<SavedProgress, 'id'> };
db.version(1).stores({ progress: 'id' });

/** Data from a newer app version must be left alone, never overwritten. */
function read(saved: SavedProgress | undefined): LearnerProgress {
  if (!saved) return newProgress(new Date());
  if (saved.schemaVersion !== PROGRESS_SCHEMA_VERSION) {
    throw new Error(`Saved progress has version ${saved.schemaVersion}, this app reads ${PROGRESS_SCHEMA_VERSION}`);
  }
  return saved.progress;
}

export const loadProgress = async (): Promise<LearnerProgress> => read(await db.progress.get('learner'));

/** Changes the stored copy in one transaction, so two open tabs cannot overwrite each other. */
export async function changeStoredProgress(change: (progress: LearnerProgress) => LearnerProgress): Promise<void> {
  await db.transaction('rw', db.progress, async () => {
    const progress = change(read(await db.progress.get('learner')));
    await db.progress.put({ id: 'learner', schemaVersion: PROGRESS_SCHEMA_VERSION, progress });
  });
}
