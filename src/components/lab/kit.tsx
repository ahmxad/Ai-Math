import { Show } from 'solid-js';
import type { JSX } from '@solidjs/web';
import type { Values } from '../../services/math.ts';
import { DragHandle } from '../visuals/Plane.tsx';

export interface SceneProps {
  /** The room for the picture, in pixels. */
  readonly width: number;
  readonly height: number;
  /** The numbers on their way to `values`, so that the picture moves smoothly. */
  readonly shown: Values;
  readonly values: Values;
  /** A small picture on the first page of the Lab: without words, and nothing can be moved. */
  readonly isTile?: boolean;
  /** Nobody has moved anything yet. */
  readonly isFresh?: boolean;
  readonly onMove?: (moved: Values) => void;
  /** A finger holds something: these are its exact numbers. */
  readonly onDrag?: (held: Values) => void;
  readonly onDrop?: () => void;
  /** Somebody wants to know what this part of the picture is. */
  readonly onExplain?: (id: string) => void;
}

/** The picture from edge to edge. One unit of the drawing is one pixel. */
export function Canvas(props: {
  readonly scene: SceneProps;
  readonly label: string;
  /** What never moves. It has a layer of its own, so that a finger does not draw it again and again. */
  readonly back?: JSX.Element;
  readonly children: JSX.Element;
  readonly overlay?: JSX.Element;
}) {
  return (
    <div class="absolute inset-0 select-none">
      <Show when={props.back}>
        <svg
          viewBox={`0 0 ${props.scene.width} ${props.scene.height}`}
          class={['absolute inset-0 size-full overflow-visible', { 'will-change-transform': !props.scene.isTile }]}
          aria-hidden="true"
        >
          {props.back}
        </svg>
      </Show>
      <svg
        viewBox={`0 0 ${props.scene.width} ${props.scene.height}`}
        class="absolute inset-0 size-full overflow-visible"
        role={props.scene.isTile ? undefined : 'img'}
        aria-label={props.scene.isTile ? undefined : props.label}
        aria-hidden={props.scene.isTile ? 'true' : undefined}
      >
        {props.children}
      </svg>
      <Show when={!props.scene.isTile}>{props.overlay}</Show>
    </div>
  );
}

/** The amber ball. A ring runs out from it until the learner has moved something. */
export function Knob(props: { readonly x: number; readonly y: number; readonly isFresh?: boolean | undefined; readonly isGhost?: boolean }) {
  return (
    <g transform={`translate(${props.x} ${props.y})`} data-testid="ball">
      <Show when={props.isFresh}>
        <circle r="12" class="lab-halo" />
      </Show>
      <circle
        r="12"
        fill={props.isGhost ? 'none' : 'var(--color-ball)'}
        stroke={props.isGhost ? 'var(--color-ink)' : 'var(--color-ball-edge)'}
        stroke-width="2"
        stroke-dasharray={props.isGhost ? '4 4' : undefined}
      />
    </g>
  );
}

/** Takes hold of a place in the picture. */
export function Grab(props: { readonly scene: SceneProps; readonly x: number; readonly y: number; readonly part?: string; readonly onDrag: (x: number, y: number) => void }) {
  return (
    <DragHandle
      part={props.part}
      left={(props.x / props.scene.width) * 100}
      top={(props.y / props.scene.height) * 100}
      onDrag={event => {
        const box = (event.currentTarget as HTMLElement).parentElement!.getBoundingClientRect();
        props.onDrag(event.clientX - box.left, event.clientY - box.top);
      }}
      onDrop={() => props.scene.onDrop?.()}
    />
  );
}

/** The name of a part, beside it. A tap explains it. It goes along with the drawing, and stays inside the picture. */
export function Tag(props: { readonly scene: SceneProps; readonly part: string; readonly x: number; readonly y: number; readonly children: JSX.Element }) {
  return (
    <button
      type="button"
      class="lab-tag"
      data-part={props.part}
      style={{ transform: `translate(${Math.min(props.scene.width - 34, Math.max(34, props.x))}px, ${Math.min(props.scene.height - 14, Math.max(14, props.y))}px) translate(-50%, -50%)` }}
      onClick={() => props.scene.onExplain?.(props.part)}
    >
      <span>{props.children}</span>
    </button>
  );
}

/** Points of a curve from edge to edge, as the inside of a path. */
export function trace(width: number, y: (x: number) => number, step = 4): string {
  let path = '';
  for (let x = -step; x <= width + step; x += step) path += `${path ? 'L' : ''}${x} ${y(x).toFixed(2)}`;
  return path;
}
