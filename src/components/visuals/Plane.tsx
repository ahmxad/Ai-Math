import { createUniqueId, For, Show } from 'solid-js';
import type { JSX } from '@solidjs/web';
import type { AxisRange } from '../../contracts/curriculum.ts';
import { formatNumber } from '../../services/math.ts';
import { RichText } from '../RichText.tsx';

const WIDTH = 300;
const PAD = 18;

export interface PlaneLabel {
  readonly x: number;
  readonly y: number;
  readonly text: string;
}

export interface Scale {
  readonly x: (value: number) => number;
  readonly y: (value: number) => number;
}

export interface Handle {
  readonly x: number;
  readonly y: number;
  readonly onMove?: (x: number, y: number) => void;
  /** The picture draws its own amber mark, such as the head of an arrow. */
  readonly hasOwnMark?: boolean;
}

/** The smallest of 1, 2, 5, 10, 20, … that gives at most ten steps. */
export function tickStep({ min, max }: AxisRange): number {
  const rough = (max - min) / 10;
  const power = 10 ** Math.floor(Math.log10(rough));
  return [1, 2, 5, 10].map(factor => factor * power).find(step => step >= rough - 1e-9)!;
}

const ticks = (range: AxisRange) => {
  const step = tickStep(range);
  const first = Math.ceil(range.min / step - 1e-9);
  const last = Math.floor(range.max / step + 1e-9);
  return Array.from({ length: last - first + 1 }, (_, index) => (first + index) * step);
};

interface PlaneProps {
  readonly x: AxisRange;
  readonly y: AxisRange;
  readonly altText: string;
  /** Same length for one unit in both directions, so that angles and lengths look true. */
  readonly equalUnits?: boolean;
  readonly labels?: readonly PlaneLabel[];
  readonly handle?: Handle;
  /** Drawn inside the axes, clipped to them. */
  readonly children: (scale: Scale) => JSX.Element;
}

/** Graph paper with axes. Everything drawn on it uses the coordinates of the axes. */
export function Plane(props: PlaneProps) {
  const clip = createUniqueId();
  let svg!: SVGSVGElement;

  const unitX = () => (WIDTH - 2 * PAD) / (props.x.max - props.x.min);
  const height = () => (props.equalUnits ? unitX() * (props.y.max - props.y.min) + 2 * PAD : 230);
  const unitY = () => (height() - 2 * PAD) / (props.y.max - props.y.min);
  const scale: Scale = {
    x: value => PAD + (value - props.x.min) * unitX(),
    y: value => height() - PAD - (value - props.y.min) * unitY(),
  };
  const zeroX = () => scale.x(Math.min(props.x.max, Math.max(props.x.min, 0)));
  const zeroY = () => scale.y(Math.min(props.y.max, Math.max(props.y.min, 0)));

  const drag = (event: PointerEvent & { currentTarget: SVGElement }) => {
    if (!event.currentTarget.hasPointerCapture(event.pointerId)) return;
    const at = new DOMPoint(event.clientX, event.clientY).matrixTransform(svg.getScreenCTM()!.inverse());
    props.handle?.onMove?.(
      props.x.min + (at.x - PAD) / unitX(),
      props.y.min + (height() - PAD - at.y) / unitY(),
    );
  };

  return (
    <div class="relative select-none">
      <svg ref={svg} viewBox={`0 0 ${WIDTH} ${height()}`} class="w-full" role="img" aria-label={props.altText}>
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
        <g stroke="var(--color-edge)" stroke-width="1.5">
          <line x1={PAD} x2={WIDTH - PAD} y1={zeroY()} y2={zeroY()} />
          <line x1={zeroX()} x2={zeroX()} y1={PAD} y2={height() - PAD} />
        </g>
        <g clip-path={`url(#${clip})`}>{props.children(scale)}</g>
        <g class="tick">
          <For each={ticks(props.x).filter(tick => tick !== 0)}>
            {tick => (
              <text x={scale.x(tick)} y={zeroY() + 14} text-anchor="middle">
                {formatNumber(tick)}
              </text>
            )}
          </For>
          <For each={ticks(props.y).filter(tick => tick !== 0)}>
            {tick => (
              <text x={zeroX() - 5} y={scale.y(tick) + 4} text-anchor="end">
                {formatNumber(tick)}
              </text>
            )}
          </For>
          <text x={zeroX() - 5} y={zeroY() + 14} text-anchor="end">
            0
          </text>
        </g>
        <Show when={props.handle}>
          {handle => (
            <g transform={`translate(${scale.x(handle().x)} ${scale.y(handle().y)})`}>
              <Show when={!handle().hasOwnMark}>
                <Ball />
              </Show>
              <Show when={handle().onMove}>
                {/* Only this circle takes the finger, so the page still scrolls everywhere else. */}
                <circle
                  r="26"
                  fill="transparent"
                  class="cursor-grab touch-none active:cursor-grabbing"
                  onPointerDown={event => event.currentTarget.setPointerCapture(event.pointerId)}
                  onPointerMove={drag}
                />
              </Show>
            </g>
          )}
        </Show>
      </svg>
      <For each={props.labels} keyed={false}>
        {label => (
          <span
            aria-hidden="true"
            class="pointer-events-none absolute -translate-1/2 rounded bg-surface/85 px-1 text-base leading-tight"
            style={{
              left: `${(scale.x(label().x) / WIDTH) * 100}%`,
              top: `${(scale.y(label().y) / height()) * 100}%`,
            }}
          >
            <RichText text={label().text} />
          </span>
        )}
      </For>
    </div>
  );
}

/** The amber ball: in every picture, the thing that moves. */
export const Ball = () => (
  <circle r="9" fill="var(--color-ball)" stroke="var(--color-ball-edge)" stroke-width="2" />
);
