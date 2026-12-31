import type { JSX } from '@solidjs/web';
import { Show } from 'solid-js';
import { Icon, type IconName } from './Icon.tsx';

/** One line that leads to another page. */
export function Row(props: { readonly href: string; readonly name: string; readonly icon?: IconName; readonly sign?: JSX.Element; readonly children?: JSX.Element }) {
  return (
    <li>
      <a href={props.href} class="list-row flex min-h-16 items-center gap-4 py-2.5">
        <Show when={props.icon} fallback={props.sign}>
          {icon => (
            <span class="text-primary">
              <Icon name={icon()} />
            </span>
          )}
        </Show>
        <span class="min-w-0 flex-1 leading-snug">
          {props.name}
          <Show when={props.children}>
            <span class="block text-base text-muted">{props.children}</span>
          </Show>
        </span>
        <span class="text-muted">
          <Icon name="right" />
        </span>
      </a>
    </li>
  );
}
