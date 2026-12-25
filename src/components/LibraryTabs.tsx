import { useLocation } from '@solidjs/router';
import { For } from 'solid-js';
import { Icon } from './Icon.tsx';
import { links } from '../services/links.ts';

const SHELVES = [
  ['Symbols', links.symbols],
  ['Summaries', links.book],
  ['Papers', links.papers],
] as const;

/** The three shelves of the library, and what the learner has marked. */
export function LibraryTabs() {
  const location = useLocation();
  return (
    <nav aria-label="Library" class="mb-1 -mr-2 flex flex-wrap items-center justify-between gap-x-2 text-base min-[360px]:gap-x-3 min-[360px]:text-lg min-[400px]:text-xl md:justify-start md:gap-x-8">
      <For each={SHELVES}>
        {([name, to]) => (
          <a href={to} class="flex min-h-11 items-center text-muted aria-[current=page]:font-bold aria-[current=page]:text-primary">
            {name}
          </a>
        )}
      </For>
      <a href={links.bookmarks} class="icon-button text-muted aria-[current=page]:text-primary" aria-label="Bookmarks">
        <Icon name="bookmark" isOn={location.pathname === links.bookmarks} />
      </a>
    </nav>
  );
}
