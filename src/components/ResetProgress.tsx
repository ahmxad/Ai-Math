import { createSignal, onSettled, Show, useContext } from 'solid-js';
import { downloadBackup } from '../services/backup.ts';
import { ProgressContext } from '../state/progress.ts';
import { Sheet } from './Sheet.tsx';

/** What the learner types, so that nobody deletes everything with one tap. */
const WORD = 'RESET';
const many = (count: number, one: string) => `${count} ${one}${count === 1 ? '' : 's'}`;

export function ResetProgress(props: { readonly onClose: () => void; readonly onDone: () => void }) {
  const { progress, refresh, reset } = useContext(ProgressContext);
  // The numbers below must be those that will be deleted, also when another tab has changed them.
  onSettled(() => void refresh());
  const [typed, setTyped] = createSignal('');
  const [state, setState] = createSignal<'asking' | 'working' | 'failed'>('asking');
  const [isSaved, setSaved] = createSignal(false);
  const finished = () => Object.values(progress().nodes).filter(node => node?.status === 'completed').length;
  const badges = () => Object.values(progress().badges).filter(badge => badge?.unlockedAt).length;
  return (
    <Sheet title="Reset progress" onClose={() => props.onClose()}>
      <h3 class="text-lg">This will be deleted</h3>
      <ul class="mt-1 list-disc pl-5 text-base">
        <li>{many(finished(), 'finished lesson')} and all your answers</li>
        <li>
          {many(progress().xp, 'point')}, {many(progress().streak.daysLearned, 'day')} of learning and {many(badges(), 'badge')}
        </li>
        <li>Your mistakes, bookmarks, review dates, goal and starting point</li>
      </ul>
      <h3 class="mt-4 text-lg">This will stay</h3>
      <ul class="mt-1 list-disc pl-5 text-base">
        <li>All lessons, also those stored on this device</li>
        <li>Your settings for appearance and graphics</li>
        <li>Backups that you have downloaded</li>
      </ul>
      <p class="mt-4">You cannot undo this. With a backup, you can restore your progress later.</p>
      <button
        type="button"
        class="button button-quiet mt-3 w-full"
        onClick={async () => {
          downloadBackup(await refresh(), new Date());
          setSaved(true);
        }}
      >
        Download backup
      </button>
      <p role="status" class="text-base text-muted">
        <Show when={isSaved()}>The download has started. Check that the file is there.</Show>
      </p>
      <label class="mt-4 block">
        Type {WORD} to confirm
        <input
          type="text"
          autocomplete="off"
          autocapitalize="characters"
          spellcheck="false"
          class="mt-2 block min-h-13 w-full rounded-card border border-edge bg-ground px-4"
          value={typed()}
          onInput={event => setTyped(event.currentTarget.value)}
        />
      </label>
      <p role="alert">
        <Show when={state() === 'failed'}>
          <span class="mt-3 block rounded-card bg-hint-soft p-4 text-base">Your progress could not be deleted. Nothing has changed. Try again.</span>
        </Show>
      </p>
      {/* In a low window they would cover the field. */}
      <div class="mt-4 grid gap-3 bg-surface py-3 min-[360px]:grid-cols-2 [@media(min-height:30rem)]:sticky [@media(min-height:30rem)]:bottom-0">
        <button type="button" class="button" autofocus onClick={event => event.currentTarget.closest('dialog')!.close()}>
          Cancel
        </button>
        <button
          type="button"
          class="button button-danger px-3"
          disabled={typed().trim().toUpperCase() !== WORD || state() === 'working'}
          onClick={async event => {
            const dialog = event.currentTarget.closest('dialog')!;
            setState('working');
            if (!(await reset())) return void setState('failed');
            props.onDone();
            dialog.close();
          }}
        >
          Reset progress
        </button>
      </div>
    </Sheet>
  );
}
