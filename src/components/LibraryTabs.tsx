import { For } from 'solid-js';
import { links } from '../services/links.ts';

const SHELVES = [
  ['Symbols', links.symbols],
  ['Summaries', links.book],
  ['Papers', links.papers],
] as const;

/** The three shelves of the library. */
export function LibraryTabs() {
  return (
    <nav aria-label="Library" class="mb-1 flex gap-x-5 text-lg min-[400px]:gap-x-6 min-[400px]:text-xl">
      <For each={SHELVES}>
        {([name, to]) => (
          <a href={to} class="flex min-h-11 items-center text-muted aria-[current=page]:font-bold aria-[current=page]:text-primary">
            {name}
          </a>
        )}
      </For>
    </nav>
  );
}
