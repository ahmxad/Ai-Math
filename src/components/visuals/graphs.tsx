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
  { stroke: 'var(--color-series-4)', 'stroke-dasharray': '12 4 2 4' },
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
      labels={points().flatMap(({ x, y, label }, index) => {
        // A line that climbs away from the point would run through a label above it.
        const isBelow = props.visual.joined && (points()[index + 1]?.y ?? y) > y;
        return label ? [{ x, y: y + (isBelow ? -1 : 1) * offset(props.visual.x), text: label }] : [];
      })}
      handle={
        props.onMove && points()[0] && { ...points()[0]!, onMove: (x, y) => props.onMove?.({ x, y }) }
      }
    >
      {scale => (
        <>
          <Show when={props.visual.joined}>
            <polyline
              points={points()
                .map(({ x, y }) => `${scale.x(x)},${scale.y(y)}`)
                .join(' ')}
              fill="none"
              stroke="var(--color-series-1)"
              stroke-width="var(--stroke-curve)"
            />
          </Show>
          <For each={points()} keyed={false}>
            {point => <circle cx={scale.x(point().x)} cy={scale.y(point().y)} r="6" fill="var(--color-series-1)" />}
          </For>
        </>
      )}
    </Plane>
  );
}

/** How far a label sits from its mark, in units of the axis. */
const offset = ({ min, max }: AxisRange) => (max - min) * 0.09;

type DrawnVector = VisualOf<'vector-plane'>['vectors'][number];

export function VectorPlane(props: PictureProps<'vector-plane'>) {
  const vectors = createMemo(() =>
    props.visual.vectors.map((vector, index) =>
      index === 0 ? { ...vector, x: props.values.x ?? vector.x, y: props.values.y ?? vector.y } : vector,
    ),
  );
  const tip = ({ x, y, from }: DrawnVector) => ({ x: x + (from?.x ?? 0), y: y + (from?.y ?? 0) });
  /** Do both start at the same place and go the same way, and is the first one longer? */
  const covers = (long: DrawnVector, short: DrawnVector) =>
    (long.from?.x ?? 0) === (short.from?.x ?? 0) &&
    (long.from?.y ?? 0) === (short.from?.y ?? 0) &&
    long.x * short.y === long.y * short.x &&
    long.x * short.x + long.y * short.y > short.x ** 2 + short.y ** 2 + 1e-9;
  /** An arrow under a shorter one comes first and is wide, so that both can be seen for their whole length. */
  const drawn = () =>
    vectors()
      .map((vector, index) => ({ vector, index, isWide: vectors().some(other => covers(vector, other)) }))
      .sort((a, b) => Number(b.isWide) - Number(a.isWide));
  /** The middle of all arrows, to put labels on the outside of a chain. */
  const centre = () => {
    const tips = vectors().map(tip);
    return {
      x: tips.reduce((sum, { x }) => sum + x, 0) / (tips.length + 1),
      y: tips.reduce((sum, { y }) => sum + y, 0) / (tips.length + 1),
    };
  };
  /**
   * Just past the tip, in the direction of the arrow. In a chain, where tips meet, beside the middle
   * of the arrow instead.
   */
  const label = (vector: DrawnVector) => {
    const { x, y, label: text } = vector;
    const length = Math.hypot(x, y) || 1;
    const gap = offset(props.visual.x) * 1.2;
    const end = tip(vector);
    const beside = (from: { readonly x: number; readonly y: number }, away: { readonly x: number; readonly y: number }) => ({ x: from.x + away.x * gap, y: from.y + away.y * gap, away, text });
    // A longer arrow the same way would run through a label past the tip, so that one goes beside it.
    if (vectors().some(other => covers(other, vector))) return beside({ x, y }, { x: y / length, y: -x / length });
    if (!vectors().some(({ from }) => from)) return beside({ x, y }, { x: x / length, y: y / length || 1 });
    const middle = { x: end.x - x / 2, y: end.y - y / 2 };
    const isLeft = (middle.x - centre().x) * -y + (middle.y - centre().y) * x >= 0;
    const side = isLeft ? 1 : -1;
    return beside(middle, { x: (-y / length) * side, y: (x / length) * side });
  };
  /** Steep arrows that start at zero run through the numbers beside the upright axis. */
  const isSteep = (side: 1 | -1) => vectors().some(({ x, y, from }) => !from && x * side > 0 && Math.abs(y) > Math.abs(x));
  const handle = () => {
    const [first] = vectors();
    if (!props.onMove || !first) return undefined;
    const { x: startX, y: startY } = first.from ?? { x: 0, y: 0 };
    return { ...tip(first), hasOwnMark: true, onMove: (x: number, y: number) => props.onMove?.({ x: x - startX, y: y - startY }) };
  };
  return (
    <Plane
      x={props.visual.x}
      y={props.visual.y}
      altText={props.visual.altText}
      equalUnits
      hasNumbersRight={isSteep(-1) && !isSteep(1)}
      labels={vectors().map(label)}
      handle={handle()}
    >
      {scale => (
        <For each={drawn()} keyed={false}>
          {arrow => (
            <Arrow
              from={[scale.x(arrow().vector.from?.x ?? 0), scale.y(arrow().vector.from?.y ?? 0)]}
              to={[scale.x(tip(arrow().vector).x), scale.y(tip(arrow().vector).y)]}
              isMovable={Boolean(props.onMove) && arrow().index === 0}
              isWide={arrow().isWide}
              index={arrow().index}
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
  readonly isWide: boolean;
  readonly index: number;
}) {
  const size = () => (props.isWide ? 26 : props.isMovable ? 20 : 14);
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
        stroke-width="var(--stroke-help)"
        stroke-dasharray="3 4"
      />
      <line
        x1={props.from[0]}
        y1={props.from[1]}
        x2={props.from[0] + (props.to[0] - props.from[0]) * shaft()}
        y2={props.from[1] + (props.to[1] - props.from[1]) * shaft()}
        stroke={series(props.index).stroke}
        stroke-width={props.isWide ? 'var(--stroke-covered)' : 'var(--stroke-arrow)'}
        data-testid="arrow-shaft"
      />
      <Show when={hasLength()} fallback={<circle cx={props.to[0]} cy={props.to[1]} r="6" fill={series(props.index).stroke} />}>
        <polygon
          points={head()}
          fill={props.isMovable ? 'var(--color-ball)' : series(props.index).stroke}
          stroke={props.isMovable ? 'var(--color-ball-edge)' : 'none'}
          stroke-width="var(--stroke-help)"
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
          <>
            <Show when={props.visual.area}>
              {area => (
                <path
                  d={`${curve(at(first().expression, props.visual.variable, props.values), area(), scale)}L${scale.x(area().max)} ${scale.y(0)}L${scale.x(area().min)} ${scale.y(0)}Z`}
                  fill="var(--color-series-1)"
                  opacity="0.35"
                />
              )}
            </Show>
            <For each={props.visual.functions}>
              {({ expression }, index) => (
                <path
                  d={curve(at(expression, props.visual.variable, props.values), props.visual.x, scale)}
                  fill="none"
                  stroke-width="var(--stroke-curve)"
                  {...series(index())}
                />
              )}
            </For>
            <For each={props.visual.points ?? []}>
              {point => <circle data-testid="data-point" cx={scale.x(point.x)} cy={scale.y(point.y)} r="5" fill="var(--color-ink)" />}
            </For>
          </>
        )}
      </Plane>
      <ul class="picture-legend mt-2 flex flex-wrap justify-center gap-x-5 text-base" aria-hidden="true">
        <For each={props.visual.functions}>
          {({ label }, index) => (
            <li class="flex items-center gap-2">
              <svg width="26" height="6">
                <line x2="26" y1="3" y2="3" stroke-width="var(--stroke-curve)" {...series(index())} />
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
  /** The triangle starts at the ball, or ends there when the picture has no room on the right. */
  const left = () => (x() + 1 > props.visual.x.max ? x() - 1 : x());
  const onLine = (at: number) => f(x()) + slope() * (at - x());
  const inside = (value: number, range: AxisRange) =>
    Math.min(range.max - offset(range) / 2, Math.max(range.min + offset(range) / 2, value));
  /** The two sides of the triangle: one unit to the right, then up or down by the slope. */
  const labels = () => {
    if (!props.onMove || isZoomable()) return [];
    const isRoomRight = left() + 1 + offset(props.visual.x) < props.visual.x.max;
    return [
      { x: left() + 0.5, y: onLine(left()) - Math.sign(slope() || 1) * offset(props.visual.y), text: '$1$' },
      {
        x: left() + 1 + (isRoomRight ? 1 : -1) * offset(props.visual.x) * 0.9,
        y: onLine(left()) + slope() * (isRoomRight ? 0.5 : 0.25),
        text: `$${formatNumber(slope())}$`,
      },
    ].map(label => ({ ...label, x: inside(label.x, props.visual.x), y: inside(label.y, props.visual.y) }));
  };
  /** How many times closer than the whole picture. The ball stays where it is on the screen. */
  const zoom = () => props.values.zoom ?? 1;
  const isZoomable = () => props.values.zoom !== undefined;
  const closer = ({ min, max }: AxisRange, centre: number): AxisRange => ({
    min: centre - (centre - min) / zoom(),
    max: centre + (max - centre) / zoom(),
  });
  const xRange = () => closer(props.visual.x, x());
  return (
    <Plane
      x={xRange()}
      y={closer(props.visual.y, f(x()))}
      altText={props.visual.altText}
      labels={labels()}
      isCloseUp={zoom() > 1}
      handle={{
        x: x(),
        y: f(x()),
        isStill: !props.onMove || isZoomable(),
        onMove:
          !isZoomable() && props.onMove
            ? moved => props.onMove?.({ [props.visual.variable]: moved })
            : undefined,
      }}
    >
      {scale => (
        <>
          <path d={curve(f, xRange(), scale)} fill="none" stroke-width="var(--stroke-curve)" {...series(0)} />
          <path
            d={curve(onLine, xRange(), scale)}
            fill="none"
            stroke-width="var(--stroke-main)"
            stroke={series(1).stroke}
          />
          <path
            d={isZoomable() ? '' : `M${scale.x(left())} ${scale.y(onLine(left()))}H${scale.x(left() + 1)}V${scale.y(onLine(left() + 1))}`}
            fill="none"
            stroke="var(--color-muted)"
            stroke-width="var(--stroke-help)"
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
          <path d={curve(f, props.visual.x, scale)} fill="none" stroke-width="var(--stroke-curve)" {...series(0)} />
          <polyline
            points={path()
              .map(x => `${scale.x(x)},${scale.y(f(x))}`)
              .join(' ')}
            fill="none"
            stroke="var(--color-series-2)"
            stroke-width="var(--stroke-help)"
          />
          <For each={path()} keyed={false}>
            {x => <circle cx={scale.x(x())} cy={scale.y(f(x()))} r="4" fill="var(--color-series-2)" />}
          </For>
        </>
      )}
    </Plane>
  );
}
