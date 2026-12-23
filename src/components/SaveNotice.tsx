import { Show, useContext } from 'solid-js';
import { ProgressContext } from '../state/progress.ts';

/** Says calmly that saving or reading failed. Lessons keep working. */
export function SaveNotice() {
  const { unsaved, unread } = useContext(ProgressContext);
  return (
    <div role="status">
      <Show when={unread()}>
        <p class="bg-hint-soft px-5 py-3 text-base text-hint-ink">
          Your saved progress could not be read just now, so it is not shown. It was not deleted. You can keep learning. If
          this message stays, close the app and open it again.
        </p>
      </Show>
      <Show when={unsaved()}>
        <p class="bg-hint-soft px-5 py-3 text-base text-hint-ink">
          Your latest progress could not be saved on this device. You can keep learning, and the app will try again after your
          next answer.
        </p>
      </Show>
    </div>
  );
}
