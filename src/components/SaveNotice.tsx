import { Show, useContext } from 'solid-js';
import { ProgressContext } from '../state/progress.ts';

/** Says calmly that saving failed. Lessons keep working. */
export function SaveNotice() {
  const { unsaved } = useContext(ProgressContext);
  return (
    <div role="status">
      <Show when={unsaved()}>
        <p class="bg-hint-soft px-5 py-3 text-base text-hint-ink">
          Your latest progress could not be saved on this device. You can keep learning, and the app will try again after your
          next answer.
        </p>
      </Show>
    </div>
  );
}
