import type { JSX } from '@solidjs/web';

/** One line of a list of facts: its name, and its value on the right. */
export function Fact(props: { readonly name: string; readonly children: JSX.Element }) {
  return (
    <div class="flex flex-wrap justify-between gap-x-4">
      <dt class="text-muted">{props.name}</dt>
      <dd class="font-semibold">{props.children}</dd>
    </div>
  );
}
