import { createSignal, For, Match, Show, Switch } from 'solid-js';
import type { VisualSpec } from '../../contracts/curriculum.ts';
import { decimalsFor, formatNumber, type Values } from '../../services/math.ts';
import { describe, snap, visualParameters, type Parameter, type VisualOf } from '../../services/visuals.ts';
import { speakText } from '../../services/speech.ts';
import { Icon } from '../Icon.tsx';
import { RichText } from '../RichText.tsx';
import { ArithmeticGroups, EquationBalance, FractionBars, FunctionMachines, MatrixGrid, NumberLine, ProbabilityChart } from './basics.tsx';
import { Equation } from './Equation.tsx';
import { grow } from './grow.ts';
import { CoordinatePlane, DerivativeTangent, FunctionGraph, GradientDescent, VectorPlane } from './graphs.tsx';
import { MiniTransformer } from './MiniTransformer.tsx';
import { NeuralNetwork } from './NeuralNetwork.tsx';

interface DrawingProps {
  readonly visual: VisualSpec;
  readonly values: Values;
  readonly onMove?: (values: Values) => void;
}

function Drawing(props: DrawingProps) {
  /** The visual if it is of this kind, so that each drawing receives its own type. */
  const as = <K extends VisualSpec['kind']>(kind: K) =>
    props.visual.kind === kind && (props.visual as VisualOf<K>);
  return (
    <Switch>
      <Match when={as('number-line')}>
        {visual => <NumberLine visual={visual()} values={props.values} onMove={props.onMove} />}
      </Match>
      <Match when={as('arithmetic-groups')}>
        {visual => <ArithmeticGroups visual={visual()} values={props.values} />}
      </Match>
      <Match when={as('fraction')}>{visual => <FractionBars visual={visual()} values={props.values} />}</Match>
      <Match when={as('equation-balance')}>
        {visual => <EquationBalance visual={visual()} values={props.values} />}
      </Match>
      <Match when={as('coordinate-plane')}>
        {visual => <CoordinatePlane visual={visual()} values={props.values} onMove={props.onMove} />}
      </Match>
      <Match when={as('vector-plane')}>
        {visual => <VectorPlane visual={visual()} values={props.values} onMove={props.onMove} />}
      </Match>
      <Match when={as('function-graph')}>
        {visual => <FunctionGraph visual={visual()} values={props.values} onMove={props.onMove} />}
      </Match>
      <Match when={as('derivative-tangent')}>
        {visual => <DerivativeTangent visual={visual()} values={props.values} onMove={props.onMove} />}
      </Match>
      <Match when={as('gradient-descent')}>
        {visual => <GradientDescent visual={visual()} values={props.values} />}
      </Match>
      <Match when={as('function-machine')}>
        {visual => <FunctionMachines visual={visual()} values={props.values} />}
      </Match>
      <Match when={as('matrix-grid')}>{visual => <MatrixGrid visual={visual()} values={props.values} />}</Match>
      <Match when={as('neural-network')}>{visual => <NeuralNetwork visual={visual()} />}</Match>
      <Match when={as('equation')}>{visual => <Equation visual={visual()} />}</Match>
      <Match when={as('mini-transformer')}>{visual => <MiniTransformer visual={visual()} values={props.values} />}</Match>
      <Match when={as('probability-chart')}>{visual => <ProbabilityChart visual={visual()} values={props.values} />}</Match>
    </Switch>
  );
}

/** Written signs and not a drawing. */
const isText = ({ kind }: VisualSpec) => kind === 'matrix-grid' || kind === 'mini-transformer' || kind === 'function-machine' || kind === 'equation';

/** The drawing in its place. An equation makes only its formula larger and not the words below it, so it does this itself. */
function Place(props: DrawingProps) {
  return (
    <div class={['picture-drawing', { 'picture-text': isText(props.visual) }]}>
      <Show when={isText(props.visual) && props.visual.kind !== 'equation'} fallback={<Drawing {...props} />}>
        <div ref={grow}>
          <Drawing {...props} />
        </div>
      </Show>
    </div>
  );
}
/** A number line is wide and low, so its card is as high as the line and not as high as the screen. */
const cardOf = ({ kind }: VisualSpec) => ['card picture p-3', { 'picture-low': kind === 'number-line' }];

/** A picture with its controls: drag the ball, use a slider, or tap the buttons beside it. */
export function MovablePicture(props: {
  readonly visual: VisualSpec;
  readonly parameters: readonly Parameter[];
  readonly values: Values;
  readonly onChange: (values: Values) => void;
}) {
  const move = (moved: Values) => {
    const next = { ...props.values };
    for (const parameter of props.parameters) {
      const value = moved[parameter.id];
      if (value !== undefined) next[parameter.id] = snap(value, parameter);
    }
    props.onChange(next);
  };
  /** Two controls sit side by side without sliders, to leave room for the text on a phone. */
  const isCompact = () => props.parameters.length > 1;
  return (
    <div class={[...cardOf(props.visual), 'picture-movable']}>
      <Place visual={props.visual} values={props.values} onMove={move} />
      <p role="status" class="mt-3 text-center font-semibold">
        <RichText text={describe(props.visual, props.values)} />
      </p>
      <div class={['mt-2 grid gap-x-4 gap-y-1', { 'grid-cols-2': isCompact() }]}>
        <For each={props.parameters}>
          {parameter => (
            <Slider
              parameter={parameter}
              value={props.values[parameter.id] ?? parameter.initial}
              isCompact={isCompact()}
              onInput={value => move({ [parameter.id]: value })}
            />
          )}
        </For>
      </div>
    </div>
  );
}

function Slider(props: {
  readonly parameter: Parameter;
  readonly value: number;
  readonly isCompact: boolean;
  readonly onInput: (value: number) => void;
}) {
  const plainLabel = () => speakText(props.parameter.label);
  return (
    // Without a slider, plus and minus stay close to their own number, also where there is much room.
    <div class={{ 'mx-auto w-full max-w-44': props.isCompact }}>
      <div class={['flex text-base', props.isCompact ? 'justify-center' : 'justify-between']} aria-hidden="true">
        <span>
          <RichText text={props.parameter.label} />
        </span>
        <Show when={!props.isCompact}>
          <span class="tabular-nums">{formatNumber(props.value, decimalsFor(props.parameter.step))}</span>
        </Show>
      </div>
      <div class="flex items-center justify-between gap-2">
        <button
          type="button"
          class="icon-button bg-primary-soft"
          aria-label={`${plainLabel()}: less`}
          onClick={() => props.onInput(props.value - props.parameter.step)}
        >
          <Icon name="minus" />
        </button>
        <Show when={!props.isCompact} fallback={<span class="text-xl tabular-nums">{formatNumber(props.value)}</span>}>
          <input
            type="range"
            class="slider"
            aria-label={plainLabel()}
            min={props.parameter.min}
            max={props.parameter.max}
            step={props.parameter.step}
            value={props.value}
            onInput={event => props.onInput(event.currentTarget.valueAsNumber)}
          />
        </Show>
        <button
          type="button"
          class="icon-button bg-primary-soft"
          aria-label={`${plainLabel()}: more`}
          onClick={() => props.onInput(props.value + props.parameter.step)}
        >
          <Icon name="plus" />
        </button>
      </div>
    </div>
  );
}

/** The picture of a step. It can be explored when the content says so. */
export function Picture(props: { readonly visual: VisualSpec }) {
  const [values, setValues] = createSignal<Values>({});
  const parameters = () => visualParameters(props.visual);
  const current = () => ({
    ...Object.fromEntries(parameters().map(({ id, initial }) => [id, initial])),
    ...values(),
  });
  return (
    <Show
      when={props.visual.interactive && parameters().length > 0}
      fallback={
        <div class={cardOf(props.visual)}>
          <Place visual={props.visual} values={{}} />
        </div>
      }
    >
      <MovablePicture visual={props.visual} parameters={parameters()} values={current()} onChange={setValues} />
    </Show>
  );
}
