/** Moves the glass: springs, flights, the finger, and the choice between Full, Simple and Still. */
import { GRAPHICS_CHANGED, noteTooMuch, Pace, savedGraphics, wasTooMuch, type Drawn } from '../services/graphics.ts';
import creatureDayUrl from '../assets/creature-day.webp';
import creatureNightUrl from '../assets/creature-night.webp';
import dayUrl from '../assets/day.webp';
import nightUrl from '../assets/night.webp';
import type { LessonId } from '../contracts/curriculum.ts';
import { boxOf, type Glass, type Places, type Run } from './glass.ts';
import type { Colours, Live } from './live.ts';
import { half, onScreen, ROW, spread, standFor, type Pose, type Screen, type Vec } from './space.ts';
import type { Drawing, Lit, View } from './stage.ts';
import { paint } from './still.ts';

/** One physics for everything: a spring that never swings back. */
class Spring {
  speed = 0;
  constructor(
    public value: number,
    private readonly stiffness: number,
    public target = value,
  ) {}
  step(dt: number) {
    const damping = 2 * Math.sqrt(this.stiffness);
    for (let left = dt; left > 0; left -= 1 / 120) {
      const h = Math.min(left, 1 / 120);
      this.speed += (this.stiffness * (this.target - this.value) - damping * this.speed) * h;
      this.value += this.speed * h;
    }
  }
  jump(to = this.target) {
    this.value = this.target = to;
    this.speed = 0;
  }
  get rests() {
    return Math.abs(this.target - this.value) < 0.0004 && Math.abs(this.speed) < 0.002;
  }
}

/** Milliseconds: two frames. */
const AFTER_PAGE = 34;
const SIMPLE_FRAME = 31;
const BREATH_FRAME = 31;
/** The lamp falls asleep, and then nothing is drawn any more. */
const SLEEP_AFTER = 14_000;
/** Pixels in which the picture turns into plain ground. */
const FADE = 40;
/** The ring of fire: screens each second, and seconds. */
const FIRE_SPEED = 0.55;
const FIRE_LASTS = 2.4;
const MARGIN = 18;

const colourOf = (name: string): Vec => {
  const probe = document.createElement('i');
  probe.style.color = `var(${name})`;
  document.body.append(probe);
  const [r = 0, g = 0, b = 0] = (getComputedStyle(probe).color.match(/[\d.]+/g) ?? []).map(Number);
  probe.remove();
  return [r / 255, g / 255, b / 255];
};
const colours = (): Colours => {
  const ground = colourOf('--color-ground');
  const levels = [1, 2, 3, 4, 5, 6, 7, 8];
  return {
    isDay: ground[0] + ground[1] + ground[2] > 1.5,
    ground,
    tints: levels.map(n => colourOf(`--color-level-${n}`)),
    flashes: levels.map(n => colourOf(`--color-flash-${n}`)),
  };
};
const picture = async (url: string) => {
  const image = new Image();
  image.src = url;
  await image.decode();
  return image;
};

export class World implements Drawing {
  private readonly home: Float32Array;
  private readonly still = document.createElement('canvas');
  private canvas: HTMLCanvasElement | null = null;
  private live: Live | null = null;
  private colours!: Colours;
  private sky!: HTMLImageElement;
  /** The creature for the painted picture. The live one is drawn by a shader. */
  private sheet: HTMLImageElement | null = null;
  private view: View | null = null;
  /** Lit, near, marked: now and wanted, for each shard. */
  private readonly now: Float32Array;
  private readonly want: Float32Array;
  private readonly states = new Uint8Array(ROW * ROW * 4);
  private lit: readonly Lit[] = [];
  private run: Run | null = null;
  /** The shards that this page draws, when it does not draw all of them. */
  private only: ReadonlySet<number> | null = null;
  /** Where the frame was in the window when the picture was painted, if the page had not been scrolled. */
  private paintedTop = 0;
  private isAhead = false;
  private readonly spot = [new Spring(0, 46), new Spring(0, 46), new Spring(0.4, 40)] as const;
  private readonly eye = [new Spring(0, 24), new Spring(0, 24), new Spring(0.4, 22)] as const;
  private readonly look = [new Spring(0, 60), new Spring(0, 60)] as const;
  private readonly shift = [new Spring(0, 60), new Spring(0, 60)] as const;
  private readonly quiet = [new Spring(1, 60), new Spring(1.1, 60), new Spring(1, 60), new Spring(1, 60)] as const;
  private readonly lampSpots = [new Spring(0, 60), new Spring(0, 60), new Spring(0, 60)] as const;
  private readonly body = new Spring(0, 20);
  /** 1 when the pieces are a galaxy. They only ever gather, which takes about a second and a half. */
  private readonly galaxy = new Spring(0, 14);
  private readonly awake = new Spring(1, 30);
  private readonly joy = new Spring(0, 24);
  private readonly rich = new Spring(0, 14);
  private readonly heat = new Spring(0, 5);
  /** Where the ring of fire began, and how many seconds ago. */
  private fire = { x: 0, y: 0, age: Infinity };
  private readonly scale = new Spring(0.5, 14);
  /** The last frame before a rest was drawn. */
  private isSharp = false;
  private gaze: readonly [number, number] = [0, 0];
  private frame = 0;
  private painting = 0;
  private last = 0;
  private drawn = 0;
  private clock = 1;
  private touched = 0;
  private isFresh = true;
  /** Counts the changes of the theme, so that a slow one does not win over a later one. */
  private dressing = 0;
  private isDressed = false;
  private pace = new Pace(wasTooMuch());
  private fence: WebGLSync | null = null;
  private level: Drawn = 'still';
  private readonly calm = matchMedia('(prefers-reduced-motion: reduce)');
  private readonly off = new AbortController();
  private changing: Promise<void> = Promise.resolve();
  /** The font, a message or a longer title can move the place in the page after the first look. */
  private readonly layout = new ResizeObserver(() => this.arrange(this.level === 'still'));
  private drag: { readonly x: number; readonly y: number; isMoved: boolean } | null = null;

  constructor(
    private readonly host: HTMLElement,
    private readonly glass: Glass,
    private readonly places: Places,
    /** The level of each shard, from 0 to 7. */
    levels: Uint8Array,
  ) {
    this.home = spread(glass.shards);
    this.now = new Float32Array(glass.shards.length * 3);
    this.want = new Float32Array(glass.shards.length * 3);
    levels.forEach((level, id) => (this.states[id * 4 + 3] = level));
    this.still.className = 'world-canvas';
    host.append(this.still);
    const on = { signal: this.off.signal };
    window.addEventListener('resize', () => this.arrange(true), on);
    window.addEventListener(
      'scroll',
      () => {
        // A painted picture moves with the page, in the same frame. It is not painted again.
        requestAnimationFrame(() => this.follow());
        if (this.live) this.arrange(true);
      },
      { ...on, passive: true },
    );
    window.addEventListener(GRAPHICS_CHANGED, () => {
      this.pace = new Pace(wasTooMuch());
      this.choose();
    }, on);
    this.calm.addEventListener('change', () => this.choose(), on);
    document.addEventListener('visibilitychange', () => this.wake(), on);
    window.addEventListener('pointerdown', event => this.press(event), on);
    window.addEventListener('pointermove', event => this.move(event), on);
    for (const name of ['pointerup', 'pointercancel'] as const) window.addEventListener(name, event => this.release(event), on);
    // A new theme changes the colours, and the sky with them. Without its picture the pages stay plain.
    const dress = () => void this.dress().catch(() => {});
    const theme = new MutationObserver(dress);
    theme.observe(document.documentElement, { attributeFilter: ['data-theme'] });
    this.off.signal.addEventListener('abort', () => theme.disconnect());
    matchMedia('(prefers-color-scheme: dark)').addEventListener('change', dress, on);
  }

  /** Reads the colours and starts to draw. Rejects when not even a picture is possible. Then nothing is shown, because words need their own ground. */
  async dress(): Promise<void> {
    const turn = ++this.dressing;
    const next = colours();
    this.setDressed(this.sky !== undefined && next.isDay === this.colours.isDay);
    if (this.isDressed) return;
    const sky = await picture(next.isDay ? dayUrl : nightUrl);
    // The theme changed again meanwhile.
    if (turn !== this.dressing) return;
    this.colours = next;
    this.sky = sky;
    this.sheet = null;
    this.setDressed(true);
    this.rest();
    this.choose();
    const sheet = await picture(next.isDay ? creatureDayUrl : creatureNightUrl).catch(() => null);
    if (turn !== this.dressing) return;
    this.sheet = sheet;
    this.repaint();
  }
  private setDressed(isDressed: boolean) {
    this.isDressed = isDressed;
    this.host.classList.toggle('world-off', !isDressed || this.view === null);
  }
  destroy() {
    this.off.abort();
    this.layout.disconnect();
    cancelAnimationFrame(this.frame);
    clearTimeout(this.painting);
    this.stopLive();
    this.still.remove();
  }

  // ---- what the pages ask for

  show(view: View | null) {
    const isFirst = this.view === null;
    this.view = view;
    this.setDressed(this.isDressed);
    this.layout.disconnect();
    if (!view) return;
    for (const box of view.frame.parentElement?.children ?? []) this.layout.observe(box);
    const run = (this.run = view.run?.(this.places) ?? null);
    this.only = view.only
      ? new Set(view.only.flatMap(id => {
          const { from, to } = this.places.lesson(id);
          return Array.from({ length: to - from }, (_, index) => from + index);
        }))
      : null;
    for (let id = 0; id < this.glass.shards.length; id++) this.want[id * 3 + 1] = (!run || (id >= run.from && id < run.to)) && this.isDrawn(id) ? 1 : 0;
    this.light(this.lit);
    this.body.target = view.body;
    this.arrange(false);
    if (isFirst || this.level === 'still') {
      this.settle();
      // Only while the live glass is there already: behind it the finished formula is painted, and that never falls apart.
      if (view.isGathering && this.live) this.galaxy.value = 1;
    }
    else {
      // A flight bends to the side, so that near glass passes by.
      const side = this.spot[0].target > this.spot[0].value ? 1 : -1;
      this.eye[0].speed -= side * 2.6 * Math.exp(this.eye[2].value);
      this.eye[1].speed += 1.3 * Math.exp(this.eye[2].value);
    }
    this.repaint();
    this.wake();
  }
  private readonly isDrawn = (id: number) => this.only?.has(id) ?? true;
  light(lit: readonly Lit[]) {
    const isFirst = this.lit.length === 0;
    this.lit = lit;
    const count = this.glass.shards.length;
    for (let id = 0; id < count; id++) this.want[id * 3] = this.isAhead && this.isDrawn(id) ? 1 : 0;
    let sum = 0;
    for (const { lessonId, steps } of lit) {
      const { from, to } = this.places.lesson(lessonId);
      const end = Math.min(to, from + steps);
      sum += end - from;
      for (let id = from; id < end; id++) this.want[id * 3] = this.isDrawn(id) ? 1 : 0;
    }
    // Hardly anything for a long time, and then everything: the last level makes the glass burn.
    this.heat.target = this.isAhead ? 1 : (sum / count) ** 5;
    if (isFirst) this.heat.jump();
    this.repaint();
    this.wake();
  }
  mark(lessons: readonly LessonId[]) {
    for (let id = 0; id < this.glass.shards.length; id++) this.want[id * 3 + 2] = 0;
    for (const { from, to } of lessons.map(this.places.lesson)) for (let id = from; id < to; id++) this.want[id * 3 + 2] = 1;
    this.repaint();
    this.wake();
  }
  ahead(isOn: boolean) {
    this.isAhead = isOn;
    this.light(this.lit);
  }
  cheer(from: LessonId) {
    this.joy.value = 1;
    const box = boxOf(this.glass.shards, this.places.lesson(from));
    this.fire = { x: box.x, y: box.y, age: 0 };
    this.wake();
  }

  /** Puts the painted picture where its frame is now. A frame that stays while the page scrolls keeps it where it was. */
  private follow() {
    if (this.view) this.still.style.translate = `0 ${this.view.frame.getBoundingClientRect().top - this.paintedTop}px`;
  }

  // ---- arranging

  private get screen(): Screen {
    return { width: this.host.clientWidth, height: this.host.clientHeight };
  }
  /** How far the page is scrolled, for the painted picture: that is made for the top of the page and then moved. */
  private get down() {
    return this.live || (this.view && getComputedStyle(this.view.frame).position === 'sticky') ? 0 : scrollY;
  }
  /** Finds the spot from which the shards fill their place in the page. While the page scrolls, the glass moves with it at once. */
  private arrange(isAtOnce: boolean) {
    if (!this.view) return;
    const { screen, down } = this;
    const { frame, lamp } = this.view;
    const box = boxOf(this.glass.shards, this.run ?? { from: 0, to: this.glass.shards.length }, this.isDrawn);
    const place = frame.getBoundingClientRect();
    if (!place.width || !screen.height) return;
    const { spot, shift } = standFor(box, { left: place.left + MARGIN, top: place.top + down + MARGIN / 2, width: place.width - 2 * MARGIN, height: Math.max(40, place.height - 1.5 * MARGIN) }, screen);
    let isChanged = false;
    const aim = (spring: Spring, target: number) => {
      isChanged ||= Math.abs(target - spring.target) > 0.0005;
      if (isAtOnce) spring.value += target - spring.target;
      spring.target = target;
    };
    const depth = Math.log(spot[2]);
    for (const at of [this.spot, this.eye]) {
      aim(at[0], spot[0]);
      aim(at[1], spot[1]);
      aim(at[2], depth);
    }
    aim(this.shift[0], shift[0]);
    aim(this.shift[1], shift[1]);
    const lampPlace = lamp?.getBoundingClientRect();
    const low = Math.max(place.bottom, lampPlace?.bottom ?? 0) + down;
    aim(this.quiet[0], (low - FADE) / screen.height);
    aim(this.quiet[1], (low + 4) / screen.height);
    aim(this.quiet[2], (place.bottom + down) / screen.height);
    // What the page is not about stays as a shadow, so that the letters can still be read.
    aim(this.quiet[3], this.only ? 0.3 : 1);
    const wasAway = this.lampSpots[2].target === 0;
    if (lampPlace) {
      aim(this.lampSpots[0], lampPlace.left + lampPlace.width / 2);
      aim(this.lampSpots[1], lampPlace.top + down + lampPlace.height / 2);
      if (wasAway) for (const spring of this.lampSpots.slice(0, 2)) spring.jump();
    }
    aim(this.lampSpots[2], lampPlace ? Math.min(lampPlace.width, lampPlace.height) * 1.5 : 0);
    if (!isChanged) return;
    if (isAtOnce) this.repaint();
    this.wake();
  }
  /** Without a flight: everything is at its place at once. */
  private settle() {
    for (const spring of [...this.spot, ...this.eye, ...this.shift, ...this.quiet, ...this.lampSpots, this.body, this.galaxy]) spring.jump();
    if (this.level === 'still') this.now.set(this.want);
  }

  // ---- the finger

  private press(event: PointerEvent) {
    this.wake();
    const target = event.target as Element | null;
    if (!this.view || !target || (!this.view.frame.contains(target) && target !== this.view.frame)) return;
    this.drag = { x: event.clientX, y: event.clientY, isMoved: false };
  }
  private move(event: PointerEvent) {
    if (!this.view) return;
    const { width, height } = this.screen;
    this.gaze = [((event.clientX - this.lampSpots[0].value) / width) * 3, ((this.lampSpots[1].value - event.clientY) / height) * 3];
    if (!this.drag) return;
    const [dx, dy] = [event.clientX - this.drag.x, event.clientY - this.drag.y];
    if (Math.hypot(dx, dy) > 8) this.drag.isMoved = true;
    if (!this.drag.isMoved || this.level === 'still') return;
    const unit = half(this.screen);
    const reach = (v: number) => 1.15 * Math.tanh(v / unit);
    this.look[0].target = -reach(dx);
    this.look[1].target = reach(dy);
    this.wake();
  }
  private release(event: PointerEvent) {
    const { drag } = this;
    this.drag = null;
    this.look[0].target = 0;
    this.look[1].target = 0;
    this.wake();
    if (event.type !== 'pointerup' || !drag || drag.isMoved || !this.view?.onPick) return;
    const pose = this.pose();
    let [best, least] = [-1, 30];
    this.glass.shards.forEach((_, id) => {
      if (this.want[id * 3 + 1] === 0) return;
      const { x, y } = onScreen(this.home, id, pose, this.screen);
      const far = Math.hypot(x - event.clientX, y - event.clientY - this.down);
      if (far < least) [best, least] = [id, far];
    });
    if (best < 0) return;
    const { lessonId, step } = this.places.at(best);
    this.view.onPick(lessonId, step);
  }

  // ---- drawing

  private pose(): Pose {
    const spot: Vec = [this.spot[0].value, this.spot[1].value, Math.exp(this.spot[2].value)];
    const eye: Vec = [this.eye[0].value + this.look[0].value * spot[2], this.eye[1].value + this.look[1].value * spot[2], Math.exp(this.eye[2].value)];
    const away = Math.hypot(eye[0] - spot[0], eye[1] - spot[1], eye[2] - spot[2]) / spot[2];
    return { spot, eye, shift: [this.shift[0].value, this.shift[1].value], galaxy: this.galaxy.value, storm: Math.min(0.3, Math.max(0, away - 0.02) * 0.16) };
  }
  private writeStates() {
    for (let id = 0; id < this.now.length / 3; id++) for (let k = 0; k < 3; k++) this.states[id * 4 + k] = Math.round(this.now[id * 3 + k]! * 255);
  }
  /** The picture below everything. It is painted after the frame that shows the new page, so that a tap is answered first, and only once for several changes. */
  private repaint() {
    if (this.painting) return;
    this.painting = window.setTimeout(() => {
      this.painting = 0;
      this.paintNow();
    }, AFTER_PAGE);
  }
  private paintNow() {
    if (!this.isDressed || !this.view || this.live) return;
    if (this.level === 'still') this.settle();
    const states = new Uint8Array(this.states);
    for (let id = 0; id < this.want.length / 3; id++) for (let k = 0; k < 3; k++) states[id * 4 + k] = Math.round(this.want[id * 3 + k]! * 255);
    const at = (spring: Spring) => spring.target;
    const spot: Vec = [at(this.spot[0]), at(this.spot[1]), Math.exp(at(this.spot[2]))];
    const pose: Pose = { spot, eye: spot, shift: [at(this.shift[0]), at(this.shift[1])], galaxy: 0, storm: 0 };
    const lamp = this.sheet && at(this.lampSpots[2]) > 4 ? { x: at(this.lampSpots[0]), y: at(this.lampSpots[1]), size: at(this.lampSpots[2]), body: Math.round(at(this.body)), sheet: this.sheet } : null;
    paint(this.still, {
      shards: this.glass.shards,
      home: this.home,
      states,
      sky: this.sky,
      colours: this.colours,
      pose,
      screen: this.screen,
      quiet: [at(this.quiet[0]), at(this.quiet[1]), at(this.quiet[2]), at(this.quiet[3])],
      heat: at(this.heat),
      isRich: this.level !== 'simple',
      lamp,
    });
    this.paintedTop = this.view.frame.getBoundingClientRect().top + this.down;
    this.follow();
  }

  /** Decides what to draw. Still when the learner or the device wants it, and in "Automatic" always simple first. */
  private choose() {
    const wanted = savedGraphics();
    const next: Drawn = this.calm.matches || wanted === 'still' ? 'still' : wanted === 'full' ? 'full' : 'simple';
    this.changing = this.changing.then(() => this.change(next));
  }
  private async change(next: Drawn) {
    this.setLevel(next);
    if (next === 'still') {
      return this.rest();
    }
    if (!this.live) {
      try {
        const { buildPrograms, Live } = await import('./live.ts');
        const { sky } = this;
        const canvas = document.createElement('canvas');
        canvas.className = 'world-canvas world-live';
        canvas.addEventListener('webglcontextlost', event => {
          event.preventDefault();
          if (this.canvas === canvas) this.fall();
        }, { once: true });
        const gl = canvas.getContext('webgl2', { antialias: false, alpha: false, depth: false, powerPreference: 'high-performance' });
        if (!gl) throw new Error('No WebGL 2');
        const programs = await buildPrograms(gl);
        // The theme or the choice of graphics changed meanwhile: that change waits behind this one and builds again.
        if (sky !== this.sky || this.level === 'still' || this.off.signal.aborted) return void gl.getExtension('WEBGL_lose_context')?.loseContext();
        const live = new Live(canvas, gl, programs, this.glass.shards, this.home, this.sky, this.colours);
        this.canvas = canvas;
        this.live = live;
        // It continues the painted picture: what is lit there is lit here from the first frame.
        this.now.set(this.want);
        this.arrange(true);
        this.host.append(canvas);
      } catch {
        return this.fall();
      }
    }
    this.isFresh = true;
    this.wake();
    // The first frame is there before the canvas fades in over the painted picture.
    requestAnimationFrame(() => requestAnimationFrame(() => this.canvas?.classList.add('world-on')));
  }
  private setLevel(next: Drawn) {
    this.level = next;
    this.host.dataset.graphics = next;
    this.rich.target = next === 'full' ? 1 : 0;
    this.scale.target = next === 'full' ? 1 : 0.5;
    if (!this.live) {
      this.rich.jump();
      this.scale.jump();
    }
    this.pace.reset();
  }
  /** No WebGL, or it crashed. The painted picture is already there. */
  private fall() {
    this.setLevel('still');
    this.rest();
  }
  private rest() {
    this.stopLive();
    this.arrange(true);
    this.repaint();
  }
  private stopLive() {
    this.live?.dispose();
    this.canvas?.remove();
    this.live = null;
    this.canvas = null;
    this.fence = null;
  }

  private wake() {
    this.touched = performance.now();
    this.awake.target = 1;
    if (this.frame || !this.live || !this.view || document.hidden) return;
    this.last = 0;
    this.frame = requestAnimationFrame(time => this.tick(time));
  }

  private tick(time: number) {
    this.frame = 0;
    const { live, view } = this;
    if (!live || !view || document.hidden) return;
    const next = () => (this.frame = requestAnimationFrame(later => this.tick(later)));
    const since = this.last ? time - this.last : 16;
    this.checkFence();
    const moving = this.isMoving();
    const pause = this.level === 'simple' ? SIMPLE_FRAME : moving ? 0 : BREATH_FRAME;
    if (this.last && since < pause - 1) return void next();
    this.last = time;
    const dt = Math.min(0.05, since / 1000);
    this.clock += dt;
    if (time - this.touched > SLEEP_AFTER) this.awake.target = 0;
    this.fire.age += dt;
    // At rest one more frame is drawn with every pixel of a normal screen: there, half of them look blurred.
    const least = moving ? 0 : Math.min(1, 1 / devicePixelRatio);
    const isLast = !moving && !this.isSharp;
    this.isSharp = !moving;
    const isNew = moving || this.isFresh || (isLast && this.scale.value < least);
    if (isNew) this.step(dt);
    for (const spring of [this.awake, this.joy, this.body, ...this.lampSpots]) spring.step(dt);
    this.joy.target = 0;
    try {
      if (isNew) {
        this.writeStates();
        live.setStates(this.states);
      }
      const size = this.lampSpots[2].value;
      const steps = 8;
      live.draw(
        {
          pose: this.pose(),
          time: this.clock,
          lamp:
            size > 4
              ? { x: this.lampSpots[0].value, y: this.lampSpots[1].value, size, body: Math.min(7, Math.max(0, this.body.value)), awake: this.awake.value, gaze: this.gaze, joy: Math.max(0, this.joy.value) }
              : null,
          rich: this.rich.value < 0.01 ? 0 : Math.min(1, this.rich.value),
          // In steps, because every new size needs new memory.
          scale: Math.max(least, Math.round(this.scale.value * steps) / steps),
          quiet: [this.quiet[0].value, this.quiet[1].value, this.quiet[2].value, this.quiet[3].value],
          isNew,
          heat: this.heat.value,
          fire: [this.fire.x, this.fire.y, this.fire.age * FIRE_SPEED * Math.exp(this.eye[2].value), this.fire.age < FIRE_LASTS ? 1 - (this.fire.age / FIRE_LASTS) ** 2 : 0],
        },
        this.screen,
      );
    } catch {
      return this.fall();
    }
    this.isFresh = false;
    if (moving) this.judge(since);
    this.drawn += 1;
    if (moving || this.awake.value > 0.01 || !this.awake.rests) next();
  }
  private isMoving() {
    const springs = [...this.spot, ...this.eye, ...this.look, ...this.shift, ...this.quiet, this.galaxy, this.rich, this.heat, this.scale, ...this.lampSpots.slice(2)];
    return this.isFresh || this.fire.age < FIRE_LASTS || springs.some(spring => !spring.rests) || this.now.some((value, i) => value !== this.want[i]);
  }
  private step(dt: number) {
    for (const spring of [...this.spot, ...this.eye, ...this.look, ...this.shift, ...this.quiet, this.galaxy, this.rich, this.heat, this.scale]) {
      spring.step(dt);
      if (spring.rests) spring.jump();
    }
    for (let i = 0; i < this.now.length; i++) {
      const [now, want] = [this.now[i]!, this.want[i]!];
      if (now === want) continue;
      // Shards arrive one after the other, not all at once.
      const speed = i % 3 === 0 ? 1.1 + 2.6 * this.home[Math.floor(i / 3) * 4 + 3]! : 5;
      const moved = now + (want - now) * (1 - Math.exp(-speed * dt));
      this.now[i] = Math.abs(want - moved) < 0.004 ? want : moved;
    }
  }

  // ---- the choice of the level, from real frames

  private checkFence() {
    const gl = this.canvas?.getContext('webgl2');
    if (!gl || !this.fence || this.level !== 'simple') return;
    const isEarly = gl.clientWaitSync(this.fence, 0, 0) !== gl.TIMEOUT_EXPIRED;
    gl.deleteSync(this.fence);
    this.fence = null;
    if (savedGraphics() === 'auto' && this.pace.simple(isEarly && performance.now() - this.last < 26) === 'up') this.setLevel('full');
  }
  private judge(since: number) {
    if (this.level === 'simple') {
      const gl = this.canvas?.getContext('webgl2');
      this.fence = gl?.fenceSync(gl.SYNC_GPU_COMMANDS_COMPLETE, 0) ?? null;
      gl?.flush();
      return;
    }
    if (this.drawn > 0 && this.pace.full(since) === 'down') {
      // Fewer pixels first. Nobody sees that while the glass moves.
      if (this.scale.target > 0.7) this.scale.target -= 0.25;
      else if (savedGraphics() === 'auto') {
        this.pace.fail();
        noteTooMuch();
        this.setLevel('simple');
      }
    }
  }
}
