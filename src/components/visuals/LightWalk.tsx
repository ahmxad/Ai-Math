import { createMemo, For, Show } from 'solid-js';
import type { Walk, WalkPart } from '../../services/light-walk.ts';
import { formatNumber } from '../../services/math.ts';

const WIDTH = 300;
const PAD = 12;
const LANE = 20;
const COLOURS = [1, 2, 3, 4].map(number => `var(--color-series-${number})`);
const MOST_RISE = 11;

/**
 * Rods of glass in the light from above, and their shadow on a ruler. Each product has its own rods, its own colour and its own lane, so a
 * shadow that comes back to the left does not cover the one before it.
 */
export function LightWalk(props: {
  readonly walk: Walk;
  /** How many products are lit. */
  readonly lit: number;
  /** Where the learner thinks the shadow ends. */
  readonly mark: number | null;
}) {
  const unit = () => (WIDTH - 2 * PAD) / (props.walk.max - props.walk.min);
  const x = (value: number) => PAD + (value - props.walk.min) * unit();
  const rods = () => props.walk.parts.reduce((sum, { count }) => sum + count, 0);
  const rise = () => Math.min(MOST_RISE, 96 / rods());
  const litRods = () => props.walk.parts.slice(0, props.lit).reduce((sum, { count }) => sum + count, 0);
  /** Height of the drawing above the lanes. It has room only for what is lit, so that the question stays on the screen. */
  const top = () => (props.lit > 0 ? litRods() * rise() + 18 : 0);
  const ruler = () => top() + (props.lit > 0 ? props.lit * LANE + 8 : 0) + 20;
  /** Every tenth, fifth or single number is written, whatever fits. */
  const each = () => (unit() > 16 ? 1 : unit() > 5 ? 5 : 10);
  const ticks = () => Array.from({ length: props.walk.max - props.walk.min + 1 }, (_, index) => props.walk.min + index);
  const places = createMemo(() => {
    let below = 0;
    return props.walk.parts.map((part, index) => {
      const before = below;
      below += part.count;
      return { part, index, before };
    });
  });
  const y = (rodsBelow: number) => top() - rodsBelow * rise();
  /** A number beyond the ruler has no place on it. */
  const mark = () => (props.mark !== null && props.mark >= props.walk.min && props.mark <= props.walk.max ? props.mark : null);
  const label = () => {
    const shown = props.walk.parts.slice(0, props.lit);
    const own = mark() === null ? '' : ` Your number is at ${formatNumber(mark()!)}.`;
    return shown.length === 0
      ? `A ruler for the sum. The light is off.${own}`
      : `Light falls on rods of glass. ${shown.map(({ written, from, to }) => `${written}: the shadow goes from ${formatNumber(from)} to ${formatNumber(to)}.`).join(' ')}${own}`;
  };
  return (
    <svg viewBox={`0 0 ${WIDTH} ${ruler() + 26}`} class="mx-auto block w-full max-w-md" role="img" aria-label={label()}>
      <For each={places()}>
        {place => <Lit {...place} isLit={place.index < props.lit} x={x} y={y} rise={rise()} ruler={ruler()} top={top()} />}
      </For>
      <g stroke="var(--color-ink)">
        <path d={`M0 ${ruler()}H${WIDTH}`} stroke-width="var(--stroke-axis)" />
        <For each={ticks()}>
          {value => <path d={`M${x(value)} ${ruler()}v${value % 5 === 0 ? 9 : 5}`} stroke-width={value === 0 ? 2.5 : 1} />}
        </For>
      </g>
      <g class="tick" text-anchor="middle">
        <For each={ticks().filter(value => value % each() === 0)}>
          {value => (
            <text x={x(value)} y={ruler() + 24}>
              {formatNumber(value)}
            </text>
          )}
        </For>
      </g>
      <Show when={mark() !== null}>
        <path
          data-testid="mark"
          class="light-mark"
          d="M0 1l-9 -14h18z"
          style={{ transform: `translate(${x(mark() ?? 0)}px, ${ruler()}px)` }}
          fill="var(--color-ball)"
          stroke="var(--color-ball-edge)"
        />
      </Show>
    </svg>
  );
}

function Lit(props: {
  readonly part: WalkPart;
  readonly index: number;
  /** Rods below this part. */
  readonly before: number;
  readonly isLit: boolean;
  readonly x: (value: number) => number;
  readonly y: (rodsBelow: number) => number;
  readonly rise: number;
  readonly top: number;
  readonly ruler: number;
}) {
  const colour = () => COLOURS[props.index % COLOURS.length]!;
  const lane = () => props.top + props.index * LANE;
  const left = () => props.x(Math.min(props.part.from, props.part.to));
  const right = () => props.x(Math.max(props.part.from, props.part.to));
  const places = () => Array.from({ length: props.part.count }, (_, index) => index);
  /** The words stand beside the shadow where there is more room, and inside it only when it fills the picture. */
  const words = (): { readonly at: number; readonly anchor: 'start' | 'middle' | 'end' } => {
    if (Math.max(WIDTH - right(), left()) < 44) return { at: (left() + right()) / 2, anchor: 'middle' };
    return WIDTH - right() > left() ? { at: right() + 6, anchor: 'start' } : { at: left() - 6, anchor: 'end' };
  };
  return (
    <g class={['light', { 'light-on': props.isLit }]} style={{ '--delay': `${props.index * 420}ms` }}>
      <For each={places()}>
        {index => {
          const from = () => props.part.from + index * props.part.rod;
          const to = () => from() + props.part.rod;
          const low = () => props.y(props.before + index);
          /** A rod stops a little before its end, so that rods can be counted. */
          const at = (share: number) => `${props.x(from() + share * props.part.rod)} ${low() - share * props.rise}`;
          return (
            <>
              {/* The light itself, only for the moment in which it falls: left there, it would change the colours of the shadows. */}
              <path
                d={`M${props.x(from())} ${low()}L${props.x(to())} ${low() - props.rise}V${lane()}H${props.x(from())}z`}
                class="light-beam"
                fill={colour()}
              />
              <path
                d={`M${at(0.06)}L${at(0.94)}`}
                stroke={colour()}
                stroke-width="7"
              />
              <path
                d={`M${at(0.1)}L${at(0.9)}`}
                transform="translate(0 -1.8)"
                stroke="#fff"
                stroke-width="1"
                opacity="0.55"
              />
              {/* The shadow of this rod, with a gap, so that the rods can be counted. */}
              <path
                d={`M${props.x(from()) + Math.sign(props.part.rod)} ${lane() + 7}H${props.x(to()) - Math.sign(props.part.rod)}`}
                stroke={colour()}
                stroke-width="14"
              />
            </>
          );
        }}
      </For>
      <path d={`M${props.x(props.part.to)} ${lane() + 3}V${props.ruler}`} stroke={colour()} stroke-dasharray="2 3" />
      <text
        x={words().at}
        y={lane() + 11}
        text-anchor={words().anchor}
        class="light-word"
      >
        {props.part.written}
      </text>
    </g>
  );
}
