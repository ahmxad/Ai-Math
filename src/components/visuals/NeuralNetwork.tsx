import { For } from 'solid-js';
import { formatNumber } from '../../services/math.ts';
import type { VisualOf } from '../../services/visuals.ts';
import { RichText } from '../RichText.tsx';
import { fitScreen } from './Plane.tsx';

const WIDTH = 300;
const RADIUS = 27;
/** From the middle of one neuron to the next one below it. */
const GAP = 92;
/** Where a weight sits on its line. In the middle, crossing lines would put two weights in one place. */
const WEIGHT_AT = 0.32;
/** A long weight such as 1.88 needs more room next to its neuron. */
const LONG_WEIGHT_AT = 0.4;

/** Layers from left to right, with a line for each weight. A weight below zero has a dashed line. */
export function NeuralNetwork(props: { readonly visual: VisualOf<'neural-network'> }) {
  const height = () => Math.max(...props.visual.layers.map(layer => layer.length)) * GAP;
  const place = (layer: number, neuron: number) => ({
    x: RADIUS + 4 + ((WIDTH - 2 * RADIUS - 8) * layer) / Math.max(1, props.visual.layers.length - 1),
    y: height() / 2 + (neuron - (props.visual.layers[layer]!.length - 1) / 2) * GAP,
  });
  const lines = () =>
    props.visual.layers.slice(1).flatMap((neurons, layer) =>
      neurons.flatMap((_, to) =>
        props.visual.layers[layer]!.map((_, from) => {
          const [start, end] = [place(layer, from), place(layer + 1, to)];
          return { start, end, weight: props.visual.weights?.[layer]?.[to]?.[from] };
        }),
      ),
    );
  const neurons = () => props.visual.layers.flatMap((layer, index) => layer.map((label, neuron) => ({ ...place(index, neuron), label })));
  const at = (weight: number) => (formatNumber(weight).length > 3 ? LONG_WEIGHT_AT : WEIGHT_AT);
  const position = (x: number, y: number) => ({ left: `${(x / WIDTH) * 100}%`, top: `${(y / height()) * 100}%` });
  return (
    <div class="relative mx-auto select-none" style={fitScreen(WIDTH, height())}>
      <svg viewBox={`0 0 ${WIDTH} ${height()}`} class="w-full" role="img" aria-label={props.visual.altText}>
        <For each={lines()}>
          {({ start, end, weight }) => (
            <line
              x1={start.x}
              y1={start.y}
              x2={end.x}
              y2={end.y}
              stroke={(weight ?? 0) < 0 ? 'var(--color-series-2)' : 'var(--color-series-1)'}
              stroke-width="var(--stroke-help)"
              stroke-dasharray={(weight ?? 0) < 0 ? '6 4' : 'none'}
            />
          )}
        </For>
        <For each={neurons()}>
          {({ x, y }) => (
            <circle cx={x} cy={y} r={RADIUS} fill="var(--color-surface)" stroke="var(--color-edge)" stroke-width="var(--stroke-help)" />
          )}
        </For>
      </svg>
      <For each={neurons()}>
        {({ x, y, label }) => (
          <span aria-hidden="true" class="absolute -translate-1/2 text-base leading-tight" style={position(x, y)}>
            <RichText text={label} />
          </span>
        )}
      </For>
      <For each={lines().filter(({ weight }) => weight !== undefined)}>
        {({ start, end, weight }) => (
          <span
            aria-hidden="true"
            data-testid="weight"
            class="absolute -translate-1/2 rounded bg-surface/85 px-1 text-base leading-tight tabular-nums"
            style={position(start.x + (end.x - start.x) * at(weight!), start.y + (end.y - start.y) * at(weight!))}
          >
            {formatNumber(weight!)}
          </span>
        )}
      </For>
    </div>
  );
}
