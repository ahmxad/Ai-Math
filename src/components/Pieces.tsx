import { createEffect, createSignal, For, onSettled, Show, useContext } from 'solid-js';
import type { LessonId } from '../contracts/curriculum.ts';
import { CurriculumContext } from '../state/curriculum.ts';
import { loadGlass, placesOf } from '../world/glass.ts';

/** The real pieces of glass of a lesson in a row, one for each step, in the light of its level: the red glass of level 0 would look like mistakes. Decorative: the step is also written next to it. */
export function Pieces(props: { readonly lessonId: LessonId; readonly total: number; readonly lit: number; readonly isRight: boolean }) {
  const { map } = useContext(CurriculumContext);
  /** Until the glass is there, and when it cannot be read, all pieces are simple diamonds. */
  const [shapes, setShapes] = createSignal<readonly string[]>([]);
  onSettled(() => {
    const { lessonId } = props;
    void loadGlass().then(
      ({ shards, counts }) => {
        const { from, to } = placesOf(map, counts).lesson(lessonId);
        setShapes(
          shards.slice(from, to).map(({ corners }) => {
            const size = Math.max(...corners.map(Math.abs));
            return Array.from({ length: corners.length / 2 }, (_, i) => `${(corners[i * 2]! / size).toFixed(2)},${(-corners[i * 2 + 1]! / size).toFixed(2)}`).join(' ');
          }),
        );
      },
      () => {},
    );
  });
  let row!: HTMLDivElement;
  /** After a right answer the piece of this step falls into the page, throws its colour on it, and flies back lit. */
  const [fall, setFall] = createSignal<{ readonly shape: string; readonly x: number; readonly y: number; readonly size: number } | null>(null);
  createEffect(
    () => props.isRight && props.lit - 1,
    index => {
      const place = index !== false && row.children[index]?.getBoundingClientRect();
      if (!place || !place.width) return;
      setFall({ shape: row.children[index]!.firstElementChild!.getAttribute('points')!, x: place.left + place.width / 2, y: place.top + place.height / 2, size: Math.min(place.width, place.height) });
    },
  );
  const level = () => {
    const units = [...new Set(map.parts.map(({ unitId }) => unitId))];
    return units.indexOf(map.parts.find(({ lessonIds }) => lessonIds.includes(props.lessonId))?.unitId ?? units[0]!) + 1;
  };
  return (
    <div ref={row} class="mx-auto flex h-6 max-w-160 min-w-0 flex-1 items-center" style={{ '--glass': `var(--color-theme-${level()})`, '--flash': `var(--color-flash-${level()})` }} aria-hidden="true">
      <For each={Array.from({ length: props.total }, (_, i) => i)}>
        {index => (
          <svg viewBox="-1.15 -1.15 2.3 2.3" class={['piece h-full min-w-0 flex-1', { 'piece-lit': index < props.lit }]}>
            <polygon points={shapes()[index] ?? '0,-0.9 0.7,0 0,0.9 -0.7,0'} />
          </svg>
        )}
      </For>
      <Show when={fall()} keyed>
        {({ shape, x, y, size }) => (
          <>
            <div class="fall-light" />
            <svg viewBox="-1.15 -1.15 2.3 2.3" class="fall" style={{ left: `${x - size / 2}px`, top: `${y - size / 2}px`, width: `${size}px`, height: `${size}px`, '--x': `calc(80vw - ${x}px)` }} onAnimationEnd={() => setFall(null)}>
              <polygon points={shape} />
            </svg>
          </>
        )}
      </Show>
    </div>
  );
}
