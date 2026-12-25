import { createMemo, For, Show } from 'solid-js';
import { bell, cubic, cubicSlope, descent, draws, DROPS, INSTRUMENTS, valley, VALLEY_EDGE } from '../../services/lab.ts';
import { formatNumber } from '../../services/math.ts';
import { Canvas, Grab, Knob, trace, type SceneProps } from './kit.tsx';

export function Slopes(props: SceneProps) {
  /** A box is as wide as it is high, so that every slope looks as steep as it is. */
  const unit = () => Math.min(props.width / 5.8, props.height / 7.4);
  const X = (x: number) => props.width / 2 + x * unit();
  const Y = (y: number) => props.height / 2 - y * unit();
  const x = () => props.shown.x!;
  const slope = () => cubicSlope(x());
  const line = (at: number) => cubic(x()) + slope() * (at - x());
  const ticks = () => {
    const across = Math.ceil(props.width / unit() / 2);
    const up = Math.ceil(props.height / unit() / 2);
    const lines = (count: number, draw: (k: number) => string) => Array.from({ length: 2 * count + 1 }, (_, index) => draw(index - count)).join('');
    return lines(across, k => `M${X(k)} 0V${props.height}`) + lines(up, k => `M0 ${Y(k)}H${props.width}`);
  };
  const edge = () => props.width / unit() / 2;
  /** Where the step to the right begins. Near the right edge it ends at the point, because beyond it nothing can be seen. */
  const run = () => (x() > 1.6 ? x() - 1 : x());
  /** Too flat to be seen as a triangle. */
  const isFlat = () => Math.abs(slope()) * unit() < 10;
  return (
    <Canvas
      scene={props}
      label={INSTRUMENTS[2]!.altText(props.values)}
      overlay={
        <Grab scene={props} x={X(props.values.x!)} y={Y(cubic(props.values.x!))} onDrag={px => props.onMove?.({ x: (px - props.width / 2) / unit() })} />
      }
    >
      <path d={ticks()} stroke="var(--color-line)" />
      <path d={`M0 ${Y(0)}H${props.width}M${X(0)} 0V${props.height}`} stroke="var(--color-edge)" stroke-width="1.5" />
      <path d={`M${trace(props.width, px => Y(cubic((px - props.width / 2) / unit())))}`} fill="none" stroke="var(--tint)" stroke-width="14" opacity="0.18" />
      <path d={`M${trace(props.width, px => Y(cubic((px - props.width / 2) / unit())))}`} fill="none" stroke="var(--tint)" stroke-width="5" />
      <line x1={0} y1={Y(line(-edge()))} x2={props.width} y2={Y(line(edge()))} stroke="var(--color-ink)" stroke-width="3" />
      <Show when={!isFlat()}>
        <g stroke-width="6" stroke-linecap="round">
          <line x1={X(run())} y1={Y(line(run()))} x2={X(run() + 1)} y2={Y(line(run()))} stroke="var(--color-series-2)" />
          <line x1={X(run() + 1)} y1={Y(line(run()))} x2={X(run() + 1)} y2={Y(line(run() + 1))} stroke="var(--color-series-3)" />
        </g>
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
  const path = () => descent(props.values).path;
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
      overlay={
        <Grab scene={props} x={start()[0]} y={start()[1]} onDrag={px => props.onMove?.({ start: ((px - props.width / 2) / props.width) * 2 * VALLEY_EDGE })} />
      }
    >
      <path d={`M${ground()}V${props.height}H0z`} fill="var(--tint)" opacity="0.2" />
      <path d={`M${ground()}`} fill="none" stroke="var(--tint)" stroke-width="14" opacity="0.18" />
      <path d={`M${ground()}`} fill="none" stroke="var(--tint)" stroke-width="5" />
      <For each={made().slice(0, moves() > made().length - 1 ? undefined : -1)} keyed={false}>
        {(_, index) => <path d={arc(index)} fill="none" stroke="var(--color-ball)" stroke-width="2.5" stroke-dasharray="2 6" stroke-linecap="round" />}
      </For>
      <For each={made()} keyed={false}>
        {at => <circle cx={X(at())} cy={Y(valley(at()))} r="5" fill="var(--color-ink)" />}
      </For>
      <Show when={moves() > 0.02}>
        <Knob x={start()[0]} y={start()[1]} isGhost />
      </Show>
      <Knob x={ball()[0]} y={ball()[1]} isFresh={props.isFresh} />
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
  const middle = () => {
    const [from, to] = [X(mean() - sd()), X(mean() + sd())];
    const points = Array.from({ length: 41 }, (_, k) => from + ((to - from) * k) / 40);
    return `M${from} ${floor()}L${points.map(px => `${px.toFixed(1)} ${height(px).toFixed(1)}`).join('L')}L${to} ${floor()}z`;
  };
  // The balls have together the area below the curve, so a pile of them has its shape.
  const size = () => Math.sqrt(((props.width / (2 * SIDE)) * (floor() - 6)) / TOP / DROPS);
  const random = createMemo(() => draws(props.values.seed!));
  /** Each ball lands on those that are there already. */
  const drops = () => {
    const piles = new Map<number, number>();
    return random()
      .slice(0, Math.ceil(props.shown.drops!))
      .map((number, index) => {
        const column = Math.round((X(mean() + sd() * number) - props.width / 2) / size());
        const below = piles.get(column) ?? 0;
        piles.set(column, below + 1);
        const rest = floor() - (below + 0.5) * size();
        const fallen = Math.min(1, (props.shown.drops! - index) / 14);
        return {
          x: props.width / 2 + column * size(),
          y: props.shown.drops! >= DROPS ? rest : -10 + (rest + 10) * fallen ** 2,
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
          <Grab
            scene={props}
            x={X(props.values.mean! + props.values.sd!)}
            y={Y(bell(props.values.sd!, 0, props.values.sd!))}
            onDrag={px => props.onMove?.({ sd: back(px) - props.values.mean! })}
          />
          <Grab scene={props} x={X(props.values.mean!)} y={Y(bell(0, 0, props.values.sd!))} onDrag={px => props.onMove?.({ mean: back(px) })} />
        </>
      }
    >
      <path d={`M${trace(props.width, height, 3)}V${floor()}H0z`} fill="var(--tint)" opacity="0.16" />
      <path d={middle()} fill="var(--tint)" opacity="0.5" />
      <For each={drops()} keyed={false}>
        {drop => (
          <circle
            cx={drop().x}
            cy={drop().y}
            r={size() / 2 - 0.5}
            fill={drop().isInside ? 'var(--tint)' : 'var(--color-ground)'}
            stroke={drop().isInside ? 'var(--color-ground)' : 'var(--tint)'}
            data-testid="drop"
          />
        )}
      </For>
      <path d={`M${X(mean())} ${floor()}V${Y(bell(0, 0, sd()))}`} stroke="var(--color-ink)" stroke-width="2" stroke-dasharray="5 6" />
      <path d={`M${trace(props.width, height, 3)}`} fill="none" stroke="var(--tint)" stroke-width="14" opacity="0.18" />
      <path d={`M${trace(props.width, height, 3)}`} fill="none" stroke="var(--tint)" stroke-width="5" />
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
