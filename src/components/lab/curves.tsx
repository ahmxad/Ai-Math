import { createMemo, For, Show } from 'solid-js';
import { bell, cubic, cubicSlope, descent, draws, DROPS, INSTRUMENTS, MOST_DROPS, valley, VALLEY_EDGE } from '../../services/lab.ts';
import { formatNumber } from '../../services/math.ts';
import { Canvas, Grab, Knob, Tag, trace, type SceneProps } from './kit.tsx';

export function Slopes(props: SceneProps) {
  /** A box is as wide as it is high, so that every slope looks as steep as it is. */
  const unit = () => Math.min(props.width / 6.4, props.height / 7.6);
  const X = (x: number) => props.width / 2 + x * unit();
  const Y = (y: number) => props.height / 2 - y * unit();
  const x = () => props.shown.x!;
  const slope = () => cubicSlope(x());
  const line = (at: number) => cubic(x()) + slope() * (at - x());
  const ticks = () => {
    const across = Math.ceil(props.width / 2 / unit());
    const up = Math.ceil(props.height / 2 / unit());
    const lines = (count: number, draw: (k: number) => string) => Array.from({ length: 2 * count + 1 }, (_, index) => draw(index - count)).join('');
    return lines(across, k => `M${X(k)} 0V${props.height}`) + lines(up, k => `M0 ${Y(k)}H${props.width}`);
  };
  const edge = () => props.width / 2 / unit();
  /** From where to where the point has been. It begins anew when the learner takes hold of it. */
  const been = createMemo<{ readonly from: number; readonly to: number; readonly isFresh: boolean | undefined }>(before =>
    before && before.isFresh === props.isFresh
      ? { ...before, from: Math.min(before.from, x()), to: Math.max(before.to, x()) }
      : { from: x(), to: x(), isFresh: props.isFresh },
  );
  /** One dot for each tenth: as high as the slope there. */
  const dots = () => {
    const first = Math.ceil(been().from * 10 - 1e-6);
    return Array.from({ length: Math.max(0, Math.floor(been().to * 10 + 1e-6) - first + 1) }, (_, k) => (first + k) / 10);
  };
  /** Too flat to be seen as a triangle. */
  const isFlat = () => Math.abs(slope()) * unit() < 10;
  return (
    <Canvas
      scene={props}
      label={INSTRUMENTS[2]!.altText(props.values)}
      back={
        <>
          <path d={ticks()} stroke="var(--color-line)" />
          <path d={`M0 ${Y(0)}H${props.width}M${X(0)} 0V${props.height}`} stroke="var(--color-edge)" stroke-width="1.5" />
          <path d={`M${trace(props.width, px => Y(cubic((px - props.width / 2) / unit())))}`} fill="none" stroke="var(--tint)" stroke-width="14" opacity="0.18" />
          <path d={`M${trace(props.width, px => Y(cubic((px - props.width / 2) / unit())))}`} fill="none" stroke="var(--tint)" stroke-width="5" data-part="curve" />
        </>
      }
      overlay={
        <>
          <Show when={Math.abs(slope()) * unit() > 26}>
            <Tag scene={props} part="run" x={X(x() + 0.5)} y={Y(line(x())) + (slope() > 0 ? 16 : -16)}>
              run
            </Tag>
            <Tag scene={props} part="rise" x={X(x() + 1) + 24} y={Y((line(x()) + line(x() + 1)) / 2)}>
              rise
            </Tag>
          </Show>
          <Show when={dots().length > 5}>
            <Tag scene={props} part="dots" x={X(been().from) - 4} y={Y(cubicSlope(been().from)) - 18}>
              slopes
            </Tag>
          </Show>
          <Grab part="curve" scene={props} x={X(props.values.x!)} y={Y(cubic(props.values.x!))} onDrag={px => props.onDrag?.({ x: (px - props.width / 2) / unit() })} />
        </>
      }
    >
      <line x1={X(-edge())} y1={Y(line(-edge()))} x2={X(edge())} y2={Y(line(edge()))} stroke="var(--color-ink)" stroke-width="3" data-part="line" />
      <Show when={!isFlat()}>
        <g stroke-width="6" stroke-linecap="round">
          <line x1={X(x())} y1={Y(line(x()))} x2={X(x() + 1)} y2={Y(line(x()))} stroke="var(--color-series-2)" data-part="run" />
          <line x1={X(x() + 1)} y1={Y(line(x()))} x2={X(x() + 1)} y2={Y(line(x() + 1))} stroke="var(--color-series-3)" data-part="rise" />
        </g>
      </Show>
      <Show when={!props.isTile}>
        <For each={dots()} keyed={false}>
          {at => <circle cx={X(at())} cy={Y(cubicSlope(at()))} r="3.5" fill="var(--color-series-3)" data-testid="slope-dot" data-part="dots" />}
        </For>
      </Show>
      <Knob x={X(x())} y={Y(cubic(x()))} isFresh={props.isFresh} />
    </Canvas>
  );
}

const LOW = -3.4;
const HIGH = 3.6;

export function GradientDescent(props: SceneProps) {
  const X = (x: number) => props.width / 2 + (x / VALLEY_EDGE) * (props.width / 2);
  const Y = (y: number) => ((HIGH - y) / (HIGH - LOW)) * props.height;
  const ground = () => trace(props.width, px => Y(valley(((px - props.width / 2) / props.width) * 2 * VALLEY_EDGE)));
  /** The path belongs to the numbers that are set. Only the ball moves along it. */
  const path = () => descent({ ...props.values, start: props.shown.start! }).path;
  const moves = () => Math.min(path().length - 1, props.shown.moves!);
  /** A move does not follow the curve. It goes straight, over any hill, in an arc that is higher for a longer move. */
  const along = (from: number, to: number, share: number) => {
    const x = from + (to - from) * share;
    const straight = valley(from) + (valley(to) - valley(from)) * share;
    return [X(x), Y(Math.max(straight, valley(x)) + Math.min(2.4, 0.35 * (to - from) ** 2) * share * (1 - share) * 4)] as const;
  };
  const arc = (index: number) => {
    const [from, to] = [path()[index]!, path()[index + 1]!];
    return `M${Array.from({ length: 13 }, (_, k) =>
      along(from, to, k / 12)
        .map(value => value.toFixed(1))
        .join(' '),
    ).join('L')}`;
  };
  const ball = () => {
    const whole = Math.min(path().length - 1, Math.floor(moves()));
    const next = path()[whole + 1];
    return next === undefined ? ([X(path()[whole]!), Y(valley(path()[whole]!))] as const) : along(path()[whole]!, next, moves() - whole);
  };
  const made = () => path().slice(0, Math.floor(moves()) + 1);
  const start = () => [X(path()[0]!), Y(valley(path()[0]!))] as const;
  return (
    <Canvas
      scene={props}
      label={INSTRUMENTS[3]!.altText(props.values)}
      back={
        <>
          <path d={`M${ground()}V${props.height}H0z`} fill="var(--tint)" opacity="0.2" />
          <path d={`M${ground()}`} fill="none" stroke="var(--tint)" stroke-width="14" opacity="0.18" />
          <path d={`M${ground()}`} fill="none" stroke="var(--tint)" stroke-width="5" data-part="curve" />
        </>
      }
      overlay={
        <>
          <Tag scene={props} part="curve" x={X(0.13)} y={Y(valley(0.13)) + 24}>
            error curve
          </Tag>
          <Show when={moves() > 0.5}>
            <Tag scene={props} part="start" x={start()[0] + (path()[0]! > 0 ? -44 : 44)} y={start()[1]}>
              start
            </Tag>
          </Show>
          <Grab part={moves() > 0.02 ? 'start' : 'ball'} scene={props} x={start()[0]} y={start()[1]} onDrag={px => props.onDrag?.({ start: ((px - props.width / 2) / props.width) * 2 * VALLEY_EDGE })} />
        </>
      }
    >
      <For each={made().slice(0, moves() > made().length - 1 ? undefined : -1)} keyed={false}>
        {(_, index) => <path d={arc(index)} fill="none" stroke="var(--color-way)" stroke-width="2.5" stroke-dasharray="2 6" stroke-linecap="round" data-part="move" />}
      </For>
      <For each={moves() > 0.02 ? made() : []} keyed={false}>
        {at => <circle cx={X(at())} cy={Y(valley(at()))} r="5" fill="var(--color-ink)" data-part="place" />}
      </For>
      <Show when={!props.isTile}>
        <g class="tick" text-anchor="middle">
          <For each={[-2, 0, 2]}>
            {number => (
              <>
                <path d={`M${X(number)} ${props.height}v-7`} stroke="var(--color-edge)" stroke-width="1.5" />
                <text x={X(number)} y={props.height - 13}>
                  {number === 0 ? 'x = 0' : formatNumber(number)}
                </text>
              </>
            )}
          </For>
        </g>
      </Show>
      <Show when={moves() > 0.02}>
        <Knob x={start()[0]} y={start()[1]} isGhost />
      </Show>
      <g data-part="ball">
        <Knob x={ball()[0]} y={ball()[1]} isFresh={props.isFresh} />
      </g>
    </Canvas>
  );
}

const SIDE = 7;
const TOP = 0.86;

export function Distributions(props: SceneProps) {
  /** Below the line there is room for the numbers. */
  const floor = () => props.height - (props.isTile ? 24 : 34);
  const X = (x: number) => props.width / 2 + (x / SIDE) * (props.width / 2);
  const Y = (y: number) => floor() - (y / TOP) * (floor() - 6);
  const mean = () => props.shown.mean!;
  const sd = () => props.shown.sd!;
  const back = (px: number) => ((px - props.width / 2) / props.width) * 2 * SIDE;
  const height = (px: number) => Y(bell(back(px), mean(), sd()));
  /** Drawn three times, worked out once. */
  const curve = createMemo(() => trace(props.width, height, 4));
  const middle = () => {
    const [from, to] = [X(mean() - sd()), X(mean() + sd())];
    const points = Array.from({ length: 41 }, (_, k) => from + ((to - from) * k) / 40);
    return `M${from} ${floor()}L${points.map(px => `${px.toFixed(1)} ${height(px).toFixed(1)}`).join('L')}L${to} ${floor()}z`;
  };
  /** As high as the ball on the side. */
  const side = () => Y(bell(sd(), 0, sd()));
  /** How many there are at the end of this round. */
  const total = () => Math.max(DROPS, Math.ceil(props.shown.drops! / DROPS) * DROPS);
  // The balls have together the area below the curve, so a pile of them has its shape.
  const size = () => Math.sqrt(((props.width / (2 * SIDE)) * (floor() - 6)) / TOP / total());
  /** So many columns, a little wider or narrower than a ball, fill exactly one spread. So each column is inside or outside. */
  const columns = () => Math.max(1, Math.round((X(sd()) - X(0)) / size()));
  const wide = () => (X(sd()) - X(0)) / columns();
  /** What a ball adds to its column, so that the pile keeps its area whatever the width of the columns is. */
  const high = () => size() ** 2 / wide();
  const random = createMemo(() => draws(props.values.seed!, MOST_DROPS));
  /** Each ball lands on those that are there already. */
  const drops = () => {
    const piles = new Map<number, number>();
    return random()
      .slice(0, Math.ceil(props.shown.drops!))
      .map((number, index) => {
        const column = Math.floor(number * columns());
        const below = piles.get(column) ?? 0;
        piles.set(column, below + 1);
        const rest = floor() - (below + 0.5) * high();
        const fallen = Math.min(1, (props.shown.drops! - index) / 14);
        return {
          x: X(mean() + (sd() * (column + 0.5)) / columns()),
          // Only while it runs the count has a fraction, and balls are in the air.
          y: Number.isInteger(props.shown.drops!) ? rest : -10 + (rest + 10) * fallen ** 2,
          isInside: Math.abs(number) <= 1,
        };
      });
  };
  const numbers = () => (props.width > 700 ? [-6, -5, -4, -3, -2, -1, 0, 1, 2, 3, 4, 5, 6] : [-6, -4, -2, 0, 2, 4, 6]);
  return (
    <Canvas
      scene={props}
      label={INSTRUMENTS[4]!.altText(props.values)}
      overlay={
        <>
          <Tag scene={props} part="mean" x={X(mean())} y={Y(bell(0, 0, sd())) - 26}>
            mean
          </Tag>
          <Tag scene={props} part="spread" x={X(mean() + sd()) + 46} y={side()}>
            spread
          </Tag>
          <Show when={X(sd()) - X(0) > 26 && props.shown.drops === 0}>
            <Tag scene={props} part="middle" x={X(mean())} y={(side() + floor()) / 2 + 8}>
              68 %
            </Tag>
          </Show>
          <Grab
            part="spread"
            scene={props}
            x={X(props.values.mean! + props.values.sd!)}
            y={Y(bell(props.values.sd!, 0, props.values.sd!))}
            onDrag={px => props.onDrag?.({ sd: back(px) - props.values.mean! })}
          />
          <Grab part="mean" scene={props} x={X(props.values.mean!)} y={Y(bell(0, 0, props.values.sd!))} onDrag={px => props.onDrag?.({ mean: back(px) })} />
        </>
      }
    >
      <path d={`M${curve()}V${floor()}H0z`} fill="var(--tint)" opacity="0.16" />
      <path d={middle()} fill="var(--tint)" opacity="0.5" data-part="middle" />
      <path
        d={`M${X(mean() - sd())} ${floor()}V${height(X(mean() - sd()))}M${X(mean() + sd())} ${floor()}V${height(X(mean() + sd()))}`}
        stroke="var(--tint)"
        stroke-width="2"
      />
      <For each={drops()} keyed={false}>
        {drop => (
          <circle
            cx={drop().x}
            cy={drop().y}
            r={Math.min(wide(), high()) / 2 - 0.5}
            fill={drop().isInside ? 'var(--tint)' : 'var(--color-ground)'}
            stroke={drop().isInside ? 'var(--color-ground)' : 'var(--tint)'}
            data-testid="drop"
            data-part="ball"
          />
        )}
      </For>
      <path d={`M${X(mean())} ${floor()}V${Y(bell(0, 0, sd()))}`} stroke="var(--color-ink)" stroke-width="2" stroke-dasharray="5 6" data-part="mean" />
      <path d={`M${X(mean())} ${side()}H${X(mean() + sd())}`} stroke="var(--color-ink)" stroke-width="2.5" data-part="spread" />
      <path d={`M${curve()}`} fill="none" stroke="var(--tint)" stroke-width="14" opacity="0.18" />
      <path d={`M${curve()}`} fill="none" stroke="var(--tint)" stroke-width="5" data-part="curve" />
      <path d={`M0 ${floor()}H${props.width}`} stroke="var(--color-edge)" stroke-width="1.5" />
      <Show when={!props.isTile}>
        <g class="tick" text-anchor="middle">
          <For each={numbers()}>
            {number => (
              <>
                <path d={`M${X(number)} ${floor()}v6`} stroke="var(--color-edge)" stroke-width="1.5" />
                <text x={X(number)} y={floor() + 22}>
                  {formatNumber(number)}
                </text>
              </>
            )}
          </For>
        </g>
      </Show>
      <Knob x={X(mean() + sd())} y={Y(bell(sd(), 0, sd()))} isFresh={props.isFresh} />
      <Knob x={X(mean())} y={Y(bell(0, 0, sd()))} isFresh={props.isFresh} />
    </Canvas>
  );
}
