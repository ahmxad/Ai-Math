/** Everything drawn on graph paper. */
import { createMemo, For, Show } from 'solid-js';
import type { AxisRange, Expr } from '../../contracts/curriculum.ts';
import { evaluate, formatNumber, slopeAt, type Values } from '../../services/math.ts';
import { descentPath, type VisualOf } from '../../services/visuals.ts';
import { RichText } from '../RichText.tsx';
import { Plane, type Scale } from './Plane.tsx';

type Kind = 'coordinate-plane' | 'vector-plane' | 'function-graph' | 'derivative-tangent' | 'gradient-descent';

interface PictureProps<K extends Kind> {
  readonly visual: VisualOf<K>;
  readonly values: Values;
  /** Present when the learner may drag. Receives unrounded coordinates. */
  readonly onMove?: (values: Values) => void;
}

/** Colour and dash pattern together, so that lines differ without colour too. */
const SERIES = [
  { stroke: 'var(--color-series-1)', 'stroke-dasharray': 'none' },
  { stroke: 'var(--color-series-2)', 'stroke-dasharray': '9 5' },
  { stroke: 'var(--color-series-3)', 'stroke-dasharray': '2 5' },
] as const;
const series = (index: number) => SERIES[index % SERIES.length]!;

/** An SVG path along the function, with gaps where it has no value. */
function curve(f: (x: number) => number, range: AxisRange, scale: Scale): string {
  const samples = 160;
  let isDrawing = false;
  return Array.from({ length: samples + 1 }, (_, index) => {
    const x = range.min + ((range.max - range.min) * index) / samples;
    const y = f(x);
    if (!Number.isFinite(y)) {
      isDrawing = false;
      return '';
    }
    const command = isDrawing ? 'L' : 'M';
    isDrawing = true;
    // Far outside the picture the exact height does not matter, but huge numbers break SVG.
    return `${command}${scale.x(x).toFixed(1)} ${Math.max(-1e4, Math.min(1e4, scale.y(y))).toFixed(1)}`;
  }).join('');
}

const at = (expression: Expr, variable: string, values: Values) => (x: number) =>
  evaluate(expression, { ...values, [variable]: x });

export function CoordinatePlane(props: PictureProps<'coordinate-plane'>) {
  const points = createMemo(() =>
    props.visual.points.map((point, index) =>
      index === 0 ? { ...point, x: props.values.x ?? point.x, y: props.values.y ?? point.y } : point,
    ),
  );
  return (
    <Plane
      x={props.visual.x}
      y={props.visual.y}
      altText={props.visual.altText}
      equalUnits
      labels={points().flatMap(({ x, y, label }) => (label ? [{ x, y: y + offset(props.visual.x), text: label }] : []))}
      handle={
        props.onMove && points()[0] && { ...points()[0]!, onMove: (x, y) => props.onMove?.({ x, y }) }
      }
    >
      {scale => (
        <For each={points()} keyed={false}>
          {point => <circle cx={scale.x(point().x)} cy={scale.y(point().y)} r="6" fill="var(--color-series-1)" />}
        </For>
      )}
    </Plane>
  );
}

/** How far a label sits from its mark, in units of the axis. */
const offset = ({ min, max }: AxisRange) => (max - min) * 0.09;

export function VectorPlane(props: PictureProps<'vector-plane'>) {
  const vectors = createMemo(() =>
    props.visual.vectors.map((vector, index) =>
      index === 0 ? { ...vector, x: props.values.x ?? vector.x, y: props.values.y ?? vector.y } : vector,
    ),
  );
  /** Just past the tip, in the direction of the arrow. */
  const label = ({ x, y, label: text }: { x: number; y: number; label: string }) => {
    const length = Math.hypot(x, y) || 1;
    const gap = offset(props.visual.x) * 1.2;
    return { x: x + (x / length) * gap, y: y + (y / length || 1) * gap, text };
  };
  return (
    <Plane
      x={props.visual.x}
      y={props.visual.y}
      altText={props.visual.altText}
      equalUnits
      labels={vectors().map(label)}
      handle={
        props.onMove && vectors()[0] && { ...vectors()[0]!, hasOwnMark: true, onMove: (x, y) => props.onMove?.({ x, y }) }
      }
    >
      {scale => (
        <For each={vectors()} keyed={false}>
          {(vector, index) => (
            <Arrow
              from={[scale.x(0), scale.y(0)]}
              to={[scale.x(vector().x), scale.y(vector().y)]}
              isMovable={Boolean(props.onMove) && index === 0}
              index={index}
            />
          )}
        </For>
      )}
    </Plane>
  );
}

type Pixel = readonly [number, number];

function Arrow(props: {
  readonly from: Pixel;
  readonly to: Pixel;
  readonly isMovable: boolean;
  readonly index: number;
}) {
  const size = () => (props.isMovable ? 20 : 14);
  const head = () => {
    const [x, y] = props.to;
    const angle = Math.atan2(y - props.from[1], x - props.from[0]);
    const wing = (turn: number) => `${x - size() * Math.cos(angle + turn)},${y - size() * Math.sin(angle + turn)}`;
    return `${x},${y} ${wing(0.45)} ${wing(-0.45)}`;
  };
  const length = () => Math.hypot(props.to[0] - props.from[0], props.to[1] - props.from[1]);
  const hasLength = () => length() > 1;
  /** The line stops inside the head, so that it does not blunt the tip. */
  const shaft = () => (hasLength() ? Math.max(0, 1 - 10 / length()) : 0);
  return (
    <>
      {/* The dotted path shows the two numbers of the arrow the learner moves. */}
      <polyline
        points={props.isMovable ? `${props.from} ${props.to[0]},${props.from[1]} ${props.to}` : ''}
        fill="none"
        stroke="var(--color-muted)"
        stroke-width="2"
        stroke-dasharray="3 4"
      />
      <line
        x1={props.from[0]}
        y1={props.from[1]}
        x2={props.from[0] + (props.to[0] - props.from[0]) * shaft()}
        y2={props.from[1] + (props.to[1] - props.from[1]) * shaft()}
        stroke={series(props.index).stroke}
        stroke-width="4"
      />
      <Show when={hasLength()} fallback={<circle cx={props.to[0]} cy={props.to[1]} r="6" fill={series(props.index).stroke} />}>
        <polygon
          points={head()}
          fill={props.isMovable ? 'var(--color-ball)' : series(props.index).stroke}
          stroke={props.isMovable ? 'var(--color-ball-edge)' : 'none'}
          stroke-width="2"
          stroke-linejoin="round"
        />
      </Show>
    </>
  );
}

export function FunctionGraph(props: PictureProps<'function-graph'>) {
  const first = () => props.visual.functions[0]!;
  const x = () => props.values[props.visual.variable];
  return (
    <>
      <Plane
        x={props.visual.x}
        y={props.visual.y}
        altText={props.visual.altText}
        handle={
          x() === undefined
            ? undefined
            : {
                x: x()!,
                y: at(first().expression, props.visual.variable, props.values)(x()!),
                onMove: props.onMove && (moved => props.onMove?.({ [props.visual.variable]: moved })),
              }
        }
      >
        {scale => (
          <For each={props.visual.functions}>
            {({ expression }, index) => (
              <path
                d={curve(at(expression, props.visual.variable, props.values), props.visual.x, scale)}
                fill="none"
                stroke-width="3"
                {...series(index())}
              />
            )}
          </For>
        )}
      </Plane>
      <ul class="mt-2 flex flex-wrap justify-center gap-x-5 text-base" aria-hidden="true">
        <For each={props.visual.functions}>
          {({ label }, index) => (
            <li class="flex items-center gap-2">
              <svg width="26" height="6">
                <line x2="26" y1="3" y2="3" stroke-width="3" {...series(index())} />
              </svg>
              <RichText text={label} />
            </li>
          )}
        </For>
      </ul>
    </>
  );
}

export function DerivativeTangent(props: PictureProps<'derivative-tangent'>) {
  const f = (x: number) => at(props.visual.expression, props.visual.variable, props.values)(x);
  const x = () => props.values[props.visual.variable] ?? props.visual.at;
  const slope = createMemo(() => slopeAt(props.visual.expression, props.visual.variable, x(), props.values));
  /** The triangle: one unit to the right, then up or down by the slope. */
  const labels = () =>
    props.onMove
      ? [
          { x: x() + 0.5, y: f(x()) - Math.sign(slope() || 1) * offset(props.visual.y), text: '$1$' },
          { x: x() + 1 + offset(props.visual.x), y: f(x()) + slope() / 2, text: `$${formatNumber(slope())}$` },
        ].filter(label => label.x < props.visual.x.max && label.y < props.visual.y.max && label.y > props.visual.y.min)
      : [];
  return (
    <Plane
      x={props.visual.x}
      y={props.visual.y}
      altText={props.visual.altText}
      labels={labels()}
      handle={{
        x: x(),
        y: f(x()),
        onMove: props.onMove && (moved => props.onMove?.({ [props.visual.variable]: moved })),
      }}
    >
      {scale => (
        <>
          <path d={curve(f, props.visual.x, scale)} fill="none" stroke-width="3" {...series(0)} />
          <path
            d={curve(at => f(x()) + slope() * (at - x()), props.visual.x, scale)}
            fill="none"
            stroke-width="2.5"
            stroke={series(1).stroke}
          />
          <path
            d={`M${scale.x(x())} ${scale.y(f(x()))}H${scale.x(x() + 1)}V${scale.y(f(x()) + slope())}`}
            fill="none"
            stroke="var(--color-muted)"
            stroke-width="2"
            stroke-dasharray="3 4"
          />
        </>
      )}
    </Plane>
  );
}

export function GradientDescent(props: PictureProps<'gradient-descent'>) {
  const f = (x: number) => at(props.visual.expression, props.visual.variable, props.values)(x);
  const path = createMemo(() => descentPath(props.visual, props.values));
  /** The contract has no height range here, so the picture takes it from the curve. */
  const height = createMemo((): AxisRange => {
    const { min, max } = props.visual.x;
    const heights = Array.from({ length: 41 }, (_, index) => f(min + ((max - min) * index) / 40)).filter(Number.isFinite);
    return { min: Math.min(0, ...heights), max: Math.max(1, ...heights) };
  });
  return (
    <Plane
      x={props.visual.x}
      y={height()}
      altText={props.visual.altText}
      handle={{ x: path().at(-1)!, y: f(path().at(-1)!) }}
    >
      {scale => (
        <>
          <path d={curve(f, props.visual.x, scale)} fill="none" stroke-width="3" {...series(0)} />
          <polyline
            points={path()
              .map(x => `${scale.x(x)},${scale.y(f(x))}`)
              .join(' ')}
            fill="none"
            stroke="var(--color-series-2)"
            stroke-width="2"
          />
          <For each={path()} keyed={false}>
            {x => <circle cx={scale.x(x())} cy={scale.y(f(x()))} r="4" fill="var(--color-series-2)" />}
          </For>
        </>
      )}
    </Plane>
  );
}
