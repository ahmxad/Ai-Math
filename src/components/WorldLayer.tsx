import { createEffect, createMemo, onSettled, useContext } from 'solid-js';
import { resumeIndex } from '../services/progress.ts';
import { CurriculumContext } from '../state/curriculum.ts';
import { ProgressContext } from '../state/progress.ts';
import { loadGlass, placesOf } from '../world/glass.ts';
import { stage, type Lit } from '../world/stage.ts';

/** The glass behind all pages. It stays while the pages change, so going from one to the next is a flight. Without it the app still works. */
export function WorldLayer() {
  const { map, lessons, loadLesson } = useContext(CurriculumContext);
  const { progress } = useContext(ProgressContext);
  let host!: HTMLDivElement;

  onSettled(() => {
    let destroy = () => {};
    let isGone = false;
    void (async () => {
      const [glass, { World }] = await Promise.all([loadGlass(), import('../world/world.ts')]);
      if (isGone) return;
      const places = placesOf(map, glass.counts);
      const levels = new Uint8Array(glass.shards.length);
      [...new Set(map.parts.map(({ unitId }) => unitId))].forEach((unitId, level) => {
        const { from, to } = places.level(unitId);
        levels.fill(level, from, to);
      });
      const world = new World(host, glass, places, levels);
      destroy = () => world.destroy();
      await world.dress();
      stage.attach(world);
    })().catch(() => {
      // The glass could not be loaded. Every page also says in words what it shows.
    });
    return () => {
      isGone = true;
      stage.attach(null);
      destroy();
    };
  });

  /** A finished lesson is lit as a whole, a started one up to the last answer. */
  const lit = createMemo(() => {
    const { nodes } = progress();
    return lessons.flatMap(lesson => (nodes[lesson.nodeId] ? [{ lesson, isDone: nodes[lesson.nodeId]!.status === 'completed' }] : []));
  });
  createEffect(
    () => ({ found: lit(), saved: progress() }),
    ({ found, saved }) => {
      let isOld = false;
      void Promise.all(
        found.map(async ({ lesson, isDone }): Promise<Lit> => ({
          lessonId: lesson.id,
          steps: isDone ? Infinity : await Promise.resolve(loadLesson(lesson.id)).then(full => resumeIndex(saved, full), () => 0),
        })),
      ).then(all => !isOld && stage.light(all));
      return () => {
        isOld = true;
      };
    },
  );
  return <div ref={host} class="world world-off" aria-hidden="true" />;
}
