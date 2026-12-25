/** The lamp creature and its one sentence. It speaks only on Today and when a level is finished. The glass engine draws its body into the empty place. */
export function Creature(props: { readonly ref: (place: HTMLSpanElement) => void; readonly says: string }) {
  return (
    <p class="mt-2 flex items-center gap-3 text-base leading-snug">
      <span ref={props.ref} class="size-14 flex-none" aria-hidden="true" />
      <span class="flex-1">{props.says}</span>
    </p>
  );
}
