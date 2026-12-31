import { createSignal, For, Show } from 'solid-js';
import type { MatchPairsStep } from '../../contracts/curriculum.ts';
import { gradePair } from '../../services/grading.ts';
import { shuffle } from '../../services/shuffle.ts';
import { createAttempt } from '../../state/attempt.ts';
import { RichText } from '../RichText.tsx';
import { StepFrame, type StepProps } from './StepFrame.tsx';

type Side = 'left' | 'right';

export function MatchPairs(props: StepProps<MatchPairsStep>) {
  const attempt = createAttempt();
  const [picked, setPicked] = createSignal<{ readonly side: Side; readonly id: string } | null>(null);
  /** Ids of the matched pairs, in the order they were found. */
  const [matched, setMatched] = createSignal<readonly string[]>([]);
  const rightSide = () =>
    shuffle(props.step.pairs, props.step.id, order => order.every(({ id }, index) => id === props.step.pairs[index]?.id));

  const pick = (side: Side, id: string) => {
    if (matched().includes(id) || attempt.isOver()) return;
    const first = picked();
    if (!first || first.side === side) {
      setPicked(first?.id === id ? null : { side, id });
      return;
    }
    setPicked(null);
    const grade = gradePair(props.step, side === 'left' ? id : first.id, side === 'left' ? first.id : id);
    if (!grade.correct) return attempt.submit(grade);
    setMatched(ids => [...ids, id]);
    if (matched().length + 1 === props.step.pairs.length) attempt.submit(grade);
    else attempt.clear();
  };

  const Column = (column: { readonly side: Side }) => (
    <div role="group" aria-label={column.side === 'left' ? 'First column' : 'Second column'} class="grid auto-rows-fr gap-3">
      <For each={column.side === 'left' ? props.step.pairs : rightSide()}>
        {pair => (
          <button
            type="button"
            value={pair.id}
            class={['token relative h-full w-full', { 'token-matched': matched().includes(pair.id) }]}
            aria-pressed={picked()?.side === column.side && picked()?.id === pair.id ? 'true' : 'false'}
            onClick={() => pick(column.side, pair.id)}
          >
            {/* In one box: a flex button would lay out words and formulas as separate columns. */}
            <span>
              <RichText text={pair[column.side]} />
            </span>
            <Show when={matched().includes(pair.id)}>
              <span class="absolute top-1 right-2 text-sm font-bold text-right-ink">
                <span class="sr-only">Matched, pair </span>
                {matched().indexOf(pair.id) + 1}
              </span>
            </Show>
          </button>
        )}
      </For>
    </div>
  );

  return (
    <StepFrame
      {...props}
      question={{
        attempt,
        whyCorrect: props.step.whyCorrect,
        canCheck: false,
        onCheck: () => {},
        onReveal: () => setMatched(props.step.pairs.map(({ id }) => id)),
      }}
    >
      {/* The number on a right pair is only seen, so it is also said. */}
      <p role="status" class="sr-only">
        <Show when={matched().length > 0 && !attempt.isOver()}>
          Right, {matched().length} of {props.step.pairs.length} pairs matched
        </Show>
      </p>
      <div class="grid grid-cols-2 gap-3">
        <Column side="left" />
        <Column side="right" />
      </div>
    </StepFrame>
  );
}
