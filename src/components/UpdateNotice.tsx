import { createEffect, Show, useContext } from 'solid-js';
import { ProgressContext } from '../state/progress.ts';
import { update } from '../state/update.ts';

/** Only the pages with the bar at the bottom show it, and a lesson that could not be loaded, so a lesson, a review and the test are never interrupted. */
export function UpdateNotice() {
  const { unsaved } = useContext(ProgressContext);
  createEffect(
    // After an update in another tab, this page asks for files that are gone. In a lesson it waits until the learner leaves.
    () => update.isReplaced() && !unsaved(),
    isOld => {
      if (isOld) window.location.reload();
    },
  );
  return (
    <div role="status">
      <Show when={update.isReady()}>
        <div class="mx-5 mb-2 flex items-center justify-between gap-3 border-y border-line py-1.5">
          <p>Update available</p>
          <button type="button" class="min-h-11 px-2 font-semibold text-primary" onClick={() => update.apply()}>
            Update now
          </button>
        </div>
      </Show>
    </div>
  );
}
