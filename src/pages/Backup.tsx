import { createMemo, createSignal, Loading, onSettled, Show, useContext } from 'solid-js';
import { Title } from '../components/Title.tsx';
import type { LearnerProgress, ProgressImportResult } from '../contracts/progress.ts';
import { downloadBackup, importProgress } from '../services/backup.ts';
import { ProgressContext } from '../state/progress.ts';

const finishedLessons = (progress: LearnerProgress) => {
  const count = Object.values(progress.nodes).filter(node => node?.status === 'completed').length;
  return `${count} ${count === 1 ? 'lesson' : 'lessons'} finished`;
};

/** The progress as a file: out of this device, and back in. */
export function Backup() {
  const { progress, change, refresh } = useContext(ProgressContext);
  // Another tab may have saved something since this one was opened.
  onSettled(() => void refresh());
  const [found, setFound] = createSignal<ProgressImportResult | null>(null);
  const [isRestored, setRestored] = createSignal(false);
  const [isSaved, setSaved] = createSignal(false);
  let fileButton!: HTMLInputElement;
  const backup = () => {
    const result = found();
    return result?.ok ? result.progress : undefined;
  };
  const problem = () => {
    const result = found();
    return result && !result.ok ? result.detail : undefined;
  };

  const read = async (input: HTMLInputElement) => {
    const file = input.files?.[0];
    if (!file) return;
    setRestored(false);
    setSaved(false);
    // So that the same problem is announced again.
    setFound(null);
    setFound(importProgress(await file.text(), new Date()));
    // So that choosing the same file again is noticed.
    input.value = '';
  };

  return (
    <>
      <Title page="Backup" />
      <h1 class="text-title">Backup</h1>
      <p class="mt-2">
        Your progress is saved only on this device, and the browser can delete it, for example when storage is full. Download a backup to
        keep your progress safe or to move it to another device.
      </p>
      <Loading>
        <StorageState />
      </Loading>
      <div class="mt-6 grid gap-3">
        <button
          type="button"
          class="button"
          onClick={async () => {
            downloadBackup(await refresh(), new Date());
            setSaved(true);
          }}
        >
          Download backup
        </button>
        <label class="button button-quiet cursor-pointer has-focus-visible:outline-3 has-focus-visible:outline-offset-3 has-focus-visible:outline-primary">
          Restore backup
          <input
            ref={element => (fileButton = element)}
            type="file"
            accept=".json,application/json"
            class="sr-only"
            onChange={event => void read(event.currentTarget)}
          />
        </label>
      </div>
      <div role="status">
        <Show when={problem()}>{detail => <p class="mt-4 rounded-card bg-hint-soft p-5">{detail()}</p>}</Show>
        <Show when={isRestored()}>
          <p class="mt-4 rounded-card bg-right-soft p-5">Your progress was restored.</p>
        </Show>
        <Show when={isSaved()}>
          <p class="mt-4 text-base text-muted">The download has started. Check that the file is there.</p>
        </Show>
      </div>
      <Show when={backup()} keyed>
        {saved => (
          <Question
            backup={finishedLessons(saved)}
            device={finishedLessons(progress())}
            onAnswer={async isYes => {
              setFound(null);
              fileButton.focus();
              // If saving fails, the notice at the top of the page says so.
              if (isYes) setRestored(await change(() => saved));
            }}
          />
        )}
      </Show>
    </>
  );
}

/** The file is good, but nothing is restored yet. So the question gets the focus, and a screen reader reads it. */
function Question(props: { readonly backup: string; readonly device: string; readonly onAnswer: (isYes: boolean) => void }) {
  let box!: HTMLDivElement;
  onSettled(() => box.focus());
  return (
    <div ref={element => (box = element)} role="group" aria-labelledby="backup-question" tabindex="-1" class="mt-4 rounded-card bg-primary-soft p-5">
      <div id="backup-question">
        <p>
          Backup: <strong>{props.backup}</strong>
        </p>
        <p>
          This device: <strong>{props.device}</strong>
        </p>
        <p class="mt-2">The backup will replace the progress on this device.</p>
      </div>
      <div class="mt-4 grid gap-3">
        <button type="button" class="button" onClick={() => props.onAnswer(true)}>
          Replace progress
        </button>
        <button type="button" class="button button-quiet" onClick={() => props.onAnswer(false)}>
          Cancel
        </button>
      </div>
    </div>
  );
}

const LOW_SPACE = 5_000_000;

/** What the browser says about keeping the data. Says nothing when it cannot tell. */
function StorageState() {
  const state = createMemo(async () => {
    const [isKept, space] = await Promise.all([
      navigator.storage?.persisted?.().catch(() => false),
      navigator.storage?.estimate?.().catch(() => null),
    ]);
    const isLow = space?.quota !== undefined && space.quota - (space.usage ?? 0) < LOW_SPACE;
    return { isKept, isLow };
  });
  return (
    <>
      <Show when={state().isLow}>
        <p class="mt-3 rounded-card bg-hint-soft p-5">Storage on this device is almost full. Download a backup now.</p>
      </Show>
      <Show when={state().isKept}>
        <p class="mt-3 text-base text-muted">This browser will not delete your progress automatically.</p>
      </Show>
    </>
  );
}
