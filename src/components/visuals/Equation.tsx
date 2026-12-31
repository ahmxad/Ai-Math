import { For, Show } from 'solid-js';
import { formulasOf, type VisualOf } from '../../services/visuals.ts';
import { Formula, RichText } from '../RichText.tsx';
import { grow } from './grow.ts';

/** An equation to read, what its letters stand for, and the paper it comes from. */
export function Equation(props: { readonly visual: VisualOf<'equation'> }) {
  return (
    <figure>
      <div role="img" aria-label={props.visual.altText}>
        <div ref={grow}>
          <For each={formulasOf(props.visual.lines)}>
            {lines => (
              <div class="formula-lines">
                <For each={lines}>{latex => <Formula latex={latex} />}</For>
              </div>
            )}
          </For>
        </div>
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
