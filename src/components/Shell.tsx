import type { JSX } from '@solidjs/web';

/** The frame around every page except the lesson player, which uses the whole screen. */
export function Shell(props: { readonly children?: JSX.Element }) {
  return (
    <main class="mx-auto min-h-dvh max-w-xl px-5 pt-[calc(1.5rem+env(safe-area-inset-top))] pb-10">
      {props.children}
    </main>
  );
}
