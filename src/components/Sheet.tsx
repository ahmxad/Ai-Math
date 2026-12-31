import { onSettled } from 'solid-js';
import type { JSX } from '@solidjs/web';
import { Icon } from './Icon.tsx';

/** A dialog that rises from the bottom edge. The browser keeps the focus inside, closes on Escape, and gives the focus back afterwards. */
export function Sheet(props: { readonly title: string; readonly onClose: () => void; readonly sign?: JSX.Element; readonly action?: JSX.Element; readonly children: JSX.Element }) {
  let dialog!: HTMLDialogElement;
  onSettled(() => dialog.showModal());
  return (
    <dialog
      ref={element => (dialog = element)}
      aria-labelledby="sheet-title"
      class="sheet"
      onClose={() => props.onClose()}
      onClick={event => event.target === dialog && dialog.close()}
    >
      <div class="p-6 pb-[calc(1.5rem+env(safe-area-inset-bottom))]">
        {/* A long sign, a small phone or large letters: the row breaks, so that "Close" stays on the screen. */}
        <div class="mb-3 flex flex-wrap items-center gap-3">
          {props.sign}
          <h2 id="sheet-title" class="max-w-full flex-[1_1_6rem] text-2xl wrap-break-word">
            {props.title}
          </h2>
          <div class="ml-auto flex items-center gap-3">
            {props.action}
            <button type="button" class="icon-button" aria-label="Close" onClick={() => dialog.close()}>
              <Icon name="close" />
            </button>
          </div>
        </div>
        {props.children}
      </div>
    </dialog>
  );
}
