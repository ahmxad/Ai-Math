/** The first pictures a beginner meets: groups of things, the number line and the balance. */
import { For, Repeat, Show } from 'solid-js';
import { decimalsFor, evaluate, formatFraction, formatNumber, toLatex, type Values } from '../../services/math.ts';
import { machineOutputs, type VisualOf } from '../../services/visuals.ts';
import { Icon } from '../Icon.tsx';
import { RichText } from '../RichText.tsx';
import { Ball, DragHandle, fitScreen, tickStep } from './Plane.tsx';

interface BasicProps<K extends 'number-line' | 'arithmetic-groups' | 'fraction' | 'equation-balance' | 'function-machine'> {
  readonly visual: VisualOf<K>;
  readonly values: Values;
  readonly onMove?: (values: Values) => void;
}

const LINE = { width: 300, pad: 20, y: 52 };

export function NumberLine(props: BasicProps<'number-line'>) {
  let svg!: SVGSVGElement;
  const unit = () => (LINE.width - 2 * LINE.pad) / (props.visual.range.max - props.visual.range.min);
  const x = (value: number) => LINE.pad + (value - props.visual.range.min) * unit();
  const ticks = () => {
    const { min, max } = props.visual.range;
    return Array.from({ length: Math.round((max - min) / props.visual.tick) + 1 }, (_, index) => min + index * props.visual.tick);
  };
  const written = (value: number) => formatNumber(value, decimalsFor(props.visual.tick));
  /** Every tick is drawn, but only as many are numbered as fit. */
  const isNumbered = (value: number) => {
    let every = Math.max(props.visual.tick, tickStep(props.visual.range));
    // With a gap that is too small, "-10 -8" reads like a calculation.
    const widest = Math.max(...ticks().map(tick => written(tick).length)) * 7;
    while (widest > every * unit() * 0.75) every *= 2;
    return Math.abs(value / every - Math.round(value / every)) < 1e-9;
  };
  const value = (index: number) => (index === 0 ? props.values.value : undefined) ?? props.visual.marks[index]!.value;
  /** Fractions are taller than the digits of a whole number. */
  const hasFractions = () => props.visual.numbers === 'fractions';
  /** Labels that would touch the one before them move up into a second row. */
  const isRaised = () => {
    const raised = props.visual.marks.map(() => false);
    let previous: { end: number; raised: boolean } | undefined;
    const order = props.visual.marks.map((mark, index) => ({ index, label: mark.label, at: x(value(index)) }));
    for (const { index, label, at } of order.sort((a, b) => a.at - b.at)) {
      if (!label) continue;
      const half = (label.replace(/\\(frac)?|[$_{}\s]/g, '').length * 9) / 2;
      raised[index] = previous !== undefined && !previous.raised && at - half < previous.end;
      previous = { end: at + half, raised: raised[index] };
    }
    return raised;
  };
  const lift = () => (isRaised().includes(true) ? 22 : 0);
  const height = () => (hasFractions() ? 100 : 84) + lift();
  const drag = (event: PointerEvent) => {
    const at = new DOMPoint(event.clientX, event.clientY).matrixTransform(svg.getScreenCTM()!.inverse());
    props.onMove?.({ value: props.visual.range.min + (at.x - LINE.pad) / unit() });
  };
  return (
    <div class="relative select-none">
      <svg ref={svg} viewBox={`0 ${-lift()} ${LINE.width} ${height()}`} class="w-full" role="img" aria-label={props.visual.altText}>
        <line x1={LINE.pad - 12} x2={LINE.width - LINE.pad + 12} y1={LINE.y} y2={LINE.y} stroke="var(--color-edge)" stroke-width="2.5" stroke-linecap="round" />
        <g class="tick">
          <For each={ticks()}>
            {tick => (
              <>
                <line x1={x(tick)} x2={x(tick)} y1={LINE.y - 6} y2={LINE.y + 6} stroke="var(--color-edge)" stroke-width="2" />
                <Show when={isNumbered(tick) && !hasFractions()}>
                  <text x={x(tick)} y={LINE.y + 24} text-anchor="middle">
                    {written(tick)}
                  </text>
                </Show>
              </>
            )}
          </For>
        </g>
        {/* The movable ball is the first mark. It is drawn last, so that it stays on top. */}
        <For each={props.visual.marks.map((_, index) => index).reverse()}>
          {index => (
            <g transform={`translate(${x(value(index))} ${LINE.y})`}>
              <Show when={props.onMove && index === 0} fallback={<circle r="7" fill="var(--color-series-1)" />}>
                <Ball />
              </Show>
            </g>
          )}
        </For>
      </svg>
      <For each={props.visual.marks}>
        {(mark, index) => (
          <Show when={mark.label}>
            {label => (
              <span
                aria-hidden="true"
                class="pointer-events-none absolute -translate-1/2 text-base whitespace-nowrap"
                style={{ left: `${(x(value(index())) / LINE.width) * 100}%`, top: `${((15 + (isRaised()[index()] ? 0 : lift())) / height()) * 100}%` }}
              >
                <RichText text={label()} />
              </span>
            )}
          </Show>
        )}
      </For>
      <Show when={hasFractions()}>
        <For each={ticks()}>
          {tick => (
            <span
              aria-hidden="true"
              class="pointer-events-none absolute -translate-1/2 text-base text-muted"
              style={{ left: `${(x(tick) / LINE.width) * 100}%`, top: `${((80 + lift()) / height()) * 100}%` }}
            >
              <RichText text={`$${formatFraction(tick, Math.round(1 / props.visual.tick))}$`} />
            </span>
          )}
        </For>
      </Show>
      <Show when={props.onMove && props.visual.marks.length > 0}>
        <DragHandle left={(x(value(0)) / LINE.width) * 100} top={((LINE.y + lift()) / height()) * 100} onDrag={drag} />
      </Show>
    </div>
  );
}

/** Bars of the same length, cut into equal parts. The filled parts are the fraction. */
export function FractionBars(props: BasicProps<'fraction'>) {
  const hasLabels = () => props.visual.bars.some(({ label }) => label);
  return (
    // One grid for all bars: a long label makes every bar shorter, not only its own.
    <div role="img" aria-label={props.visual.altText} class={['grid items-center gap-3 py-2', { 'grid-cols-[1fr_auto]': hasLabels() }]}>
      <For each={props.visual.bars}>
        {(bar, index) => {
          const filled = () => (index() === 0 ? props.values.numerator : undefined) ?? bar.numerator;
          return (
            <>
              <div class="flex h-14 overflow-hidden rounded-xl border-2 border-edge">
                <Repeat count={bar.denominator}>
                  {part => (
                    <span class={['flex-1 border-edge', { 'border-l-2': part > 0, 'bg-series-1': part < filled() }]} />
                  )}
                </Repeat>
              </div>
              <Show when={hasLabels()}>
                <span class="min-w-8 text-center text-xl">
                  <RichText text={bar.label ?? ''} />
                </span>
              </Show>
            </>
          );
        }}
      </For>
    </div>
  );
}

const SIGN = { count: '', add: '+', subtract: '', multiply: '', divide: '' } as const;
const DOTS = ['bg-series-1', 'bg-series-2', 'bg-series-3'];

/**
 * Dots in rows of five, which the eye can count at a glance. Subtracting crosses out dots of the
 * first group; the other operations show every group side by side.
 */
export function ArithmeticGroups(props: BasicProps<'arithmetic-groups'>) {
  const counts = () => props.visual.groups.map((count, index) => props.values[`group-${index + 1}`] ?? count);
  const isSubtraction = () => props.visual.operation === 'subtract';
  const shown = () => (isSubtraction() ? counts().slice(0, 1) : counts());
  const kept = () => (isSubtraction() ? counts().reduce((left, count) => left - count) : Infinity);
  /** Equal groups of a multiplication or division belong together, so they share one colour. */
  const colour = (index: number) =>
    ['multiply', 'divide'].includes(props.visual.operation) ? DOTS[0] : DOTS[index % DOTS.length];
  return (
    <div role="img" aria-label={props.visual.altText} class="flex flex-wrap items-center justify-center gap-3 py-2">
      <For each={shown()} keyed={false}>
        {(count, index) => (
          <span class="flex items-center gap-3">
            <Show when={index > 0 && SIGN[props.visual.operation]}>
              {sign => <span class="text-3xl text-muted">{sign()}</span>}
            </Show>
            <span
              class="grid min-h-12 min-w-12 content-center justify-center gap-1.5 rounded-xl border border-line p-3"
              style={{ 'grid-template-columns': `repeat(${Math.max(1, Math.min(5, count()))}, auto)` }}
            >
              <Repeat count={count()}>
                {dot => (
                  <span
                    class={[
                      'relative size-5 rounded-full',
                      dot < kept() ? colour(index) : 'border-2 border-edge after:absolute after:-inset-1 after:m-auto after:h-0.5 after:-rotate-45 after:bg-ink',
                    ]}
                  />
                )}
              </Repeat>
            </span>
          </span>
        )}
      </For>
    </div>
  );
}

/** A scale that tips towards the heavier side, and is level when both sides are equal. */
export function EquationBalance(props: BasicProps<'equation-balance'>) {
  const x = () => props.values[props.visual.variable];
  const side = (which: 'left' | 'right') => evaluate(props.visual[which], { [props.visual.variable]: x() ?? NaN });
  /** Without a value for the letter nothing can be weighed, so the scale is drawn level. */
  const tilt = () => Math.max(-12, Math.min(12, (side('right') - side('left')) * 3)) || 0;
  const pan = (direction: 1 | -1) => {
    const angle = (tilt() * Math.PI) / 180;
    return `translate(${150 + direction * 95 * Math.cos(angle)} ${34 + direction * 95 * Math.sin(angle)})`;
  };
  return (
    <div class="mx-auto" style={fitScreen(300, 112)}>
      <svg viewBox="0 0 300 112" class="w-full" role="img" aria-label={props.visual.altText}>
        <path d="M150 34L138 106H162Z" fill="var(--color-line)" />
        <g stroke="var(--color-edge)" stroke-width="5" stroke-linecap="round">
          <line x1="55" x2="245" y1="34" y2="34" class="transition-transform" transform={`rotate(${tilt()} 150 34)`} />
        </g>
        <circle cx="150" cy="34" r="6" fill="var(--color-edge)" />
        <For each={[-1, 1] as const}>
          {direction => (
            <g transform={pan(direction)}>
              <path d="M0 0L-30 40M0 0L30 40" stroke="var(--color-edge)" stroke-width="1.5" />
              <path d="M-38 40H38Q30 56 0 56T-38 40Z" fill={direction < 0 ? 'var(--color-series-1)' : 'var(--color-series-2)'} />
            </g>
          )}
        </For>
      </svg>
      <div class="grid grid-cols-2 text-center text-xl">
        <RichText text={`$${toLatex(props.visual.left)}$`} />
        <RichText text={`$${toLatex(props.visual.right)}$`} />
      </div>
    </div>
  );
}

/** One row for each machine: a number goes in, the rule is in the middle, a number comes out. */
export function FunctionMachines(props: BasicProps<'function-machine'>) {
  const input = () => props.values[props.visual.variable] ?? props.visual.input;
  /** The input, and then what comes out of each machine. */
  const numbers = () => [input(), ...machineOutputs(props.visual, props.values)].map(value => formatNumber(value));
  return (
    <div
      role="img"
      aria-label={props.visual.altText}
      class="grid grid-cols-[minmax(3rem,auto)_auto_1fr_auto_minmax(3rem,auto)] items-center gap-x-1 gap-y-3 py-1 text-center text-xl"
    >
      <For each={props.visual.machines}>
        {(machine, index) => (
          <>
            <span class={['rounded-full border-3 px-1 tabular-nums', index() === 0 ? 'border-ball' : 'border-transparent']}>
              {numbers()[index()]}
            </span>
            <Icon name="right" />
            <span class="grid min-h-12 items-center rounded-xl bg-primary-soft px-2 whitespace-nowrap">
              <RichText text={machine.label} />
            </span>
            <Icon name="right" />
            <span class="tabular-nums">{numbers()[index() + 1]}</span>
          </>
        )}
      </For>
    </div>
  );
}
