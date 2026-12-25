import { createMemo, For, Show } from 'solid-js';
import type { MiniToken } from '../../contracts/curriculum.ts';
import {
  ANIMALS,
  animalShares,
  chancesOf,
  INSTRUMENTS,
  isFinished,
  sentence,
  sentenceOf,
  textOf,
  traceOf,
  twoPlaces,
  withText,
  wordShares,
} from '../../services/lab.ts';
import { TOKENS } from '../../services/mini-transformer.ts';
import { Look } from './Look.tsx';
import { Canvas, Grab, Knob, Tag, type SceneProps } from './kit.tsx';

const OTHER: Record<MiniToken, MiniToken> = { Mia: 'Tom', Tom: 'Mia', calls: 'helps', helps: 'calls', '.': '.' };
const SCORE_IDS = ['s1', 's2', 's3', 's4'] as const;
const MOST_SCORE = 5;
/** A band that begins `from` wide at the bottom and ends `to` wide at the top. */
const ribbon = (left: number, right: number, low: number, toLeft: number, toRight: number, high: number) => {
  const middle = (low + high) / 2;
  return `M${left} ${low}C${left} ${middle} ${toLeft} ${middle} ${toLeft} ${high}H${toRight}C${toRight} ${middle} ${right} ${middle} ${right} ${low}z`;
};

/** Below, a bar for each score. Above, the whole, divided into the shares. */
export function Softmax(props: SceneProps) {
  const column = () => Math.min(170, props.width / 4);
  const left = () => (props.width - 4 * column()) / 2;
  const middle = (index: number) => left() + (index + 0.5) * column();
  const wide = () => Math.min(56, column() * 0.6);
  const floor = () => props.height - (props.isTile ? 14 : 54);
  /** On a wide screen the title stands beside it. */
  const stripTop = () => (props.isTile ? 22 : 30);
  const stripLow = () => stripTop() + (props.isTile ? 26 : 34);
  const tall = () => (floor() - stripLow()) * 0.62;
  const Y = (score: number) => floor() - (score / MOST_SCORE) * tall();
  /** From the numbers that the words use too, so that both always agree. */
  const all = () =>
    animalShares({
      ...Object.fromEntries(Object.entries(props.shown).map(([id, value]) => [id, Math.round(value * 100) / 100])),
      temperature: props.values.temperature!,
    });
  const strip = () => {
    const [from, whole] = [left() + 14, 4 * column() - 28];
    let before = 0;
    return all().map(share => {
      const start = from + before * whole;
      before += share;
      return [start, from + before * whole] as const;
    });
  };
  return (
    <Canvas
      scene={props}
      label={INSTRUMENTS[5]!.altText(props.values)}
      overlay={
        <>
          <Tag scene={props} part="share" x={left() + 40} y={16}>
            shares
          </Tag>
          <Show when={floor() - Y(props.shown.s1!) > 64}>
            <Tag scene={props} part="score" x={middle(0)} y={(Y(props.shown.s1!) + 12 + floor()) / 2}>
              score
            </Tag>
          </Show>
          <For each={SCORE_IDS}>
          {(id, index) => (
            <Grab
              part="score"
              scene={props}
              x={middle(index())}
              y={Y(props.values[id]!)}
              onDrag={(_, py) => props.onDrag?.({ [id]: ((floor() - py) / tall()) * MOST_SCORE })}
            />
          )}
          </For>
        </>
      }
    >
      <For each={SCORE_IDS}>
        {(id, index) => {
          const y = () => Y(props.shown[id]!);
          const piece = () => strip()[index()]!;
          const colour = () => `var(--color-series-${index() + 1})`;
          return (
            <>
              <path
                d={ribbon(middle(index()) - wide() / 2, middle(index()) + wide() / 2, y(), piece()[0], piece()[1], stripLow())}
                fill={colour()}
                opacity="0.28"
                data-part="band"
              />
              <rect
                x={piece()[0]}
                y={stripTop()}
                width={Math.max(0, piece()[1] - piece()[0] - 2)}
                height={stripLow() - stripTop()}
                fill={colour()}
                data-testid="share"
                data-part="share"
              />
              <rect x={middle(index()) - wide() / 2} y={y()} width={wide()} height={Math.max(0, floor() - y())} fill={colour()} opacity="0.85" data-part="score" />
              <Knob x={middle(index())} y={y()} isFresh={props.isFresh} />
              <Show when={!props.isTile}>
                <text x={middle(index())} y={floor() + 21} class="lab-word">
                  {ANIMALS[index()]}
                </text>
                <text x={middle(index())} y={floor() + 43} class="lab-number" data-part="share">
                  <Show when={column() >= 88}>
                    <tspan class="lab-part">share </tspan>
                  </Show>
                  {twoPlaces(all()[index()]!)}
                </text>
              </Show>
            </>
          );
        }}
      </For>
      <path d={`M${left()} ${floor()}H${left() + 4 * column()}`} stroke="var(--color-edge)" stroke-width="1.5" />
    </Canvas>
  );
}

/** The sentence twice: on the left the word that looks, on the right the words that it looks at. */
export function Attention(props: SceneProps) {
  const words = () => sentenceOf(props.values);
  /** Above the words stand the names of the columns, if every word still has room for a finger. */
  const head = () => (!props.isTile && props.height >= 7 * 44 + 26 ? 26 : 0);
  const row = () => (props.height - head()) / words().length;
  const wide = () => Math.min(620, props.width);
  const from = () => (props.width - wide()) / 2 + (props.isTile ? 40 : 112);
  const to = () => (props.width + wide()) / 2 - (props.isTile ? 40 : 142);
  const y = (index: number) => head() + (index + 0.5) * row();
  const all = () => wordShares(props.values);
  const chosen = () => props.values.word!;
  return (
    <Canvas
      scene={props}
      label={INSTRUMENTS[6]!.altText(props.values)}
      overlay={
        <>
        <Show when={head() > 0}>
          <Tag scene={props} part="from" x={from() - 52} y={14}>
            this word
          </Tag>
          <Tag scene={props} part="to" x={to() + 38} y={14}>
            looks at
          </Tag>
          <Tag scene={props} part="share" x={to() + 110} y={14}>
            share
          </Tag>
        </Show>
        <div class="pointer-events-none absolute bottom-0 left-1/2 flex w-full max-w-155 -translate-x-1/2 justify-between px-3" style={{ top: `${head()}px` }}>
          <div class="grid" role="group" aria-label="Words of the sentence">
            <For each={words()} keyed={false}>
              {(word, index) => (
                <button
                  type="button"
                  class="lab-token pointer-events-auto my-auto w-24"
                  aria-pressed={chosen() === index ? 'true' : 'false'}
                  onClick={() => props.onMove?.({ word: index })}
                >
                  {word()}
                </button>
              )}
            </For>
          </div>
          <div class="grid w-30" aria-hidden="true">
            <For each={words()} keyed={false}>
              {(word, index) => (
                <span class={['my-auto flex items-center justify-between', { 'font-bold': all()[index] === Math.max(...all()) }]}>
                  {word()}
                  <span class="text-base tabular-nums">{twoPlaces(all()[index]!)}</span>
                </span>
              )}
            </For>
          </div>
        </div>
        </>
      }
    >
      <For each={words()} keyed={false}>
        {(_, index) => (
          <path
            data-part="line"
            class="lab-line"
            data-testid="share-line"
            d={`M${from()} ${y(chosen())}C${(from() + to()) / 2} ${y(chosen())} ${(from() + to()) / 2} ${y(index)} ${to()} ${y(index)}`}
            style={{ 'stroke-width': `${1.5 + 0.55 * row() * all()[index]!}px`, opacity: `${0.6 + 0.4 * all()[index]!}` }}
          />
        )}
      </For>
      <Show when={props.isTile}>
        <For each={words()} keyed={false}>
          {(_, index) => (
            <>
              <circle cx={from()} cy={y(index)} r={index === chosen() ? 9 : 5} fill={index === chosen() ? 'var(--color-ball)' : 'var(--color-edge)'} />
              <circle cx={to()} cy={y(index)} r={4 + 9 * all()[index]!} fill="var(--tint)" />
            </>
          )}
        </For>
      </Show>
    </Canvas>
  );
}

/** A filled square is a positive number, an empty one a negative number. The size is the size of the number. */
function Cells(props: { readonly x: number; readonly y: number; readonly numbers: readonly number[]; readonly size: number }) {
  const side = (value: number) => Math.min(1, 0.25 + Math.abs(value) / 2.6) * (props.size - 3);
  return (
    <g transform={`translate(${props.x - (props.numbers.length * props.size) / 2} ${props.y})`}>
      <For each={props.numbers} keyed={false}>
        {(value, index) => (
          <>
            <rect x={index * props.size + 1} y={1 - props.size / 2} width={props.size - 2} height={props.size - 2} fill="var(--color-surface)" />
            <Show when={Math.abs(value()) > 0.005}>
              <rect
                data-part={value() > 0 ? 'plus' : 'minus'}
                x={(index + 0.5) * props.size - side(value()) / 2}
                y={-side(value()) / 2}
                width={side(value())}
                height={side(value())}
                fill={value() > 0 ? 'var(--color-series-2)' : 'none'}
                stroke={value() > 0 ? 'var(--color-series-2)' : 'var(--color-series-1)'}
                stroke-width="2"
              />
            </Show>
          </>
        )}
      </For>
    </g>
  );
}

/** The parts of the model, and how far down each one is. */
const PARTS = [
  ['Numbers', 0.08, 'numbers'],
  ['Attention', 0.24, 'head1'],
  ['Network', 0.5, 'network'],
  ['Chances', 0.69, 'chance'],
] as const;

/** The text runs down through the model to the chances of the next word. */
export function Transformer(props: SceneProps) {
  const text = createMemo(() => textOf(props.values));
  /** Everything about one text together, so that the drawing never mixes two of them. */
  const run = createMemo(() => {
    // A finished text keeps the last picture, faintly.
    const words = isFinished(text()) ? text().slice(0, -1) : text();
    const trace = traceOf(words);
    return trace && { ...trace, words };
  });
  const chances = createMemo(() => chancesOf(text()));
  const stage = () => props.shown.stage!;
  /** How far a stage has come, from 0 to 1. */
  const come = (number: number) => (isFinished(text()) ? 1 : Math.min(1, Math.max(0, (stage() - number) * 1.6)));
  const top = () => (props.isTile ? 12 : 56);
  /** On the left there is room for the names of the parts. */
  const names = () => (props.isTile ? 0 : 84);
  const low = () => props.height - (props.isTile ? 8 : 58);
  const wide = () => Math.min(560, props.width);
  const left = () => (props.width - wide()) / 2;
  const x = (place: number) =>
    props.width / 2 + names() / 2 - (props.isTile ? 0 : 5) + ((place - ((run()?.words.length ?? 1) - 1) / 2) * (wide() - names() - 8)) / 3;
  const y = (share: number) => top() + (low() - top()) * share;
  const size = () => Math.min(28, (wide() - names()) / 3 / 4.9, (low() - top()) * 0.085);
  const bar = (index: number) => left() + ((index + 0.5) * wide()) / TOKENS.length;
  const best = () => (chances() ? chances()!.indexOf(Math.max(...chances()!)) : -1);
  const add = (index: number) => props.onMove?.(withText([...(isFinished(text()) ? [] : text()), TOKENS[index]!]));
  /** A name changes to the other name, and a verb to the other verb. Everything below follows at once. */
  const swap = (place: number) => props.onMove?.({ ...withText(text().map((word, index) => (index === place ? OTHER[word] : word))), stage: 4 });
  return (
    <Canvas
      scene={props}
      label={INSTRUMENTS[7]!.altText(props.values)}
      overlay={
        <>
          <p class="sr-only" data-testid="lab-text">
            {text().length > 0 ? `“${sentence(text())}”` : '…'}
          </p>
          <For each={PARTS}>
            {([name, share, part], index) => (
              <Show when={come(index()) > 0.5}>
                <Tag scene={props} part={part} x={left() + 42} y={y(share)}>
                  {name}
                </Tag>
              </Show>
            )}
          </For>
          {/* The key to the squares stands beside the words, where every phone has room. */}
          <div class="lab-key" style={{ left: `${left() + 8}px` }}>
            <button type="button" data-part="plus" onClick={() => props.onExplain?.('plus')}>
              <Look look={['area', 'series-2']} /> above 0
            </button>
            <button type="button" data-part="minus" onClick={() => props.onExplain?.('minus')}>
              <Look look={['frame', 'series-1']} /> below 0
            </button>
          </div>
          {/* Each word stands above its numbers. A tap changes it. */}
          <For each={run()?.words ?? []} keyed={false}>
            {(word, place) => (
              <button
                type="button"
                class="lab-token absolute top-2 -translate-x-1/2 px-0"
                style={{ left: `${x(place)}px`, width: `${Math.min(80, (wide() - names() - 8) / 3 - 4)}px` }}
                aria-label={`Change “${word()}” to “${OTHER[word()]}”, word ${place + 1}`}
                onClick={() => swap(place)}
              >
                {word()}
                {text().at(-1) === '.' && place === text().length - 2 ? '.' : ''}
              </button>
            )}
          </For>
          <div class="absolute bottom-1 left-1/2 grid w-full max-w-140 -translate-x-1/2 grid-cols-5 gap-1.5 px-1.5" role="group" aria-label="Add a word">
            <For each={TOKENS}>
              {(token, index) => (
                <button
                  type="button"
                  class={['lab-token px-0', { 'lab-token-best': stage() >= 4 && index() === best() }]}
                  aria-label={token === '.' ? 'full stop' : token}
                  onClick={() => add(index())}
                >
                  {token}
                </button>
              )}
            </For>
          </div>
        </>
      }
    >
      <Show when={run()} keyed>
        {model => (
          <g opacity={isFinished(text()) ? 0.35 : 1}>
            <For each={model.words} keyed={false}>
              {(_, place) => (
                <>
                  <g opacity={come(0)}>
                    <Cells x={x(place)} y={y(0.08)} numbers={model.x.rows[place]!} size={size()} />
                  </g>
                  <g opacity={come(1) > 0 ? 1 : 0}>
                    <For each={model.words.slice(0, place + 1)} keyed={false}>
                      {(_, source) => (
                        <For each={[model.a1, model.a2]} keyed={false}>
                          {(head, number) => (
                            <path
                              d={`M${x(source) + (number ? 5 : -5)} ${y(0.15)}C${x(source) + (number ? 5 : -5)} ${y(0.24)} ${x(place) + (number ? 5 : -5)} ${y(0.22)} ${x(place) + (number ? 5 : -5)} ${y(0.33)}`}
                              fill="none"
                              data-part={number ? 'head2' : 'head1'}
                              stroke={number ? 'var(--color-series-4)' : 'var(--tint)'}
                              stroke-width={0.8 + 11 * head().rows[place]![source]!}
                              stroke-dasharray={`${come(1) * 600} 600`}
                              opacity="0.9"
                            />
                          )}
                        </For>
                      )}
                    </For>
                  </g>
                  <g opacity={Math.max(0, come(1) * 2 - 1)}>
                    <Cells x={x(place)} y={y(0.4)} numbers={model.normed.rows[place]!} size={size()} />
                  </g>
                  <g opacity={come(2)}>
                    <path d={`M${x(place)} ${y(0.46)}V${y(0.53)}m-5 -5l5 5l5 -5`} fill="none" stroke="var(--color-edge)" stroke-width="2" data-part="network" />
                    <Cells x={x(place)} y={y(0.6)} numbers={model.y.rows[place]!} size={size()} />
                  </g>
                </>
              )}
            </For>
            <For each={model.next.rows.map(([chance]) => chance!)} keyed={false}>
              {(chance, index) => (
                <g opacity={come(3)} data-part="chance">
                  <path
                    d={`M${x(model.words.length - 1)} ${y(0.67)}C${x(model.words.length - 1)} ${y(0.74)} ${bar(index)} ${y(0.67)} ${bar(index)} ${y(0.76)}`}
                    fill="none"
                    stroke="var(--color-way)"
                    stroke-width={0.8 + 8 * chance()}
                    opacity="0.9"
                  />
                  <rect
                    x={bar(index) - 16}
                    y={y(1) - chance() * come(3) * (y(1) - y(0.84))}
                    width="32"
                    height={chance() * come(3) * (y(1) - y(0.84)) + 1}
                    fill={index === best() ? 'var(--color-ball)' : 'var(--color-edge)'}
                    stroke={index === best() ? 'var(--color-ball-edge)' : 'none'}
                  />
                  <Show when={!props.isTile}>
                    <text x={bar(index)} y={y(1) - chance() * come(3) * (y(1) - y(0.84)) - 5} class="lab-chance">
                      {twoPlaces(chance())}
                    </text>
                  </Show>
                </g>
              )}
            </For>
          </g>
        )}
      </Show>
    </Canvas>
  );
}
