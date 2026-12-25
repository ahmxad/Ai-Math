import { links } from '../services/links.ts';

/** The two shelves of the library. */
export function LibraryTabs() {
  return (
    <nav aria-label="Library" class="mb-4 flex gap-6 text-lg">
      <a href={links.book} class="flex min-h-11 items-center text-muted aria-[current=page]:font-bold aria-[current=page]:text-primary">
        Summaries
      </a>
      <a href={links.symbols} class="flex min-h-11 items-center text-muted aria-[current=page]:font-bold aria-[current=page]:text-primary">
        Symbols
      </a>
    </nav>
  );
}
