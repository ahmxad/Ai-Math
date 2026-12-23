import type { JSX } from '@solidjs/web';
import { links } from '../services/links.ts';
import { Icon, type IconName } from './Icon.tsx';
import { SaveNotice } from './SaveNotice.tsx';

/** The frame around every page except the lesson player, which uses the whole screen. */
export function Shell(props: { readonly children?: JSX.Element }) {
  return (
    <div class="mx-auto flex min-h-dvh max-w-xl flex-col">
      <SaveNotice />
      <main class="flex-1 px-5 pt-[calc(1.5rem+env(safe-area-inset-top))] pb-10">{props.children}</main>
      <nav
        aria-label="Main"
        class="sticky bottom-0 grid grid-cols-4 border-t border-line bg-surface pb-[env(safe-area-inset-bottom)]"
      >
        <Tab href={links.home} icon="learn" label="Learn" />
        <Tab href={links.book} icon="book" label="Book" />
        <Tab href={links.symbols} icon="symbols" label="Symbols" />
        <Tab href={links.settings} icon="settings" label="Settings" />
      </nav>
    </div>
  );
}

function Tab(props: { readonly href: string; readonly icon: IconName; readonly label: string }) {
  return (
    <a
      href={props.href}
      class="flex min-h-16 flex-col items-center justify-center text-sm text-muted -outline-offset-4 aria-[current=page]:font-bold aria-[current=page]:text-primary"
    >
      <Icon name={props.icon} />
      {props.label}
    </a>
  );
}
