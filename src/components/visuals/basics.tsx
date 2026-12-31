/** The first pictures a beginner meets: groups of things, the number line and the balance. */
import { For, Match, Repeat, Show, Switch } from 'solid-js';
import { decimalsFor, evaluate, formatFraction, formatNumber, toLatex, type Values } from '../../services/math.ts';
import { chance, machineOutputs, matrixProduct, type VisualOf } from '../../services/visuals.ts';
import { Icon } from '../Icon.tsx';
import { RichText } from '../RichText.tsx';
import { Ball, DragHandle, fitScreen, tickStep } from './Plane.tsx';

interface BasicProps<K extends 'number-line' | 'arithmetic-groups' | 'fraction' | 'equation-balance' | 'function-machine' | 'matrix-grid' | 'probability-chart'> {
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
  /** Where the picture begins: higher for a second row of labels, lower without any label. */
  const top = () => (isRaised().includes(true) ? -22 : props.visual.marks.some(({ label }) => label) ? 0 : 20);
  const height = () => (hasFractions() ? 100 : 84) - top();
  const share = (index: number) => (x(value(index)) / LINE.width) * 100;
  const drag = (event: PointerEvent) => {
    const at = new DOMPoint(event.clientX, event.clientY).matrixTransform(svg.getScreenCTM()!.inverse());
    props.onMove?.({ value: props.visual.range.min + (at.x - LINE.pad) / unit() });
  };
  return (
    <div class="@container relative select-none">
      <svg ref={svg} viewBox={`0 ${top()} ${LINE.width} ${height()}`} class="w-full" role="img" aria-label={props.visual.altText}>
        <line x1={LINE.pad - 12} x2={LINE.width - LINE.pad + 12} y1={LINE.y} y2={LINE.y} stroke="var(--color-edge)" stroke-width="var(--stroke-main)" stroke-linecap="round" />
        <g class="tick">
          <For each={ticks()}>
            {tick => (
              <>
                <line x1={x(tick)} x2={x(tick)} y1={LINE.y - 6} y2={LINE.y + 6} stroke="var(--color-edge)" stroke-width="var(--stroke-help)" />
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
              <Switch fallback={<circle r="7" fill="var(--color-series-1)" />}>
                <Match when={props.onMove && index === 0}>
                  <Ball />
                </Match>
                <Match when={props.visual.marks[index]!.isMean}>
                  <path data-testid="mean" d="M0 1L-8 13H8Z" fill="var(--color-series-2)" />
                </Match>
              </Switch>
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
                data-testid="mark-label"
                class="pointer-events-none absolute text-base whitespace-nowrap"
                style={{
                  left: `${share(index())}%`,
                  top: `${((15 - (isRaised()[index()] ? 22 : 0) - top()) / height()) * 100}%`,
                  // In the middle above its mark, but never over the edge of the picture.
                  translate: `clamp(6px - ${share(index())}cqw, -50%, ${100 - share(index())}cqw - 100% - 6px) -50%`,
                }}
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
              style={{ left: `${(x(tick) / LINE.width) * 100}%`, top: `${((80 - top()) / height()) * 100}%` }}
            >
              <RichText text={`$${formatFraction(tick, Math.round(1 / props.visual.tick))}$`} />
            </span>
          )}
        </For>
      </Show>
      <Show when={props.onMove && props.visual.marks.length > 0}>
        <DragHandle left={(x(value(0)) / LINE.width) * 100} top={((LINE.y - top()) / height()) * 100} onDrag={drag} />
      </Show>
    </div>
  );
}

/** One bar for each outcome. The frame of a bar is a chance of 1, so all filled parts together fill one frame. */
export function ProbabilityChart(props: BasicProps<'probability-chart'>) {
  return (
    <div role="img" aria-label={props.visual.altText} class="grid grid-cols-[auto_1fr_auto] items-center gap-x-3 gap-y-2 py-2">
      <For each={props.visual.outcomes}>
        {(outcome, index) => {
          const isChosen = () => props.values.outcome === index() + 1;
          return (
            <>
              <span class={['max-w-32 text-right', { 'font-bold': isChosen() }]}>
                <RichText text={outcome.label} />
              </span>
              <span class={['h-8 overflow-hidden rounded-lg border-2', isChosen() ? 'border-ink' : 'border-edge']}>
                <span data-testid="bar-fill" class="block h-full bg-series-1" style={{ width: `${(outcome.probability ?? 0) * 100}%` }} />
              </span>
              <span class={['min-w-10', { 'font-bold': isChosen() }]}>
                <RichText text={chance(outcome.probability)} />
              </span>
            </>
          );
        }}
      </For>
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
 * Dots in rows of five, which the eye can count at a glance, or of `perRow`. Subtracting crosses out dots of the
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
              style={{ 'grid-template-columns': `repeat(${Math.max(1, Math.min(props.visual.perRow ?? 5, count()))}, auto)` }}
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
        <g stroke="var(--color-edge)" stroke-width="var(--stroke-beam)" stroke-linecap="round">
          <line x1="55" x2="245" y1="34" y2="34" class="transition-transform" transform={`rotate(${tilt()} 150 34)`} />
        </g>
        <circle cx="150" cy="34" r="6" fill="var(--color-edge)" />
        <For each={[-1, 1] as const}>
          {direction => (
            <g transform={pan(direction)}>
              <path d="M0 0L-30 40M0 0L30 40" stroke="var(--color-edge)" stroke-width="var(--stroke-axis)" />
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
      class="grid grid-cols-[minmax(3rem,auto)_auto_1fr_auto_minmax(3rem,auto)] items-center gap-x-1 gap-y-3 py-1 text-center text-lg"
    >
      <For each={props.visual.machines}>
        {(machine, index) => (
          <>
            <span class={['rounded-full border-3 px-1 tabular-nums', index() === 0 ? 'border-ball' : 'border-transparent']}>
              {numbers()[index()]}
            </span>
            <Icon name="right" />
            <span class="grid min-h-12 items-center rounded-xl bg-primary-soft px-2 whitespace-nowrap">
              {/* One box around the words and the letters: in a grid, each of them would get its own line. */}
              <span>
                <RichText text={machine.label} />
              </span>
            </span>
            <Icon name="right" />
            <span class="tabular-nums">{numbers()[index() + 1]}</span>
          </>
        )}
      </For>
    </div>
  );
}

export function MatrixGrid(props: BasicProps<'matrix-grid'>) {
  const row = () => props.values.row ?? props.visual.selected?.row;
  /** A row meets the only column of a vector without a choice. */
  const column = () => props.values.column ?? props.visual.selected?.column ?? (props.visual.product && row() ? 1 : undefined);
  const second = () => (props.visual.product ? props.visual.matrices[1] : undefined);
  /** Lists stand below each other, so that entries at the same place meet. */
  const isStack = () => props.visual.matrices.length > 1 && props.visual.matrices.every(({ rows }) => rows.length === 1);
  /** Four numbers such as 12.25 beside a name are wider than a small phone in the normal size. */
  const isDense = () => isStack() && !second() && props.visual.matrices.some(({ rows }) => rows.some(row => row.map(entry => formatNumber(entry)).join('').length > 12));
  return (
    <div
      role="img"
      aria-label={props.visual.altText}
      class={['gap-y-3 py-1', isStack() && !second() ? `grid grid-cols-[auto_auto] items-center justify-center ${isDense() ? 'gap-x-2' : 'gap-x-3'}` : 'flex flex-wrap items-center justify-center', second() ? 'gap-x-2' : 'gap-x-6']}
    >
      <For each={props.visual.matrices}>
        {(matrix, index) => (
          <MatrixTable
            label={matrix.label}
            rows={matrix.rows}
            rowNames={matrix.rowNames}
            columnNames={isStack() ? props.visual.matrices[0].columnNames : matrix.columnNames}
            isBelow={isStack() && index() > 0}
            row={index() === 0 ? row() : undefined}
            column={index() === (second() ? 1 : 0) ? column() : undefined}
            isBeside={isStack() && !second()}
            isDense={isDense()}
          />
        )}
      </For>
      <Show when={second()}>
        {right => (
          <>
            <span class="pt-7 text-xl">=</span>
            <MatrixTable label="" rows={matrixProduct(props.visual.matrices[0].rows, right().rows)} row={row()} column={column()} isResult />
          </>
        )}
      </Show>
    </div>
  );
}

/** One table between square brackets, below its name. A chosen row or column is tinted, a chosen entry has a ring. */
function MatrixTable(props: {
  readonly label: string;
  readonly rows: readonly (readonly number[])[];
  readonly rowNames?: readonly string[];
  readonly columnNames?: readonly string[];
  readonly row?: number;
  readonly column?: number;
  /** The name stands to the left of the table instead of above it. */
  readonly isBeside?: boolean;
  /** The names of the columns are already above the first list. */
  readonly isBelow?: boolean;
  /** Only the entry where row and column meet is marked. */
  readonly isResult?: boolean;
  /** Long rows get smaller, closer signs, so that they fit a phone. */
  readonly isDense?: boolean;
}) {
  const isEntry = (row: number, column: number) => row + 1 === props.row && column + 1 === props.column;
  const isTinted = (row: number, column: number) => !props.isResult && (row + 1 === props.row || column + 1 === props.column);
  /** All columns are as wide as the longest name above them. Many columns are narrower, so that they fit a phone. */
  const width = () => props.columnNames && `${Math.max(props.columnNames.length > 6 ? 1.6 : props.isBeside ? 2.25 : 2, ...props.columnNames.map(name => name.replace(/\\[a-z]+/gi, 'm').replace(/[$_^]/g, '').length * 0.5 + 0.6))}em`;
  const numbers = () => (
    <div class={['matrix-brackets grid gap-y-1 py-1', props.isDense ? 'px-0.5' : 'px-1.5']}>
      <For each={props.rows}>
        {(entries, row) => (
          <div class="flex">
            <For each={entries}>
              {(entry, column) => (
                <span
                  class={[
                    'grid h-8 place-items-center font-(family-name:--font-tick) tabular-nums',
                    props.isDense ? 'min-w-10 border-2' : 'border-3',
                    props.isDense ? '' : props.columnNames ? 'px-0.5' : props.isBeside ? 'min-w-10 px-0.5' : 'min-w-8 px-0.5',
                    isEntry(row(), column()) ? 'rounded-full border-ball font-semibold' : 'border-transparent',
                    { 'bg-primary-soft': isTinted(row(), column()) },
                  ]}
                  style={{ width: width() }}
                >
                  {formatNumber(entry)}
                </span>
              )}
            </For>
          </div>
        )}
      </For>
    </div>
  );
  const header = () => (
    <Show when={!props.isBelow && props.columnNames}>
      <div class="col-start-2 flex justify-center">
        <For each={props.columnNames}>
          {name => (
            <span class="text-center whitespace-nowrap text-muted" style={{ width: width() }}>
              <RichText text={name} />
            </span>
          )}
        </For>
      </div>
    </Show>
  );
  return (
    <div class={[props.isDense ? 'text-base' : 'text-lg max-[359px]:text-base', props.isBeside ? 'contents' : 'grid justify-items-center gap-1']}>
      <Show when={props.isBeside}>{header()}</Show>
      <Show when={props.label || !(props.rowNames ?? props.columnNames)}>
        <span class="min-h-6 text-end leading-6">
          <RichText text={props.label} />
        </span>
      </Show>
      <Show when={!props.isBeside && (props.rowNames ?? props.columnNames)} fallback={numbers()}>
        <div class="grid grid-cols-[auto_auto] items-center gap-x-2">
          {header()}
          <div class="col-start-1 grid gap-y-1 text-end text-muted">
            <For each={props.rowNames}>
              {name => (
                <span class="grid h-8 items-center [&_.katex]:whitespace-nowrap">
                  <RichText text={name} />
                </span>
              )}
            </For>
          </div>
          {numbers()}
        </div>
      </Show>
    </div>
  );
}
