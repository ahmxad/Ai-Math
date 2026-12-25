import { Show, useContext } from 'solid-js';
import { ProgressContext } from '../state/progress.ts';

/** Says calmly that saving or reading failed. Lessons keep working. */
export function SaveNotice() {
  const { unsaved, unread } = useContext(ProgressContext);
  return (
    <div role="status">
      <Show when={unread()}>
        <p class="bg-hint-soft px-5 py-3 text-base text-hint-ink">
          Your saved progress could not be loaded. It has not been deleted, and you can continue learning. If this message
          stays, close the app and open it again.
        </p>
      </Show>
      <Show when={unsaved()}>
        <p class="bg-hint-soft px-5 py-3 text-base text-hint-ink">
          Your latest progress could not be saved. You can continue learning. The app will try again after your next answer.
        </p>
      </Show>
    </div>
  );
}
