import { createMemo, Show, useContext } from 'solid-js';
import { Title } from '../components/Title.tsx';
import { links } from '../services/links.ts';
import { dueReviews } from '../services/reviews.ts';
import { CurriculumContext } from '../state/curriculum.ts';
import { ProgressContext } from '../state/progress.ts';

export function Practice() {
  const { lessons, placement } = useContext(CurriculumContext);
  const { progress } = useContext(ProgressContext);
  const due = createMemo(() => dueReviews(progress(), lessons, new Date()).length);
  return (
    <>
      <Title page="Practice" />
      <h1 class="text-title">Practice</h1>
      <section class="card mt-5 p-5">
        <h2 class="text-xl">Repeat</h2>
        <Show
          when={due() > 0}
          fallback={<p class="mt-1">Nothing is waiting. Questions from finished lessons come back here after some days, just before you would forget them.</p>}
        >
          <p class="mt-1">Questions from lessons that you have finished. It takes about three minutes.</p>
          <a href={links.review} class="button mt-4">
            Repeat {due()} {due() === 1 ? 'question' : 'questions'}
          </a>
        </Show>
      </section>
      <Show when={placement}>
        <section class="card mt-3 p-5">
          <h2 class="text-xl">Find your start</h2>
          <p class="mt-1">A short test from easy to hard. It ends at the first thing that is new to you, and it locks nothing.</p>
          <a href={links.placement} class="button button-quiet mt-4">
            Take the test
          </a>
        </section>
      </Show>
    </>
  );
}
