import { useNavigate, useParams } from '@solidjs/router';
import { createEffect, createMemo, createSignal, For, onSettled, Show, useContext } from 'solid-js';
import type { Component } from 'solid-js';
import { Icon } from '../components/Icon.tsx';
import { Look } from '../components/lab/Look.tsx';
import { Distributions, GradientDescent, Slopes } from '../components/lab/curves.tsx';
import type { SceneProps } from '../components/lab/kit.tsx';
import { Matrices, Vectors } from '../components/lab/planes.tsx';
import { Attention, Softmax, Transformer } from '../components/lab/words.tsx';
import { RichText } from '../components/RichText.tsx';
import { Title } from '../components/Title.tsx';
import { savedGraphics } from '../services/graphics.ts';
import { firstValues, GROUPS, INSTRUMENTS, sentenceOf, textOf, withText, type Instrument, type InstrumentId, type Part } from '../services/lab.ts';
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

/** All instruments, two and two, each with a picture of itself. */
export function Lab() {
  return (
    <>
      <Title page="Lab" />
      <h1 class="text-title">Lab</h1>
      <p class="mt-1 text-base text-muted">Pictures that you move by hand, to see how the mathematics behaves.</p>
      <div class="mt-3 grid gap-x-8 gap-y-5 md:mt-5 lg:grid-cols-2 lg:gap-y-7">
        <For each={GROUPS}>
          {group => (
            <section>
              <h2 class="text-lg">{group.name}</h2>
              <ul class="mt-1.5 grid grid-cols-2 gap-2.5 max-[17rem]:grid-cols-1 md:gap-4">
                <For each={INSTRUMENTS.filter(({ id }) => group.ids.includes(id))}>
                  {instrument => {
                    const Scene = SCENES[instrument.id];
                    const values = firstValues(instrument);
                    return (
                      <li class="flex">
                        <a href={links.instrument(instrument.id)} class="lab-tile" style={tint(instrument)}>
                          <span class="relative aspect-3/2 overflow-hidden">
                            <Scene width={300} height={200} shown={values} values={values} isTile />
                          </span>
                          <span class="block px-3 pt-2 pb-3 leading-snug">
                            <span class="block font-semibold tracking-tight">{instrument.name}</span>
                            <span class="block text-base leading-tight text-muted">{instrument.line}</span>
                          </span>
                        </a>
                      </li>
                    );
                  }}
                </For>
              </ul>
            </section>
          )}
        </For>
      </div>
    </>
  );
}

/** One instrument, as large as the screen. */
export function InstrumentPage() {
  const params = useParams();
  return (
    <Show when={INSTRUMENTS.find(({ id }) => id === params.instrument)} keyed fallback={<main class="mx-auto max-w-xl px-5 pt-10"><NotFound /></main>}>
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
/** Pixels. Around a tap, a thin line is looked for in these places too. */
const NEAR = [[0, 0], [0, -9], [9, 0], [0, 9], [-9, 0], [13, -13], [13, 13], [-13, 13], [-13, -13]] as const;

type Topic = 'what' | 'task' | 'use' | 'parts';
/** The same three for every instrument, in the same place. Then come the parts of its picture and its lesson. */
const TOPICS = [
  ['what', 'What it is'],
  ['task', 'Try this'],
  ['use', 'In AI'],
] as const;

function OneInstrument(props: { readonly instrument: Instrument }) {
  const { lessons } = useContext(CurriculumContext);
  const navigate = useNavigate();
  const [moved, setMoved] = createSignal<Values>({});
  const [demo, setDemo] = createSignal<Values>({});
  /** Where the picture is, while a finger holds it or it glides to its place. Empty without a finger when nothing may move by itself. */
  const [glided, setGlided] = createSignal<Values>({});
  /** What a demonstration shows at this moment, for the words. */
  const [told, setTold] = createSignal<Values>({});
  const [isHeld, setHeld] = createSignal(false);
  const [isFresh, setFresh] = createSignal(true);
  const [isPlaying, setPlaying] = createSignal(false);
  const [topic, setTopic] = createSignal<Topic>('what');
  const [part, setPart] = createSignal<string | null>(null);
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
      if (calm || isStill || frame) return;
      if (Object.keys(at).length === 0) {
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
    if (calm) setGlided((at = {}));
    held = null;
  };

  // ---- the way to the other instruments
  const beside = (step: 1 | -1) => INSTRUMENTS[(INSTRUMENTS.indexOf(props.instrument) + step + INSTRUMENTS.length) % INSTRUMENTS.length]!;
  const go = (step: 1 | -1) => {
    side = step === 1 ? 'right' : 'left';
    navigate(links.instrument(beside(step).id), { replace: true });
  };
  const choose = (next: Topic) => {
    setTopic(next);
    setPart(null);
  };
  const explain = (id: string) => {
    const isOpen = part() === id;
    setTopic('parts');
    setPart(isOpen ? null : id);
  };
  const explained = () => props.instrument.names.find(({ id }) => id === part());
  let begin: { readonly x: number; readonly y: number; readonly id: number; readonly isHandle: boolean } | null = null;
  const press = (event: PointerEvent) => {
    if (!props.instrument.play) halt();
    if (event.pointerType === 'mouse' && event.button !== 0) return;
    const target = event.target as Element;
    if (target.closest('input, .lab-about, .lab-now')) return;
    const isHandle = target.closest('[data-testid="drag-handle"]') !== null;
    if (isHandle) halt();
    begin = { x: event.clientX, y: event.clientY, id: event.pointerId, isHandle };
  };
  const follow = (event: PointerEvent) => {
    if (begin?.id !== event.pointerId || begin.isHandle) return;
    const way = event.clientX - begin.x;
    if (Math.abs(way) > 10 && Math.abs(way) > Math.abs(event.clientY - begin.y)) setPull(way * 0.5);
  };
  const release = (event: PointerEvent) => {
    if (begin?.id !== event.pointerId) return;
    const { isHandle } = begin;
    const [x, y] = [event.clientX - begin.x, event.clientY - begin.y];
    begin = null;
    setPull(0);
    if (event.type !== 'pointerup') return;
    if (!isHandle && Math.abs(x) > SWIPE && Math.abs(x) > 1.5 * Math.abs(y)) go(x < 0 ? 1 : -1);
    // A tap on a part of the picture. Buttons in the picture answer for themselves.
    else if (Math.hypot(x, y) < 6 && !(event.target as Element).closest('button, a')) {
      const found = NEAR.map(([dx, dy]) => document.elementsFromPoint(event.clientX + dx, event.clientY + dy).find(own => own.closest('.lab-picture [data-part]')))
        .find(own => own)
        ?.closest('[data-part]')
        ?.getAttribute('data-part');
      if (found) explain(found);
      else if (part()) choose('what');
    }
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
        <h1 ref={element => (heading = element)} tabindex="-1" class="flex-1 text-xl font-semibold">
          {props.instrument.name}
        </h1>
        <nav aria-label="Instrument" class="flex">
          <button type="button" class="icon-button" aria-label={`Previous: ${beside(-1).name}`} onClick={() => go(-1)}>
            <span class="-scale-x-100">
              <Icon name="right" />
            </span>
          </button>
          <button type="button" class="icon-button" aria-label={`Next: ${beside(1).name}`} onClick={() => go(1)}>
            <Icon name="right" />
          </button>
        </nav>
      </header>
      <main class={['lab-main', from && `lab-from-${from}`]} style={{ translate: `${pull()}px` }}>
        <section class="lab-about" aria-label="Explanation" data-topic={topic()}>
          {/* It is always here, because a screen reader often misses a text that appears together with its place. */}
          <p role="status" class="sr-only">
            <Show when={explained()}>{own => <RichText text={`${own().name}. ${own().text}`} />}</Show>
          </p>
          <div class="lab-topics">
            <For each={TOPICS}>
              {([id, name]) => (
                <button type="button" class="lab-topic-button" aria-pressed={topic() === id ? 'true' : 'false'} onClick={() => choose(id)}>
                  {name}
                </button>
              )}
            </For>
            <button type="button" class="lab-topic-button" aria-pressed={topic() === 'parts' ? 'true' : 'false'} onClick={() => choose('parts')}>
              Parts
            </button>
            <Show when={lesson()}>
              {own => (
                <a href={links.lesson(own())} class="lab-topic-button" aria-label={`Open lesson: ${own().metadata.title}`}>
                  Lesson
                </a>
              )}
            </Show>
          </div>
          <Paragraph id="what" title="What it is" text={props.instrument.what} />
          <Paragraph id="task" title="Try this" text={props.instrument.task} />
          <Paragraph id="use" title="Where AI uses it" text={props.instrument.use} />
          <div class="lab-topic" data-id="parts">
            <h2>Parts of the picture</h2>
            <ul class="lab-names" aria-label="Parts of the picture">
              <For each={props.instrument.names}>
                {own => (
                  <li>
                    <button type="button" aria-pressed={part() === own.id ? 'true' : 'false'} onClick={() => explain(own.id)} onFocus={event => event.currentTarget.scrollIntoView?.({ block: 'nearest', inline: 'nearest' })}>
                      <Look look={own.look} />
                      {own.name}
                    </button>
                  </li>
                )}
              </For>
            </ul>
            <p data-testid="lab-part">
              <Show when={explained()} fallback={<span class="text-muted">Tap a name here or a part of the picture.</span>}>
                {own => (
                  <>
                    <strong>{own().name}.</strong> <RichText text={own().text} />
                  </>
                )}
              </Show>
            </p>
          </div>
          <Show when={lesson()}>
            {own => (
              <a href={links.lesson(own())} class="button button-quiet lab-lesson">
                Open lesson: {own().metadata.title}
              </a>
            )}
          </Show>
        </section>
        <div ref={element => (picture = element)} class="lab-picture" data-testid="lab-scene">
          {/* Everything else steps back while one part is explained, but no words. Some parts are drawn only after Play. */}
          <Show when={part()}>
            {id => (
              <style>{`.lab-picture:has([data-part='${id()}']) :is([data-part]:not(g, .lab-tag, .lab-key span, [data-part='${id()}']), g[data-part]:not([data-part='${id()}']) > :not(text, [data-part])) { opacity: 0.22; }`}</style>
            )}
          </Show>
          <Scene {...room()} shown={shown()} values={values()} isFresh={isFresh()} onMove={move} onDrag={drag} onDrop={drop} onExplain={explain} />
        </div>
        <div class="lab-now">
          {/* The words that are seen go along with the picture. A screen reader hears only the numbers at the end. */}
          <div class="lab-says" aria-hidden="true" data-testid="lab-words">
            <Words says={said()} hint={hint()} />
          </div>
          <div role="status" class="sr-only" data-testid="lab-status">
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
          <Show when={props.instrument.parts.length > 0 && isExact()}>
            <div class="lab-exact" role="group" aria-label="Exact numbers">
              <For each={props.instrument.parts}>{part => <Stepper part={part} value={values()[part.id]!} onMove={move} />}</For>
            </div>
          </Show>
        </div>
      </main>
    </div>
  );
}

/** On a phone one of them is open at a time. On a wide screen all of them stand below each other. */
function Paragraph(props: { readonly id: Topic; readonly title: string; readonly text: string }) {
  return (
    <div class="lab-topic" data-id={props.id}>
      <h2>{props.title}</h2>
      <p>
        <RichText text={props.text} />
      </p>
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
      <Show when={props.instrument.parts.length > 0}>
        <button type="button" class="lab-quiet" aria-expanded={isExact() ? 'true' : 'false'} onClick={() => setExact(before => !before)}>
          Numbers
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
        <RichText text={props.part.label} /> <strong>{formatNumber(props.value)}</strong>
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
