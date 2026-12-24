/** Small helpers that every world shares. They know nothing about how a world looks. */
export type Moment = 'today' | 'level' | 'lesson';
export interface World {
  /** Moves to a moment. A world may animate from the one before. */
  show(moment: Moment): void;
  destroy(): void;
}
export type MakeWorld = (stage: HTMLElement, go: (moment: Moment) => void) => World;

export const still = () => matchMedia('(prefers-reduced-motion: reduce)').matches || location.search.includes('still');

type Attributes = Readonly<Record<string, string | number | boolean | ((event: Event) => void)>>;
export function el<K extends keyof HTMLElementTagNameMap>(tag: K, attributes: Attributes = {}, ...children: (Node | string)[]): HTMLElementTagNameMap[K] {
  const node = document.createElement(tag);
  for (const [name, value] of Object.entries(attributes)) {
    if (typeof value === 'function') node.addEventListener(name.slice(2), value);
    else if (value !== false) node.setAttribute(name, value === true ? '' : String(value));
  }
  node.append(...children);
  return node;
}

/** One stylesheet for one world, gone when the world goes. */
export function style(css: string): () => void {
  const sheet = el('style', {}, css);
  document.head.append(sheet);
  return () => sheet.remove();
}

export const clamp = (x: number, low = 0, high = 1) => Math.min(high, Math.max(low, x));
export const mix = (a: number, b: number, t: number) => a + (b - a) * t;
export const ease = (t: number) => (t < 0.5 ? 4 * t ** 3 : 1 - (-2 * t + 2) ** 3 / 2);
export const smooth = (a: number, b: number, x: number) => { const t = clamp((x - a) / (b - a)); return t * t * (3 - 2 * t); };
/** The same numbers every time. */
export function random(seed = 1) {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

/** A critically damped spring: one physics for everything that moves. */
export class Spring {
  value: number;
  speed = 0;
  constructor(public target: number, public stiffness = 120) { this.value = target; }
  step(dt: number): number {
    if (still()) return (this.value = this.target);
    const c = 2 * Math.sqrt(this.stiffness);
    for (let left = dt; left > 0; left -= 1 / 240) {
      const h = Math.min(left, 1 / 240);
      this.speed += (this.stiffness * (this.target - this.value) - c * this.speed) * h;
      this.value += this.speed * h;
    }
    return this.value;
  }
}

/** Calls back on every frame while the page is visible. Frame times are kept for `window.frames`. */
export function loop(draw: (dt: number, time: number) => void): () => void {
  let last = performance.now();
  let time = 0;
  let id = 0;
  const times: number[] = ((window as unknown as { frames_: number[] }).frames_ = []);
  const tick = (now: number) => {
    const dt = Math.min(location.search.includes('fast') ? 0.4 : 0.05, (now - last) / 1000);
    times.push(now - last);
    if (times.length > 600) times.shift();
    last = now;
    time += dt;
    draw(dt, time);
    id = requestAnimationFrame(tick);
  };
  id = requestAnimationFrame(tick);
  return () => cancelAnimationFrame(id);
}

/** A shader that fills its canvas. Draws in fewer pixels when frames get slow. */
export class Shader {
  readonly gl: WebGL2RenderingContext;
  readonly canvas: HTMLCanvasElement;
  readonly program: WebGLProgram;
  private readonly places = new Map<string, WebGLUniformLocation | null>();
  private slow = 0;
  scale: number;
  constructor(parent: HTMLElement, fragment: string, options: { scale?: number; alpha?: boolean } = {}) {
    this.canvas = el('canvas', { class: 'fill', 'aria-hidden': 'true' });
    parent.prepend(this.canvas);
    this.gl = this.canvas.getContext('webgl2', { antialias: false, alpha: options.alpha ?? false, powerPreference: 'high-performance' })!;
    this.scale = location.search.includes('fast') ? 0.7 : Math.min(devicePixelRatio, options.scale ?? 2);
    const { gl } = this;
    const compile = (type: number, source: string) => {
      const shader = gl.createShader(type)!;
      gl.shaderSource(shader, `#version 300 es\nprecision highp float;\n${source}`);
      gl.compileShader(shader);
      if (!gl.getShaderParameter(shader, gl.COMPILE_STATUS)) throw new Error(gl.getShaderInfoLog(shader) ?? 'shader');
      return shader;
    };
    this.program = gl.createProgram();
    gl.attachShader(this.program, compile(gl.VERTEX_SHADER, 'in vec2 a;void main(){gl_Position=vec4(a,0.,1.);}'));
    gl.attachShader(this.program, compile(gl.FRAGMENT_SHADER, `out vec4 o;uniform vec2 R;uniform float T;\n${fragment}`));
    gl.linkProgram(this.program);
    if (!gl.getProgramParameter(this.program, gl.LINK_STATUS)) throw new Error(gl.getProgramInfoLog(this.program) ?? 'link');
    gl.useProgram(this.program);
    gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
    const a = gl.getAttribLocation(this.program, 'a');
    gl.enableVertexAttribArray(a);
    gl.vertexAttribPointer(a, 2, gl.FLOAT, false, 0, 0);
  }
  private at(name: string) {
    if (!this.places.has(name)) this.places.set(name, this.gl.getUniformLocation(this.program, name));
    return this.places.get(name)!;
  }
  set(name: string, ...values: number[]) {
    (this.gl[`uniform${values.length}f` as 'uniform1f'] as (place: WebGLUniformLocation | null, ...values: number[]) => void).call(this.gl, this.at(name), ...values);
  }
  /** RGBA bytes, or a canvas. */
  texture(unit: number, name: string, source: Uint8Array | HTMLCanvasElement, width = 0, height = 0, smooth = false) {
    const { gl } = this;
    gl.activeTexture(gl.TEXTURE0 + unit);
    gl.bindTexture(gl.TEXTURE_2D, gl.createTexture());
    if (source instanceof Uint8Array) gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, width, height, 0, gl.RGBA, gl.UNSIGNED_BYTE, source);
    else gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, source);
    const filter = smooth ? gl.LINEAR : gl.NEAREST;
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, filter);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, filter);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
    gl.uniform1i(this.at(name), unit);
  }
  draw(dt: number, time: number) {
    this.slow = dt > 0.022 ? this.slow + 1 : Math.max(0, this.slow - 0.5);
    if (this.slow > 20 && this.scale > 0.75) { this.scale *= 0.85; this.slow = 0; }
    const { gl, canvas } = this;
    const width = Math.round(canvas.clientWidth * this.scale);
    const height = Math.round(canvas.clientHeight * this.scale);
    if (canvas.width !== width || canvas.height !== height) { canvas.width = width; canvas.height = height; }
    gl.viewport(0, 0, width, height);
    this.set('R', width, height);
    this.set('T', still() ? 2 : time);
    gl.drawArrays(gl.TRIANGLES, 0, 3);
  }
}

/** Digits to tap. `onEnter` gets the number. Looks come from the world: `.keys`, `.key`. */
export function keypad(onChange: (text: string) => void, onEnter: (value: number) => void): HTMLElement {
  let text = '';
  const change = (next: string) => onChange((text = next.slice(0, 3)));
  const key = (label: string, action: () => void, name = label) => el('button', { type: 'button', class: 'key', 'aria-label': name, onclick: action }, label);
  return el('div', { class: 'keys', role: 'group', 'aria-label': 'Number keys' },
    ...[...'1234567890'].map(digit => key(digit, () => change(text + digit))),
    key('⌫', () => change(text.slice(0, -1)), 'Delete the last digit'),
    key('Check', () => { if (text) onEnter(Number(text)); }),
  );
}
