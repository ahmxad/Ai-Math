import { useLocation } from '@solidjs/router';
import type { JSX } from '@solidjs/web';
import { Show } from 'solid-js';
import { links } from '../services/links.ts';
import { Icon, type IconName } from './Icon.tsx';
import { SaveNotice } from './SaveNotice.tsx';

/** The page above this one, for pages that are not in the bar at the bottom. */
function above(path: string): string | null {
  if (path === links.settings || path === links.install) return links.progress;
  if (path.startsWith(`${links.course}/`)) return path.replace(/\/[^/]*\/?$/, '');
  return null;
}

/** The frame around every page except the lesson player, which uses the whole screen. */
export function Shell(props: { readonly children?: JSX.Element }) {
  const location = useLocation();
  const isIn = (...paths: readonly string[]) => paths.some(path => location.pathname === path || location.pathname.startsWith(`${path}/`));
  return (
    <div class="mx-auto flex min-h-dvh max-w-xl flex-col">
      <SaveNotice />
      <header class="flex items-center px-3 pt-[calc(0.375rem+env(safe-area-inset-top))]">
        <Show when={above(location.pathname)} fallback={<span class="pl-2 text-base font-semibold">AI Math Quest</span>}>
          {to => (
            <a href={to()} class="icon-button" aria-label="Back">
              <Icon name="back" />
            </a>
          )}
        </Show>
        <a href={links.search} class="icon-button ml-auto" aria-label="Search">
          <Icon name="search" isOn={isIn(links.search)} />
        </a>
        <a href={links.progress} class="icon-button" aria-label="Progress">
          <Icon name="you" isOn={isIn(links.progress, links.settings)} />
        </a>
      </header>
      <main class="flex flex-1 flex-col px-5 pt-2 pb-10">{props.children}</main>
      <nav aria-label="Main" class="sticky bottom-0 z-10 grid grid-cols-4 bg-surface pb-[env(safe-area-inset-bottom)]">
        <Tab href={links.home} icon="today" label="Today" isOn={location.pathname === links.home} />
        <Tab href={links.course} icon="course" label="Course" isOn={isIn(links.course)} />
        <Tab href={links.practice} icon="practice" label="Practice" isOn={isIn(links.practice)} />
        <Tab href={links.book} icon="book" label="Library" isOn={isIn(links.book, links.symbols)} />
      </nav>
    </div>
  );
}

function Tab(props: { readonly href: string; readonly icon: IconName; readonly label: string; readonly isOn: boolean }) {
  return (
    <a
      href={props.href}
      aria-current={props.isOn ? 'page' : undefined}
      class={[
        'flex min-h-16 flex-col items-center justify-center gap-0.5 text-sm -outline-offset-4',
        props.isOn ? 'font-bold text-primary' : 'text-muted',
      ]}
    >
      <Icon name={props.icon} isOn={props.isOn} />
      {props.label}
    </a>
  );
}
