import { createSignal, For, onSettled, useContext } from 'solid-js';
import type { LessonId } from '../contracts/curriculum.ts';
import { CurriculumContext } from '../state/curriculum.ts';
import { loadGlass, placesOf } from '../world/glass.ts';

/** The real pieces of glass of a lesson in a row, one for each step. Decorative: the step is also written next to it. */
export function Pieces(props: { readonly lessonId: LessonId; readonly total: number; readonly lit: number }) {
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
  const level = () => {
    const units = [...new Set(map.parts.map(({ unitId }) => unitId))];
    return units.indexOf(map.parts.find(({ lessonIds }) => lessonIds.includes(props.lessonId))?.unitId ?? units[0]!) + 1;
  };
  return (
    <div class="flex h-6 min-w-0 flex-1 items-center" aria-hidden="true">
      <For each={Array.from({ length: props.total }, (_, i) => i)}>
        {index => (
          <svg viewBox="-1.15 -1.15 2.3 2.3" class={['piece h-full min-w-0 flex-1', { 'piece-lit': index < props.lit }]} style={{ '--glass': `var(--color-level-${level()})`, '--flash': `var(--color-flash-${level()})` }}>
            <polygon points={shapes()[index] ?? '0,-0.9 0.7,0 0,0.9 -0.7,0'} />
          </svg>
        )}
      </For>
    </div>
  );
}
