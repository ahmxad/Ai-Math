import { useLocation } from '@solidjs/router';
import type { JSX } from '@solidjs/web';
import { createEffect, createMemo, createSignal, onSettled, Show, useContext } from 'solid-js';
import { links } from '../services/links.ts';
import { dueReviews } from '../services/reviews.ts';
import { CurriculumContext } from '../state/curriculum.ts';
import { ProgressContext } from '../state/progress.ts';
import { OfferAfterInstall } from './DownloadOffer.tsx';
import { Icon, type IconName } from './Icon.tsx';
import { SaveNotice } from './SaveNotice.tsx';
import { UpdateNotice } from './UpdateNotice.tsx';

/** The page above this one, for pages that are not in the bar at the bottom. */
function above(path: string): string | null {
  if (path === links.settings || path === links.install) return links.progress;
  // A long way over the map still has one way out.
  if (path.startsWith(`${links.map}/`)) return links.course;
  if ([links.course, links.practice, links.book, links.settings].some(place => path.startsWith(`${place}/`))) return path.replace(/\/[^/]*\/?$/, '');
  return null;
}

/** The frame around every page except the lesson player, which uses the whole screen. */
export function Shell(props: { readonly children?: JSX.Element }) {
  const location = useLocation();
  const { lessons } = useContext(CurriculumContext);
  const { progress } = useContext(ProgressContext);
  const due = createMemo(() => dueReviews(progress(), lessons, new Date()).length);
  const isIn = (...paths: readonly string[]) => paths.some(path => location.pathname === path || location.pathname.startsWith(`${path}/`));
  // The tabs come where the eye finds them: before the page on a wide screen, and after it on a phone.
  const wide = window.matchMedia?.('(min-width: 48rem)');
  const [isWide, setWide] = createSignal(wide?.matches ?? false);
  onSettled(() => {
    const read = () => setWide(wide.matches);
    wide?.addEventListener('change', read);
    return () => wide?.removeEventListener('change', read);
  });
  let main!: HTMLElement;
  createEffect(
    () => location.pathname,
    () => {
      // A page can choose its own place, such as the field of Search. And while the app starts, the browser reads the page by itself.
      if (main.contains(document.activeElement) || document.querySelector('#first:not(.gone)')) return;
      const heading = main.querySelector('h1');
      if (!heading) return;
      heading.tabIndex = -1;
      heading.focus({ preventScroll: true });
    },
  );
  const Tabs = () => (
    <nav aria-label="Main" class="shell-nav">
      <Tab href={links.home} icon="today" label="Today" isOn={location.pathname === links.home} />
      <Tab href={links.course} icon="course" label="Course" isOn={isIn(links.course)} />
      <Tab href={links.practice} icon="practice" label="Practice" isOn={isIn(links.practice)} due={due()} />
      <Tab href={links.lab} icon="lab" label="Lab" isOn={isIn(links.lab)} />
      <Tab href={links.symbols} icon="book" label="Library" isOn={isIn(links.symbols, links.book, links.papers, links.bookmarks)} />
    </nav>
  );
  return (
    <div class="shell">
      <Show when={isWide()}>
        <Tabs />
      </Show>
      <SaveNotice />
      <header class="shell-head flex items-center px-3 pt-[calc(0.375rem+env(safe-area-inset-top))]">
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
      <UpdateNotice />
      <main ref={main} class={['shell-main', { 'shell-reading': isIn(links.backup, links.downloads, links.install) || location.pathname.startsWith(`${links.book}/`) }]}>{props.children}</main>
      <Show when={!isWide()}>
        <Tabs />
      </Show>
      <OfferAfterInstall />
    </div>
  );
}

function Tab(props: { readonly href: string; readonly icon: IconName; readonly label: string; readonly isOn: boolean; readonly due?: number }) {
  return (
    <a
      href={props.href}
      aria-current={props.isOn ? 'page' : undefined}
      class={[
        'flex min-h-16 flex-col items-center justify-center gap-0.5 text-[min(var(--text-sm),5vw)] -outline-offset-4',
        props.isOn ? 'font-bold text-primary' : 'text-muted',
      ]}
    >
      <span class="relative">
        <Icon name={props.icon} isOn={props.isOn} />
        <Show when={props.due}>
          <span class="absolute -top-1.5 left-4.5 grid h-5 min-w-5 place-items-center rounded-full bg-primary px-1 text-xs font-bold text-on-primary" aria-hidden="true">
            {props.due}
          </span>
        </Show>
      </span>
      {props.label}
      <Show when={props.due}>
        <span class="sr-only">
          {props.due} {props.due === 1 ? 'question' : 'questions'} due
        </span>
      </Show>
    </a>
  );
}
