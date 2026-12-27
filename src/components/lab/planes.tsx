import { For, Show } from 'solid-js';
import { applied, INSTRUMENTS, shadow, table, type Table } from '../../services/lab.ts';
import { Canvas, Grab, Knob, Tag, type SceneProps } from './kit.tsx';

type Point = readonly [number, number];

/** Zero is in the middle, or `lower` by some units, and `reach` units fit in every direction. */
function useGround(props: SceneProps, reach: number, lower = 0) {
  const unit = () => Math.min(props.width, props.height) / (2 * reach);
  return {
    unit,
    at: (x: number, y: number): Point => [props.width / 2 + x * unit(), props.height / 2 - (y - lower) * unit()],
    back: (x: number, y: number): Point => [(x - props.width / 2) / unit(), (props.height / 2 - y) / unit() + lower],
  };
}
type Ground = ReturnType<typeof useGround>;

const SAME: Table = [
  [1, 0],
  [0, 1],
];
/** Lines of a grid, moved by a matrix. */
function gridPath({ at }: Ground, matrix: Table, reach: number) {
  const line = (from: Point, to: Point) => `M${at(...applied(matrix, ...from)).join(' ')}L${at(...applied(matrix, ...to)).join(' ')}`;
  let path = '';
  for (let k = -reach; k <= reach; k++) path += line([k, -reach], [k, reach]) + line([-reach, k], [reach, k]);
  return path;
}

/** The knob sits at the tip, so the arrow stops at its edge. */
function Beam(props: { readonly from: Point; readonly to: Point; readonly colour: string; readonly part: string }) {
  return (
    <g data-part={props.part}>
      <line
        x1={props.from[0]}
        y1={props.from[1]}
        x2={props.to[0]}
        y2={props.to[1]}
        stroke={props.colour}
        stroke-width="16"
        opacity="0.2"
        stroke-linecap="round"
      />
      <line x1={props.from[0]} y1={props.from[1]} x2={props.to[0]} y2={props.to[1]} stroke={props.colour} stroke-width="5" stroke-linecap="round" />
    </g>
  );
}

export function Vectors(props: SceneProps) {
  const ground = useGround(props, 5.7);
  const zero = () => ground.at(0, 0);
  const u = () => ground.at(props.shown.ux!, props.shown.uy!);
  const v = () => ground.at(props.shown.vx!, props.shown.vy!);
  const cast = () => shadow(props.shown);
  const foot = () => ground.at(cast().x, cast().y);
  const isSquare = () => Math.abs(cast().score) < 1e-9 && (props.shown.ux! !== 0 || props.shown.uy! !== 0) && (props.shown.vx! !== 0 || props.shown.vy! !== 0);
  /** The small square that marks a right angle. */
  const corner = () => {
    const [ux = 0, uy = 0, vx = 0, vy = 0] = [props.shown.ux, props.shown.uy, props.shown.vx, props.shown.vy];
    const [a, b] = [Math.min(1, 0.6 / (Math.hypot(ux, uy) || 1)), Math.min(1, 0.6 / (Math.hypot(vx, vy) || 1))];
    return `M${ground.at(ux * a, uy * a)}L${ground.at(ux * a + vx * b, uy * a + vy * b)}L${ground.at(vx * b, vy * b)}`;
  };
  /** Each name stands beside its tip, on the side where the other arrow is not. */
  const name = (tip: Point, x: number, y: number, side: number): Point => {
    const length = Math.hypot(x, y) || 1;
    return [tip[0] + (x / length) * 10 - side * (y / length) * 27, tip[1] - (y / length) * 10 - side * (x / length) * 27];
  };
  /** Beside the middle of the shadow, on the side where u is not. */
  const under = (): Point => {
    const long = Math.hypot(props.shown.vx!, props.shown.vy!) || 1;
    const [x, y] = [props.shown.vx! / long, props.shown.vy! / long];
    return [(zero()[0] + foot()[0]) / 2 + side() * y * 34, (zero()[1] + foot()[1]) / 2 + side() * x * 22];
  };
  const side = () => (props.shown.vx! * props.shown.uy! - props.shown.vy! * props.shown.ux! >= 0 ? 1 : -1);
  return (
    <Canvas
      scene={props}
      label={INSTRUMENTS[0].altText(props.values)}
      back={
        <>
          <path d={gridPath(ground, SAME, 30)} stroke="var(--color-line)" />
          <path d={`M0 ${zero()[1]}H${props.width}M${zero()[0]} 0V${props.height}`} stroke="var(--color-edge)" stroke-width="1.5" />
        </>
      }
      overlay={
        <>
          <Show when={Math.hypot(foot()[0] - zero()[0], foot()[1] - zero()[1]) > 36}>
            <Tag scene={props} part="shadow" x={under()[0]} y={under()[1]}>
              shadow
            </Tag>
          </Show>
          <Grab
            part="v"
            scene={props}
            x={ground.at(props.values.vx!, props.values.vy!)[0]}
            y={ground.at(props.values.vx!, props.values.vy!)[1]}
            onDrag={(x, y) => {
              const [vx, vy] = ground.back(x, y);
              props.onDrag?.({ vx, vy });
            }}
          />
          <Grab
            part="u"
            scene={props}
            x={ground.at(props.values.ux!, props.values.uy!)[0]}
            y={ground.at(props.values.ux!, props.values.uy!)[1]}
            onDrag={(x, y) => {
              const [ux, uy] = ground.back(x, y);
              props.onDrag?.({ ux, uy });
            }}
          />
        </>
      }
    >
      {/* The light that falls, and the shadow. */}
      <polygon points={`${zero()} ${u()} ${foot()}`} fill="var(--color-ball)" opacity="0.14" data-part="light" />
      <line x1={u()[0]} y1={u()[1]} x2={foot()[0]} y2={foot()[1]} stroke="var(--color-way)" stroke-width="2" stroke-dasharray="5 6" data-part="light" />
      <Beam part="v" from={zero()} to={v()} colour="var(--color-series-2)" />
      <line x1={zero()[0]} y1={zero()[1]} x2={foot()[0]} y2={foot()[1]} stroke="var(--color-ink)" stroke-width="9" opacity="0.85" data-testid="shadow" data-part="shadow" />
      <Beam part="u" from={zero()} to={u()} colour="var(--color-series-1)" />
      <Show when={isSquare()}>
        <path d={corner()} fill="none" stroke="var(--color-ink)" stroke-width="2.5" data-testid="right-angle" />
      </Show>
      <Knob x={v()[0]} y={v()[1]} isFresh={props.isFresh} />
      <Knob x={u()[0]} y={u()[1]} isFresh={props.isFresh} />
      <Show when={!props.isTile}>
        <g class="lab-name">
          <text x={name(u(), props.shown.ux!, props.shown.uy!, side())[0]} y={name(u(), props.shown.ux!, props.shown.uy!, side())[1] + 7}>
            u
          </text>
          <text x={name(v(), props.shown.vx!, props.shown.vy!, -side())[0]} y={name(v(), props.shown.vx!, props.shown.vy!, -side())[1] + 7}>
            v
          </text>
        </g>
      </Show>
    </Canvas>
  );
}

/** A letter that looks different from behind. */
const LETTER: readonly Point[] = [
  [0.35, 0.3],
  [0.7, 0.3],
  [0.7, 1.05],
  [1.35, 1.05],
  [1.35, 1.4],
  [0.7, 1.4],
  [0.7, 1.85],
  [1.55, 1.85],
  [1.55, 2.2],
  [0.35, 2.2],
];

export function Matrices(props: SceneProps) {
  const ground = useGround(props, 3.5, 0.85);
  const now = () => table(props.shown);
  const letter = (matrix: Table) => LETTER.map(point => ground.at(...applied(matrix, ...point)).join(',')).join(' ');
  /** So many lines on each side of zero fill the screen: the more the matrix pulls the grid apart, the fewer. */
  const seen = () => {
    const [[a, b], [c, d]] = now();
    const [sum, area] = [a * a + b * b + c * c + d * d, a * d - b * c];
    const least = Math.sqrt(Math.max(0, (sum - Math.sqrt(Math.max(0, sum * sum - 4 * area * area))) / 2));
    const corner = Math.hypot(props.width, props.height) / 2 / ground.unit() + 1;
    return Math.min(14, Math.ceil(corner / Math.max(least, 0.01)));
  };
  const tips = () => [ground.at(...applied(now(), 1, 0)), ground.at(...applied(now(), 0, 1))] as const;
  /** The name of an arrow stands behind its tip. */
  const beyond = (index: 0 | 1): Point => {
    const [x, y] = tips()[index];
    const [fromX, fromY] = ground.at(0, 0);
    const long = Math.hypot(x - fromX, y - fromY) || 1;
    return [x + ((x - fromX) / long) * 50, y + ((y - fromY) / long) * 28];
  };
  const set = (x: 'a' | 'b', y: 'c' | 'd') => (px: number, py: number) => {
    const [toX, toY] = ground.back(px, py);
    props.onDrag?.({ [x]: toX, [y]: toY });
  };
  return (
    <Canvas
      scene={props}
      label={INSTRUMENTS[1]!.altText(props.values)}
      back={
        <>
          <path d={gridPath(ground, SAME, 16)} stroke="var(--color-line)" />
          <polygon points={letter(SAME)} fill="none" stroke="var(--color-edge)" stroke-dasharray="4 4" stroke-width="1.5" data-part="old" />
        </>
      }
      overlay={
        <>
          <Show when={props.height > 240}>
            <Tag scene={props} part="old" x={ground.at(1.55, 0)[0] + 32} y={ground.at(0, 2.02)[1]}>
              before
            </Tag>
            <Tag scene={props} part="one" x={beyond(0)[0]} y={beyond(0)[1]}>
              column 1
            </Tag>
            <Tag scene={props} part="two" x={beyond(1)[0]} y={beyond(1)[1]}>
              column 2
            </Tag>
          </Show>
          <Grab part="two" scene={props} x={ground.at(props.values.b!, props.values.d!)[0]} y={ground.at(props.values.b!, props.values.d!)[1]} onDrag={set('b', 'd')} />
          <Grab part="one" scene={props} x={ground.at(props.values.a!, props.values.c!)[0]} y={ground.at(props.values.a!, props.values.c!)[1]} onDrag={set('a', 'c')} />
        </>
      }
    >
      <path d={gridPath(ground, now(), seen())} stroke="var(--tint)" stroke-width="1.5" opacity="0.75" data-part="grid" />
      <polygon points={letter(now())} fill="var(--tint)" opacity="0.9" data-testid="letter" data-part="letter" />
      <For each={tips()} keyed={false}>
        {(tip, index) => (
          <>
            <Beam part={index ? 'two' : 'one'} from={ground.at(0, 0)} to={tip()} colour={`var(--color-series-${index + 1})`} />
            <Knob x={tip()[0]} y={tip()[1]} isFresh={props.isFresh} />
            {/* Arrow 1 and arrow 2, so that nobody has to tell them apart by colour. */}
            <Show when={!props.isTile}>
              <text x={tip()[0]} y={tip()[1] + 5} class="lab-count">
                {index + 1}
              </text>
            </Show>
          </>
        )}
      </For>
    </Canvas>
  );
}
