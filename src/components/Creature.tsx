import type { JSX } from '@solidjs/web';

/** The lamp creature and its one sentence. It speaks only on Today and when a level is finished. The glass engine draws its body into the empty place. */
export function Creature(props: { readonly ref: (place: HTMLSpanElement) => void; readonly children: JSX.Element }) {
  return (
    <div class="mt-2 flex items-center gap-3 leading-snug">
      <span ref={props.ref} class="size-14 flex-none" aria-hidden="true" />
      <div class="flex-1">{props.children}</div>
    </div>
  );
}
