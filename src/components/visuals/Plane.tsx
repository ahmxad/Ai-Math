import { createUniqueId, For, Show } from 'solid-js';
import type { JSX } from '@solidjs/web';
import type { AxisRange } from '../../contracts/curriculum.ts';
import { formatNumber } from '../../services/math.ts';
import { RichText } from '../RichText.tsx';

const WIDTH = 300;
const PAD = 18;
/** From the axis down to its numbers. With more, the zero would touch the -1 below it. */
const NUMBER_DROP = 12;

export interface PlaneLabel {
  readonly x: number;
  readonly y: number;
  readonly text: string;
  /** Which way it lies from its arrow, as a step of the length 1. In a large picture, it comes closer again. */
  readonly away?: { readonly x: number; readonly y: number };
}

export interface Scale {
  readonly x: (value: number) => number;
  readonly y: (value: number) => number;
}

export interface Handle {
  readonly x: number;
  readonly y: number;
  readonly onMove?: (x: number, y: number) => void;
  /** Marks a place that the learner cannot move, so it is not amber. */
  readonly isStill?: boolean;
  /** The picture draws its own amber mark, such as the head of an arrow. */
  readonly hasOwnMark?: boolean;
}

/** The smallest of 1, 2, 5, 10, 20, … that gives at most ten steps. */
export function tickStep({ min, max }: AxisRange): number {
  const rough = (max - min) / 10;
  const power = 10 ** Math.floor(Math.log10(rough));
  return [1, 2, 5, 10].map(factor => factor * power).find(step => step >= rough - 1e-9)!;
}

/**
 * Beginners count boxes to see how steep something is, so a box is one whole step wherever that fits.
 * Half steps on only one of the two axes would make every slope look wrong.
 */
const ticks = (range: AxisRange) => {
  const step = range.max - range.min >= 2 ? Math.max(1, tickStep(range)) : tickStep(range);
  const first = Math.ceil(range.min / step - 1e-9);
  const last = Math.floor(range.max / step + 1e-9);
  return Array.from({ length: last - first + 1 }, (_, index) => (first + index) * step);
};

/**
 * Where a finger can take hold of a picture. An HTML element, because browsers ignore `touch-action`
 * on parts of an SVG and would scroll the page instead. It is always 48 pixels wide, however small
 * the picture is. Keyboards and screen readers use the slider or buttons under the picture.
 */
export function DragHandle(props: {
  /** Position inside the picture, in percent. */
  readonly left: number;
  readonly top: number;
  readonly onDrag: (event: PointerEvent) => void;
  readonly onDrop?: () => void;
  /** What a tap on it is about. */
  readonly part?: string | undefined;
}) {
  return (
    <div
      aria-hidden="true"
      data-testid="drag-handle"
      data-part={props.part}
      class="absolute size-12 -translate-1/2 cursor-grab touch-none rounded-full active:cursor-grabbing"
      style={{ left: `${props.left}%`, top: `${props.top}%` }}
      onPointerDown={event => event.currentTarget.setPointerCapture(event.pointerId)}
      onPointerMove={event => event.currentTarget.hasPointerCapture(event.pointerId) && props.onDrag(event)}
      onLostPointerCapture={() => props.onDrop?.()}
    />
  );
}

/** Keeps a picture of this shape low enough that the question under it can be seen on a short screen. */
export const fitScreen = (width: number, height: number) => ({
  'max-width': `calc(max(11rem, var(--fit, 34svh)) * ${(width / height).toFixed(3)})`,
});

interface PlaneProps {
  readonly x: AxisRange;
  readonly y: AxisRange;
  readonly altText: string;
  /** One unit is always equally long in both directions. Otherwise only when the two ranges are alike. */
  readonly equalUnits?: boolean;
  readonly labels?: readonly PlaneLabel[];
  readonly handle?: Handle;
  /** The numbers of the upright axis stand on its right, because something is drawn on its left. */
  readonly hasNumbersRight?: boolean;
  /** A close-up: without axes and numbers, which would only show long decimals. */
  readonly isCloseUp?: boolean;
  /** Drawn inside the axes, clipped to them. */
  readonly children: (scale: Scale) => JSX.Element;
}

/** Graph paper with axes. Everything drawn on it uses the coordinates of the axes. */
export function Plane(props: PlaneProps) {
  const clip = createUniqueId();
  let svg!: SVGSVGElement;

  const unitX = () => (WIDTH - 2 * PAD) / (props.x.max - props.x.min);
  const height = () => {
    const ratio = (props.y.max - props.y.min) / (props.x.max - props.x.min);
    // Equal units let a slope look as steep as it is. A picture much taller than wide would be too small to read.
    return props.equalUnits || (ratio > 0.55 && ratio < 1.3) ? unitX() * (props.y.max - props.y.min) + 2 * PAD : 230;
  };
  const unitY = () => (height() - 2 * PAD) / (props.y.max - props.y.min);
  const scale: Scale = {
    x: value => PAD + (value - props.x.min) * unitX(),
    y: value => height() - PAD - (value - props.y.min) * unitY(),
  };
  const zeroX = () => scale.x(Math.min(props.x.max, Math.max(props.x.min, 0)));
  const zeroY = () => scale.y(Math.min(props.y.max, Math.max(props.y.min, 0)));

  /** A label of the picture is more important than the number of a grid line behind it. */
  const isCovered = (x: number, y: number) =>
    props.labels?.some(label => Math.abs(scale.x(label.x) - x) < 26 && Math.abs(scale.y(label.y) - y) < 15) ?? false;

  const drag = (event: PointerEvent) => {
    const at = new DOMPoint(event.clientX, event.clientY).matrixTransform(svg.getScreenCTM()!.inverse());
    props.handle?.onMove?.(
      props.x.min + (at.x - PAD) / unitX(),
      props.y.min + (height() - PAD - at.y) / unitY(),
    );
  };

  return (
    <div class="relative mx-auto select-none" style={fitScreen(WIDTH, height())}>
      <svg ref={svg} viewBox={`0 0 ${WIDTH} ${height()}`} class="w-full overflow-visible" role="img" aria-label={props.altText}>
        <defs>
          <clipPath id={clip}>
            <rect x={PAD - 6} y={PAD - 6} width={WIDTH - 2 * PAD + 12} height={height() - 2 * PAD + 12} />
          </clipPath>
        </defs>
        <g stroke="var(--color-line)">
          <For each={ticks(props.x)}>
            {tick => <line x1={scale.x(tick)} x2={scale.x(tick)} y1={PAD} y2={height() - PAD} />}
          </For>
          <For each={ticks(props.y)}>
            {tick => <line y1={scale.y(tick)} y2={scale.y(tick)} x1={PAD} x2={WIDTH - PAD} />}
          </For>
        </g>
        <Show when={!props.isCloseUp}>
          <g stroke="var(--color-edge)" stroke-width="var(--stroke-axis)">
            <line x1={PAD} x2={WIDTH - PAD} y1={zeroY()} y2={zeroY()} />
            <line x1={zeroX()} x2={zeroX()} y1={PAD} y2={height() - PAD} />
          </g>
        </Show>
        <g clip-path={`url(#${clip})`}>{props.children(scale)}</g>
        <Show when={!props.isCloseUp}>
          <g class="tick">
            <For each={ticks(props.x).filter(tick => tick !== 0 && !isCovered(scale.x(tick), zeroY() + 10))}>
              {tick => (
                <text x={scale.x(tick)} y={zeroY() + NUMBER_DROP} text-anchor="middle">
                  {formatNumber(tick)}
                </text>
              )}
            </For>
            <For each={ticks(props.y).filter(tick => tick !== 0 && !isCovered(zeroX() + (props.hasNumbersRight ? 10 : -10), scale.y(tick)))}>
              {tick => (
                <text data-testid="height-number" x={zeroX() + (props.hasNumbersRight ? 5 : -5)} y={scale.y(tick) + 5} text-anchor={props.hasNumbersRight ? 'start' : 'end'}>
                  {formatNumber(tick)}
                </text>
              )}
            </For>
            <text data-testid="height-number" x={zeroX() - 5} y={zeroY() + NUMBER_DROP} text-anchor="end">
              0
            </text>
          </g>
        </Show>
        <Show when={props.handle}>
          {handle => (
            <g transform={`translate(${scale.x(handle().x)} ${scale.y(handle().y)})`}>
              <Show when={!handle().hasOwnMark}>
                <Show when={!handle().isStill} fallback={<circle r="7" fill="var(--color-series-1)" />}>
                  <Ball />
                </Show>
              </Show>
            </g>
          )}
        </Show>
      </svg>
      <For each={props.labels} keyed={false}>
        {label => (
          <span
            aria-hidden="true"
            class="pointer-events-none absolute rounded bg-surface/85 px-1 text-base leading-tight"
            style={{
              translate: `calc(-50% - ${label().away?.x ?? 0} * var(--closer, 0rem)) calc(-50% + ${label().away?.y ?? 0} * var(--closer, 0rem))`,
              left: `${(scale.x(label().x) / WIDTH) * 100}%`,
              top: `${(scale.y(label().y) / height()) * 100}%`,
            }}
          >
            <RichText text={label().text} />
          </span>
        )}
      </For>
      <Show when={props.handle?.onMove && props.handle}>
        {handle => (
          <DragHandle left={(scale.x(handle().x) / WIDTH) * 100} top={(scale.y(handle().y) / height()) * 100} onDrag={drag} />
        )}
      </Show>
    </div>
  );
}

/** The amber ball: in every picture, the thing that moves. */
export const Ball = () => (
  <circle r="9" fill="var(--color-ball)" stroke="var(--color-ball-edge)" stroke-width="var(--stroke-help)" />
);
