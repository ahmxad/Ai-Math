import { createEffect } from 'solid-js';
import type { LessonId } from '../contracts/curriculum.ts';
import type { Places, Run } from '../world/glass.ts';
import { stage } from '../world/stage.ts';

/** An empty place in a page. Behind it hang the shards that the page is about. Moving a finger sideways looks around them. */
export function Stage(props: {
  /** Which shards. Without it, the whole formula. */
  readonly run?: ((places: Places) => Run) | undefined;
  /** Draws only these lessons. */
  readonly only?: readonly LessonId[] | undefined;
  /** Says the same as the picture. */
  readonly label: string;
  readonly class?: string;
  /** The level that gives the lamp its body, from 0. */
  readonly body?: number;
  /** The place of the lamp, when the page has one. */
  readonly lamp?: () => HTMLElement | undefined;
  /** The pieces gather from a galaxy when the page opens. */
  readonly isGathering?: boolean;
  readonly onPick?: (lessonId: LessonId, step: number) => void;
}) {
  let frame!: HTMLDivElement;
  createEffect(
    () => ({ run: props.run, only: props.only, body: props.body ?? 0, isGathering: props.isGathering ?? false, onPick: props.onPick, lamp: props.lamp }),
    ({ run, only, body, isGathering, onPick, lamp }) => {
      const at = lamp?.();
      return stage.show({ frame, body, isGathering, ...(run && { run }), ...(only && { only }), ...(onPick && { onPick }), ...(at && { lamp: at }) });
    },
  );
  return <div ref={frame} role="img" aria-label={props.label} class={['touch-pan-y select-none', props.class]} />;
}
