import { For, Show } from 'solid-js';
import type { VisualOf } from '../../services/visuals.ts';
import { Formula, RichText } from '../RichText.tsx';

/** An equation to read, what its letters stand for, and the paper it comes from. */
export function Equation(props: { readonly visual: VisualOf<'equation'> }) {
  return (
    <figure>
      <div role="img" aria-label={props.visual.altText}>
        <For each={props.visual.lines}>{line => <Formula latex={line.latex} />}</For>
      </div>
      <Show when={props.visual.letters}>
        {letters => (
          <dl class="mt-3 grid grid-cols-[auto_1fr] gap-x-4 gap-y-1 border-t border-line pt-3">
            <For each={letters()}>
              {letter => (
                <>
                  <dt>
                    <RichText text={`$${letter.latex}$`} />
                  </dt>
                  <dd>
                    <RichText text={letter.meaning} />
                  </dd>
                </>
              )}
            </For>
          </dl>
        )}
      </Show>
      <Show when={props.visual.paper}>
        {paper => (
          <figcaption class="mt-3 border-t border-line pt-3 text-base">
            {paper().by}, {paper().place}
            <a
              class="flex min-h-11 items-center text-primary underline"
              href={paper().url}
              target="_blank"
              rel="noopener noreferrer"
            >
              {paper().title}
            </a>
            <span class="text-muted">The link opens arxiv.org and needs the internet.</span>
          </figcaption>
        )}
      </Show>
    </figure>
  );
}
