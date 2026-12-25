import { useNavigate, useParams } from '@solidjs/router';
import { createEffect, createMemo, createSignal, For, onSettled, Show, useContext } from 'solid-js';
import type { Component } from 'solid-js';
import { Icon } from '../components/Icon.tsx';
import { Distributions, GradientDescent, Slopes } from '../components/lab/curves.tsx';
import type { SceneProps } from '../components/lab/kit.tsx';
import { Matrices, Vectors } from '../components/lab/planes.tsx';
import { Attention, Softmax, Transformer } from '../components/lab/words.tsx';
import { RichText } from '../components/RichText.tsx';
import { Sheet } from '../components/Sheet.tsx';
import { Title } from '../components/Title.tsx';
import { savedGraphics } from '../services/graphics.ts';
import { firstValues, INSTRUMENTS, sentenceOf, textOf, withText, type Instrument, type InstrumentId, type Part } from '../services/lab.ts';
import { links } from '../services/links.ts';
import { formatNumber, type Values } from '../services/math.ts';
import { speakText } from '../services/speech.ts';
import { snap } from '../services/visuals.ts';
import { CurriculumContext } from '../state/curriculum.ts';
import { NotFound } from './NotFound.tsx';

const SCENES: Readonly<Record<InstrumentId, Component<SceneProps>>> = {
  vectors: Vectors,
  matrices: Matrices,
  slopes: Slopes,
  'gradient-descent': GradientDescent,
  distributions: Distributions,
  softmax: Softmax,
  attention: Attention,
  transformer: Transformer,
};
const tint = (instrument: Instrument) => ({ '--tint': `var(--color-${instrument.tint})` });

/** All instruments at once, each with a picture of itself. */
export function Lab() {
  return (
    <div class="first-screen -mb-8">
      <Title page="Lab" />
      <div class="mb-2 flex items-baseline gap-4 min-[23rem]:mb-3">
        <h1 class="text-2xl min-[23rem]:text-title">Lab</h1>
        <p class="text-base text-muted">Move each picture by hand.</p>
      </div>
      <ul class="grid flex-1 auto-rows-fr grid-cols-2 gap-2 min-[23rem]:gap-2.5 md:gap-4 lg:grid-cols-4">
        <For each={INSTRUMENTS}>
          {instrument => {
            const Scene = SCENES[instrument.id];
            const values = firstValues(instrument);
            return (
              <li class="flex">
                <a href={links.instrument(instrument.id)} class="lab-tile" style={tint(instrument)}>
                  <span class="relative min-h-14 flex-1 overflow-hidden">
                    <Scene width={300} height={210} shown={values} values={values} isTile />
                  </span>
                  <span class="px-1.5 py-1 text-sm leading-tight font-semibold tracking-tight min-[23rem]:px-2.5 min-[23rem]:py-1.5 min-[23rem]:text-base">
                    {instrument.name}
                  </span>
                </a>
              </li>
            );
          }}
        </For>
      </ul>
    </div>
  );
}

/** One instrument, as large as the screen. */
export function InstrumentPage() {
  const params = useParams();
  return (
    <Show when={INSTRUMENTS.find(({ id }) => id === params.instrument)} keyed fallback={<NotFound />}>
      {found => <OneInstrument instrument={found} />}
    </Show>
  );
}

/** Nothing moves by itself when the learner or the device asks for that. */
const isCalm = () => savedGraphics() === 'still' || (window.matchMedia?.('(prefers-reduced-motion: reduce)').matches ?? false);
/** Milliseconds in which the picture comes two thirds of the way to a new place. A finger never waits for this: the picture is always below it. */
const GLIDE = 35;
const DEMO_GLIDE = 190;
const DEMO_STEP = 850;
/** Milliseconds. While something moves, formulas and numbers are written no more often than this. */
const WORDS = 100;
/** A finger that lets go this near to a whole number means the whole number. */
const MAGNET = 0.13;
/** Pixels. A shorter way over the screen is not a swipe. */
const SWIPE = 56;
/** From which side the next instrument comes in. */
let side: 'left' | 'right' | null = null;
const [isExact, setExact] = createSignal(false);

function OneInstrument(props: { readonly instrument: Instrument }) {
  const { lessons } = useContext(CurriculumContext);
  const navigate = useNavigate();
  const [moved, setMoved] = createSignal<Values>({});
  const [demo, setDemo] = createSignal<Values>({});
  /** Where the picture is, while a finger holds it or it glides to its place. */
  const [glided, setGlided] = createSignal<Values>({});
  /** What a demonstration shows at this moment, for the words. */
  const [told, setTold] = createSignal<Values>({});
  const [isHeld, setHeld] = createSignal(false);
  const [isFresh, setFresh] = createSignal(true);
  const [isPlaying, setPlaying] = createSignal(false);
  const [isReading, setReading] = createSignal(false);
  const [room, setRoom] = createSignal({ width: 360, height: 380 });
  const [pull, setPull] = createSignal(0);
  // Both are read for every point of a curve, so they are worked out once for each change.
  const values = createMemo<Values>(() => ({ ...firstValues(props.instrument), ...moved(), ...demo() }));
  const shown = createMemo<Values>(() => ({ ...values(), ...glided() }));
  const calm = isCalm();
  /** The numbers at the end. While something moves, a screen reader hears nothing new. */
  const settled = createMemo<Values>(before => (before && (isHeld() || isPlaying() || Object.keys(demo()).length > 0) ? before : values()));
  const lesson = () => lessons.find(({ id }) => id === props.instrument.lessonId);
  const said = createMemo(() => props.instrument.says({ ...values(), ...told() }));
  /** The first run of the transformer says what each part does. */
  const hint = () => (isFresh() && !(isPlaying() && props.instrument.id === 'transformer') ? props.instrument.hint : undefined);
  const from = side;
  side = null;

  // The picture glides to new numbers. What runs by itself has its own pace.
  let at: Values = {};
  let target: Values = {};
  let pace = GLIDE;
  let frame = 0;
  let before = 0;
  let written = 0;
  /** One glide at a time. A new target changes where it goes: starting again with every number would stop it each time. */
  const glide = (now: number) => {
    const share = 1 - Math.exp(-(before ? Math.min(50, now - before) : 16) / pace);
    before = now;
    at = Object.fromEntries(
      Object.entries(target).map(([key, value]) => [key, Math.abs(value - (at[key] ?? value)) < 0.015 ? value : at[key]! + (value - at[key]!) * share]),
    );
    setGlided(at);
    const isThere = Object.entries(target).every(([key, value]) => at[key] === value);
    if (isThere) setTold({});
    else if (pace === DEMO_GLIDE && now - written > WORDS) {
      written = now;
      setTold(Object.fromEntries(props.instrument.parts.map(({ id }) => [id, Math.round(at[id]! * 100) / 100])));
    }
    frame = isThere ? 0 : requestAnimationFrame(glide);
  };
  createEffect(
    () => ({ to: values(), isDemo: Object.keys(demo()).length > 0, played: props.instrument.play?.key, isStill: isHeld() }),
    ({ to, isDemo, played, isStill }) => {
      target = Object.fromEntries(Object.entries(to).filter(([key]) => key !== played));
      pace = isDemo ? DEMO_GLIDE : GLIDE;
      if (isStill || frame) return;
      if (calm || Object.keys(at).length === 0) {
        at = target;
        setGlided(at);
        return;
      }
      before = 0;
      if (Object.entries(target).some(([key, value]) => at[key] !== value)) frame = requestAnimationFrame(glide);
    },
  );
  onSettled(() => () => cancelAnimationFrame(frame));

  // ---- what runs by itself
  let run = 0;
  let timers: number[] = [];
  const halt = () => {
    cancelAnimationFrame(run);
    timers.forEach(clearTimeout);
    timers = [];
    setPlaying(false);
    // Balls in the air land.
    if (props.instrument.id === 'distributions') setMoved(before => ({ ...before, drops: Math.floor(before.drops ?? 0) }));
    setDemo({});
  };
  const play = () => {
    const { play } = props.instrument;
    if (!play) return;
    halt();
    if (play.begin) setMoved({ ...values(), ...play.begin(values()) });
    const first = play.from?.(values()) ?? 0;
    const end = play.end(values());
    const set = (value: number) => setMoved(before => ({ ...before, [play.key]: value }));
    set(first);
    setPlaying(true);
    if (calm) {
      // Whole steps, without anything that glides.
      for (let step = first + 1; step <= end; step++)
        timers.push(window.setTimeout(() => (set(step), step === end && setPlaying(false)), (step - first) * play.pace));
      return;
    }
    let start = 0;
    const step = (now: number) => {
      start ||= now;
      const value = Math.min(end, first + (now - start) / play.pace);
      set(value);
      if (value < end) run = requestAnimationFrame(step);
      else setPlaying(false);
    };
    run = requestAnimationFrame(step);
  };
  onSettled(() => {
    if (!calm) {
      timers.push(window.setTimeout(play, 500));
      props.instrument.demo?.forEach((state, index) => timers.push(window.setTimeout(() => setDemo(state), 500 + index * DEMO_STEP)));
      if (props.instrument.demo) timers.push(window.setTimeout(() => setDemo({}), 500 + props.instrument.demo.length * DEMO_STEP));
    }
    return () => {
      cancelAnimationFrame(run);
      timers.forEach(clearTimeout);
    };
  });

  const partOf = (id: string) => props.instrument.parts.find(part => part.id === id);
  const map = (wanted: Values, change: (value: number, part: Part) => number) =>
    Object.fromEntries(Object.entries(wanted).map(([id, value]) => [id, partOf(id) ? change(value, partOf(id)!) : value]));
  const set = (clean: Values) => {
    const { play: runs } = props.instrument;
    const next = { ...values(), ...clean };
    const after = runs?.after(clean, next);
    setMoved({ ...next, ...(runs && typeof after === 'number' && { [runs.key]: after }) });
    if (after === 'play') {
      if (calm) setMoved({ ...next, [runs!.key]: runs!.end(next) });
      else queueMicrotask(play);
    }
  };
  /** Something was tapped or set. A place near a whole number means that number. */
  const move = (wanted: Values) => {
    halt();
    setFresh(false);
    set(map(wanted, (value, own) => snap(Math.abs(value - Math.round(value)) < MAGNET ? Math.round(value) : value, own)));
  };
  /** Where the finger is. It is null when nothing is held. */
  let held: Values | null = null;
  /** The picture goes along at once and exactly. The numbers follow in their own steps, a little less often. */
  const drag = (wanted: Values) => {
    if (!held) {
      halt();
      cancelAnimationFrame(frame);
      frame = 0;
      written = 0;
      setTold({});
      setFresh(false);
      setHeld(true);
    }
    held = map(wanted, (value, { min, max }) => Math.min(max, Math.max(min, value)));
    at = { ...at, ...held };
    setGlided(at);
    const now = performance.now();
    if (now - written < WORDS) return;
    written = now;
    set(map(held, snap));
  };
  const drop = () => {
    if (!held) return;
    setHeld(false);
    move(held);
    held = null;
  };

  // ---- the way to the other instruments
  const beside = (step: 1 | -1) => INSTRUMENTS[(INSTRUMENTS.indexOf(props.instrument) + step + INSTRUMENTS.length) % INSTRUMENTS.length]!;
  const go = (step: 1 | -1) => {
    side = step === 1 ? 'right' : 'left';
    navigate(links.instrument(beside(step).id), { replace: true });
  };
  let begin: { readonly x: number; readonly y: number; readonly id: number } | null = null;
  const press = (event: PointerEvent) => {
    if (!props.instrument.play) halt();
    if (event.pointerType === 'mouse' && event.button !== 0) return;
    if (!(event.target as Element).closest('[data-testid="drag-handle"], input, dialog')) begin = { x: event.clientX, y: event.clientY, id: event.pointerId };
    else halt();
  };
  const follow = (event: PointerEvent) => {
    if (begin?.id !== event.pointerId) return;
    const way = event.clientX - begin.x;
    if (Math.abs(way) > 10 && Math.abs(way) > Math.abs(event.clientY - begin.y)) setPull(way * 0.5);
  };
  const release = (event: PointerEvent) => {
    if (begin?.id !== event.pointerId) return;
    const [x, y] = [event.clientX - begin.x, event.clientY - begin.y];
    begin = null;
    setPull(0);
    if (event.type === 'pointerup' && Math.abs(x) > SWIPE && Math.abs(x) > 1.5 * Math.abs(y)) go(x < 0 ? 1 : -1);
  };

  let picture!: HTMLDivElement;
  let heading!: HTMLHeadingElement;
  // The button to the next instrument disappeared with the page before.
  onSettled(() => {
    if (from) heading.focus();
  });
  onSettled(() => {
    const measure = () => picture.clientWidth > 0 && setRoom({ width: picture.clientWidth, height: picture.clientHeight });
    measure();
    if (typeof ResizeObserver === 'undefined') return;
    const watch = new ResizeObserver(measure);
    watch.observe(picture);
    return () => watch.disconnect();
  });
  const Scene = SCENES[props.instrument.id];

  return (
    <div
      class={['lab', { 'lab-calm': calm, 'lab-rich': savedGraphics() !== 'simple' && !calm }]}
      style={tint(props.instrument)}
      onPointerDown={press}
      onPointerMove={follow}
      onPointerUp={release}
      onPointerCancel={release}
    >
      <Title page={`Lab: ${props.instrument.name}`} />
      <header class="lab-head">
        <a href={links.lab} class="icon-button" aria-label="Back to Lab">
          <Icon name="back" />
        </a>
        <h1 ref={element => (heading = element)} tabindex="-1" class="text-xl font-semibold">
          {props.instrument.name}
        </h1>
      </header>
      <main class={['lab-main', from && `lab-from-${from}`]} style={{ translate: `${pull()}px` }}>
        <div ref={element => (picture = element)} class="lab-picture">
          <Scene {...room()} shown={shown()} values={values()} isFresh={isFresh()} onMove={move} onDrag={drag} onDrop={drop} />
        </div>
        <div class="lab-panel">
          {/* The words that are seen go along with the picture. A screen reader hears only the numbers at the end. */}
          <div class="lab-says" aria-hidden="true" data-testid="lab-words">
            <Words says={said()} hint={hint()} />
          </div>
          <div role="status" class="sr-only">
            <Words
              says={props.instrument.says(settled())}
              hint={isFresh() ? `${props.instrument.hint}${props.instrument.parts.length > 0 ? ' To set exact values, use Numbers.' : ''}` : undefined}
            />
          </div>
          <Controls
            instrument={props.instrument}
            values={values()}
            isPlaying={isPlaying()}
            onPlay={() => (isPlaying() ? halt() : (setFresh(false), play()))}
            onMove={move}
          />
          <nav aria-label="Instrument" class="lab-bar">
            <button type="button" class="icon-button" aria-label={`Previous: ${beside(-1).name}`} onClick={() => go(-1)}>
              <span class="-scale-x-100">
                <Icon name="right" />
              </span>
            </button>
            <Show when={props.instrument.parts.length > 0}>
              <button type="button" class="lab-quiet" aria-expanded={isExact() ? 'true' : 'false'} onClick={() => setExact(before => !before)}>
                Numbers
              </button>
            </Show>
            <button type="button" class="lab-quiet" onClick={() => setReading(true)}>
              How it works
            </button>
            <button type="button" class="icon-button" aria-label={`Next: ${beside(1).name}`} onClick={() => go(1)}>
              <Icon name="right" />
            </button>
          </nav>
          <Show when={props.instrument.parts.length > 0 && isExact()}>
            <div class="grid grid-cols-2 gap-x-3 px-3" role="group" aria-label="Exact numbers">
              <For each={props.instrument.parts}>{part => <Stepper part={part} value={values()[part.id]!} onMove={move} />}</For>
            </div>
          </Show>
        </div>
      </main>
      <Show when={isReading()}>
        <Sheet title="How it works" onClose={() => setReading(false)}>
          <div class="grid gap-3">
            <For each={props.instrument.how}>
              {paragraph => (
                <p>
                  <RichText text={paragraph} />
                </p>
              )}
            </For>
            <Show when={lesson()}>
              {own => (
                <a href={links.lesson(own())} class="button button-quiet mt-1">
                  Open lesson: {own().metadata.title}
                </a>
              )}
            </Show>
          </div>
        </Sheet>
      </Show>
    </div>
  );
}

function Words(props: { readonly says: readonly [string, string]; readonly hint: string | undefined }) {
  return (
    <>
      <p class="text-xl font-semibold">
        <RichText text={props.says[0]} />
      </p>
      <p class="text-base">
        <RichText text={props.hint ?? props.says[1]} />
      </p>
    </>
  );
}

/** The few things that are not in the picture itself. */
function Controls(props: {
  readonly instrument: Instrument;
  readonly values: Values;
  readonly isPlaying: boolean;
  readonly onPlay: () => void;
  readonly onMove: (moved: Values) => void;
}) {
  const text = () => textOf(props.values);
  const Play = () => (
    <button type="button" class="button min-h-11 px-5 py-1" onClick={() => props.onPlay()}>
      {props.isPlaying ? 'Stop' : 'Play'}
    </button>
  );
  const Slide = (own: { readonly id: string; readonly name: string; readonly min: number; readonly max: number; readonly step: number }) => (
    <label class="grid min-w-0 flex-1 text-base leading-tight">
      <span class="tabular-nums">
        {own.name} <strong>{formatNumber(props.values[own.id]!)}</strong>
      </span>
      <input
        type="range"
        class="slider"
        min={own.min}
        max={own.max}
        step={own.step}
        value={props.values[own.id]}
        onInput={event => props.onMove({ [own.id]: event.currentTarget.valueAsNumber })}
      />
    </label>
  );
  return (
    <div class="lab-controls">
      <Show when={['matrices', 'distributions'].includes(props.instrument.id)}>
        <Play />
      </Show>
      <Show when={props.instrument.id === 'gradient-descent'}>
        <Play />
        <Slide id="rate" name="Learning rate" min={0.05} max={1.2} step={0.05} />
      </Show>
      <Show when={props.instrument.id === 'softmax'}>
        <Slide id="temperature" name="Temperature" min={0.25} max={5} step={0.25} />
      </Show>
      <Show when={props.instrument.id === 'attention'}>
        <button type="button" class="button button-quiet min-h-11 px-4 py-1" onClick={() => props.onMove({ ending: 1 - props.values.ending! })}>
          Change “{sentenceOf(props.values).at(-1)}” to “{sentenceOf({ ending: 1 - props.values.ending! }).at(-1)}”
        </button>
      </Show>
      <Show when={props.instrument.id === 'transformer'}>
        <Play />
        <button
          type="button"
          class="button button-quiet min-h-11 px-4 py-1"
          disabled={text().length === 0}
          onClick={() => props.onMove(withText(text().slice(0, -1)))}
        >
          Delete word
        </button>
      </Show>
    </div>
  );
}

/** For exact numbers, the keyboard and screen readers. */
function Stepper(props: { readonly part: Part; readonly value: number; readonly onMove: (moved: Values) => void }) {
  /** The next number in the row of steps, also from a place between two of them. */
  const step = (way: 1 | -1) => {
    const { by } = props.part;
    const places = props.value / by;
    props.onMove({ [props.part.id]: by * (way === 1 ? Math.floor(places + 1e-6) + 1 : Math.ceil(places - 1e-6) - 1) });
  };
  return (
    <div class="flex items-center justify-between">
      <button
        type="button"
        class="icon-button"
        aria-label={`${speakText(props.part.label)}: less`}
        aria-disabled={props.value <= props.part.min ? 'true' : undefined}
        onClick={() => step(-1)}
      >
        <Icon name="minus" />
      </button>
      <span class="text-base tabular-nums">
        <RichText text={props.part.label} /> <strong aria-live="polite">{formatNumber(props.value)}</strong>
      </span>
      <button
        type="button"
        class="icon-button"
        aria-label={`${speakText(props.part.label)}: more`}
        aria-disabled={props.value >= props.part.max ? 'true' : undefined}
        onClick={() => step(1)}
      >
        <Icon name="plus" />
      </button>
    </div>
  );
}
