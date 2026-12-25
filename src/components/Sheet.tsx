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
        <div class="mb-3 flex items-center gap-3">
          {props.sign}
          <h2 id="sheet-title" class="flex-1 text-2xl">
            {props.title}
          </h2>
          {props.action}
          <button type="button" class="icon-button" aria-label="Close" onClick={() => dialog.close()}>
            <Icon name="close" />
          </button>
        </div>
        {props.children}
      </div>
    </dialog>
  );
}
