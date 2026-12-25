/** Draws the glass with WebGL. Knows nothing about lessons, themes or time: it gets a pose, states and colours. */
import type { Shard } from './glass.ts';
import { BLUR_FRAGMENT, CAST_FRAGMENT, DUST_FRAGMENT, DUST_VERTEX, FINISH_FRAGMENT, GLASS_FRAGMENT, GLASS_VERTEX, SCREEN_VERTEX, SKY_FRAGMENT } from './shaders.ts';
import { CREATURE_FRAGMENT } from './creature.ts';
import { FOCUS, half, ROW, ROWS, type Pose, type Screen, type Vec } from './space.ts';

export interface Colours {
  readonly isDay: boolean;
  readonly ground: Vec;
  /** For each level: the colour that shines through its glass, and the one that its edges throw back. */
  readonly tints: readonly Vec[];
  readonly flashes: readonly Vec[];
}
export interface Lamp {
  /** In pixels. */
  readonly x: number;
  readonly y: number;
  readonly size: number;
  /** The body of the creature, from 0 to 7. */
  readonly body: number;
  readonly awake: number;
  /** Where it looks, from −1 to 1. */
  readonly gaze: readonly [number, number];
  readonly joy: number;
}
export interface Shot {
  readonly pose: Pose;
  readonly time: number;
  readonly lamp: Lamp | null;
  /** From 0, simple, to 1, full. */
  readonly rich: number;
  /** Pixels drawn for each pixel of the canvas. */
  readonly scale: number;
  /** Between the first two heights, from 0 to 1, the picture fades into the ground. From the third one on there are words, so it is darker. */
  readonly quiet: readonly [number, number, number, number];
  /** False when only the lamp has moved. */
  readonly isNew: boolean;
  /** From 0 to 1: how much of the whole formula is lit. */
  readonly heat: number;
  /** A ring of fire that runs through the glass: its middle, how far it is, how strong. */
  readonly fire: readonly [number, number, number, number];
}

const LIGHT = 384;
const DUST = 900;

interface Target {
  readonly frame: WebGLFramebuffer;
  readonly texture: WebGLTexture;
  width: number;
  height: number;
}

type ProgramName = 'glass' | 'cast' | 'sky' | 'dust' | 'blur' | 'finish' | 'creature';
const SOURCES: Readonly<Record<ProgramName, readonly [string, string]>> = {
  glass: [GLASS_VERTEX, GLASS_FRAGMENT],
  cast: [GLASS_VERTEX, CAST_FRAGMENT],
  sky: [SCREEN_VERTEX, SKY_FRAGMENT],
  dust: [DUST_VERTEX, DUST_FRAGMENT],
  blur: [SCREEN_VERTEX, BLUR_FRAGMENT],
  finish: [SCREEN_VERTEX, FINISH_FRAGMENT],
  creature: [SCREEN_VERTEX, CREATURE_FRAGMENT],
};
const LOOK_AGAIN = 40;
const pause = () => new Promise(done => setTimeout(done, LOOK_AGAIN));

/** Starts a program without asking how it went: asking makes the browser wait. */
function startProgram(gl: WebGL2RenderingContext, sources: readonly [string, string]): WebGLProgram {
  const program = gl.createProgram();
  sources.forEach((source, index) => {
    const shader = gl.createShader(index === 0 ? gl.VERTEX_SHADER : gl.FRAGMENT_SHADER)!;
    gl.shaderSource(shader, source);
    gl.compileShader(shader);
    gl.attachShader(program, shader);
  });
  gl.bindAttribLocation(program, 0, 'v');
  gl.linkProgram(program);
  return program;
}

/** Builds the shaders beside the page, which stays usable. On a weak device this takes seconds. Rejects when the device cannot do it. */
export async function buildPrograms(gl: WebGL2RenderingContext): Promise<Record<ProgramName, WebGLProgram>> {
  const parallel = gl.getExtension('KHR_parallel_shader_compile');
  const programs = {} as Record<ProgramName, WebGLProgram>; // Every name is filled in by the loop.
  for (const name of Object.keys(SOURCES) as ProgramName[]) {
    const program = (programs[name] = startProgram(gl, SOURCES[name]));
    // One after the other, so that the page gets a turn in between even where the browser cannot build beside it.
    do await pause();
    while (parallel && !gl.isContextLost() && !gl.getProgramParameter(program, parallel.COMPLETION_STATUS_KHR));
    if (!gl.getProgramParameter(program, gl.LINK_STATUS)) {
      const logs = (gl.getAttachedShaders(program) ?? []).map(shader => gl.getShaderInfoLog(shader));
      throw new Error([gl.getProgramInfoLog(program), ...logs].filter(Boolean).join('\n') || 'shader');
    }
  }
  return programs;
}

export class Live {
  private readonly places = new Map<WebGLProgram, Map<string, WebGLUniformLocation | null>>();
  private readonly mesh: { readonly array: WebGLVertexArrayObject; readonly count: number };
  private readonly empty: WebGLVertexArrayObject;
  private readonly home: WebGLTexture;
  private readonly states: WebGLTexture;
  private readonly sky: WebGLTexture;
  private readonly targets: Record<'light' | 'behind' | 'scene' | 'bloom' | 'bloom2' | 'half' | 'half2' | 'body', Target>;
  private readonly rough: { readonly frame: WebGLFramebuffer; readonly colour: WebGLRenderbuffer; readonly depth: WebGLRenderbuffer; size: string };

  /** Throws when the device cannot do it. */
  constructor(
    readonly canvas: HTMLCanvasElement,
    private readonly gl: WebGL2RenderingContext,
    private readonly programs: Record<ProgramName, WebGLProgram>,
    shards: readonly Shard[],
    home: Float32Array,
    sky: TexImageSource,
    private readonly colours: Colours,
  ) {
    this.empty = gl.createVertexArray();
    this.mesh = this.build(shards);
    this.home = this.texture(gl.NEAREST);
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA32F, ROW, ROWS, 0, gl.RGBA, gl.FLOAT, home);
    this.states = this.texture(gl.NEAREST);
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA8, ROW, ROW, 0, gl.RGBA, gl.UNSIGNED_BYTE, null);
    this.sky = this.texture(gl.LINEAR, gl.MIRRORED_REPEAT);
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA8, gl.RGBA, gl.UNSIGNED_BYTE, sky);
    const target = (): Target => ({ frame: gl.createFramebuffer(), texture: this.texture(gl.LINEAR), width: 0, height: 0 });
    this.targets = { light: target(), behind: target(), scene: target(), bloom: target(), bloom2: target(), half: target(), half2: target(), body: target() };
    this.rough = { frame: gl.createFramebuffer(), colour: gl.createRenderbuffer(), depth: gl.createRenderbuffer(), size: '' };
    if (gl.getError()) throw new Error('WebGL refused the setup');
  }

  /** For each shard: lit, near, marked, level. One byte each. */
  setStates(states: Uint8Array) {
    const { gl } = this;
    gl.bindTexture(gl.TEXTURE_2D, this.states);
    gl.texSubImage2D(gl.TEXTURE_2D, 0, 0, 0, ROW, ROW, gl.RGBA, gl.UNSIGNED_BYTE, states);
  }

  dispose() {
    this.gl.getExtension('WEBGL_lose_context')?.loseContext();
  }

  draw(shot: Shot, screen: Screen) {
    const { gl, targets, canvas, colours } = this;
    const pixels = Math.min(devicePixelRatio, 2);
    const [width, height] = [Math.round(screen.width * pixels), Math.round(screen.height * pixels)];
    let isNew = shot.isNew;
    if (canvas.width !== width || canvas.height !== height) {
      canvas.width = width;
      canvas.height = height;
      isNew = true;
    }
    const lamp: Vec = this.lampAt(shot, screen);
    if (isNew) this.world(shot, screen, lamp, Math.round(width * shot.scale), Math.round(height * shot.scale));
    // The creature has a small picture of its own. While it only breathes, nothing else is drawn again.
    if (shot.lamp) {
      const size = shot.rich > 0.5 ? 288 : 160;
      this.resize(targets.body, size, size);
      gl.bindFramebuffer(gl.FRAMEBUFFER, targets.body.frame);
      gl.viewport(0, 0, size, size);
      gl.disable(gl.BLEND);
      const p = this.use('creature');
      gl.uniform1f(this.at(p, 'T'), shot.time);
      gl.uniform1f(this.at(p, 'L'), shot.lamp.body);
      gl.uniform1f(this.at(p, 'J'), shot.lamp.joy);
      gl.uniform1f(this.at(p, 'AWAKE'), shot.lamp.awake);
      gl.uniform1f(this.at(p, 'DAY'), colours.isDay ? 1 : 0);
      gl.uniform1i(this.at(p, 'STEPS'), shot.rich > 0.5 ? 56 : 36);
      gl.uniform2f(this.at(p, 'E'), shot.lamp.gaze[0], shot.lamp.gaze[1]);
      gl.uniform2f(this.at(p, 'R'), size, size);
      const level = Math.min(7, Math.floor(shot.lamp.body));
      gl.uniform3fv(this.at(p, 'G'), colours.tints[level]!.map((v, i) => v + (colours.tints[Math.min(7, level + 1)]![i]! - v) * (shot.lamp!.body - level)));
      gl.uniform3fv(this.at(p, 'F'), colours.flashes[level]!);
      gl.drawArrays(gl.TRIANGLES, 0, 3);
    }
    gl.bindFramebuffer(gl.FRAMEBUFFER, null);
    gl.viewport(0, 0, width, height);
    gl.disable(gl.BLEND);
    const p = this.use('finish');
    this.bind(p, 'SCENE', targets.scene.texture, 0);
    this.bind(p, 'BLOOM', targets.bloom.texture, 1);
    this.bind(p, 'BLOOM2', targets.bloom2.texture, 2);
    this.bind(p, 'BODY', targets.body.texture, 3);
    gl.uniform2f(this.at(p, 'R'), width, height);
    gl.uniform4fv(this.at(p, 'QUIET'), shot.quiet);
    gl.uniform3fv(this.at(p, 'GROUND'), colours.ground);
    gl.uniform1f(this.at(p, 'DAY'), colours.isDay ? 1 : 0);
    gl.uniform1f(this.at(p, 'RICH'), shot.rich);
    gl.uniform1f(this.at(p, 'HEAT'), shot.heat);
    gl.uniform4f(
      this.at(p, 'SPOT'),
      shot.lamp ? shot.lamp.x * pixels : -9999,
      shot.lamp ? height - shot.lamp.y * pixels : -9999,
      (shot.lamp?.size ?? 1) * pixels,
      shot.lamp ? 1 : 0,
    );
    gl.drawArrays(gl.TRIANGLES, 0, 3);
  }

  /** The place of the lamp in space: in front of the glass, seen where the button is. */
  private lampAt({ lamp, pose: { spot, shift } }: Shot, screen: Screen): Vec {
    const unit = half(screen);
    const z = 0.42 * spot[2];
    const [x, y] = lamp ? [(lamp.x - screen.width / 2) / unit, (screen.height / 2 - lamp.y) / unit] : [-0.45, 0.9];
    const reach = (spot[2] - z) / FOCUS;
    // By day it is the sun, high on the left, whatever the creature does.
    return this.colours.isDay ? [spot[0] - 0.62 * spot[2], spot[1] + 0.95 * spot[2], 1.9 * spot[2]] : [spot[0] + (x - shift[0]) * reach, spot[1] + (y - shift[1]) * reach, z];
  }

  private world(shot: Shot, screen: Screen, lamp: Vec, width: number, height: number) {
    const { gl, targets, colours } = this;
    const { pose, rich } = shot;
    const day = colours.isDay ? 1 : 0;
    const unit = half(screen);
    const common = (p: WebGLProgram, w: number, h: number) => {
      gl.uniform3fv(this.at(p, 'A'), pose.spot);
      gl.uniform3fv(this.at(p, 'C'), pose.eye);
      gl.uniform4f(this.at(p, 'VIEW'), pose.shift[0], pose.shift[1], FOCUS, 0);
      gl.uniform2f(this.at(p, 'U'), (2 * unit) / screen.width, (2 * unit) / screen.height);
      gl.uniform2f(this.at(p, 'R'), w, h);
      gl.uniform1f(this.at(p, 'DAY'), day);
      gl.uniform1f(this.at(p, 'T'), shot.time);
      gl.uniform1f(this.at(p, 'GALAXY'), pose.galaxy);
      gl.uniform1f(this.at(p, 'HEAT'), shot.heat);
      gl.uniform1f(this.at(p, 'STORM'), pose.storm);
      gl.uniform3fv(this.at(p, 'LAMP'), lamp);
      gl.uniform3fv(this.at(p, 'TINT'), colours.tints.flat());
      gl.uniform3fv(this.at(p, 'FLASH'), colours.flashes.flat());
    };
    const shards = (p: WebGLProgram) => {
      this.bind(p, 'HOME', this.home, 0);
      this.bind(p, 'STATE', this.states, 1);
      gl.bindVertexArray(this.mesh.array);
      gl.drawElements(gl.TRIANGLES, this.mesh.count, gl.UNSIGNED_INT, 0);
      gl.bindVertexArray(this.empty);
    };

    // 1. The colour that the glass throws on what lies behind it.
    const tall = Math.round((LIGHT * height) / width);
    const wide = Math.max(8, Math.round(rich > 0 ? LIGHT : LIGHT / 2));
    this.resize(targets.light, wide, Math.max(8, Math.round((tall * wide) / LIGHT)), true);
    gl.bindFramebuffer(gl.FRAMEBUFFER, targets.light.frame);
    gl.viewport(0, 0, targets.light.width, targets.light.height);
    gl.clearColor(day, day, day, 1);
    gl.clear(gl.COLOR_BUFFER_BIT);
    gl.enable(gl.BLEND);
    if (day) gl.blendFunc(gl.ZERO, gl.SRC_COLOR);
    else gl.blendFunc(gl.ONE, gl.ONE);
    let p = this.use('cast');
    common(p, targets.light.width, targets.light.height);
    gl.uniform1f(this.at(p, 'WALL'), (day ? -0.24 + 0.15 * Math.min(1, pose.spot[2] / 1.4) : -0.75) * pose.spot[2]);
    gl.uniform1f(this.at(p, 'CAST'), 1);
    shards(p);
    gl.disable(gl.BLEND);
    gl.bindTexture(gl.TEXTURE_2D, targets.light.texture);
    gl.generateMipmap(gl.TEXTURE_2D);

    const sky = (w: number, h: number) => {
      const p = this.use('sky');
      common(p, w, h);
      gl.uniform2f(this.at(p, 'QUIET'), shot.quiet[0], shot.quiet[1]);
      this.bind(p, 'SKY', this.sky, 0);
      this.bind(p, 'LIGHT', targets.light.texture, 1);
      gl.drawArrays(gl.TRIANGLES, 0, 3);
    };
    // 2. What is seen through the glass.
    this.resize(targets.behind, Math.max(8, width >> 1), Math.max(8, height >> 1));
    gl.bindFramebuffer(gl.FRAMEBUFFER, targets.behind.frame);
    gl.viewport(0, 0, targets.behind.width, targets.behind.height);
    sky(targets.behind.width, targets.behind.height);

    // 3. Sky, dust and glass, with smooth edges.
    const samples = Math.min(4, gl.getParameter(gl.MAX_SAMPLES) as number);
    this.resize(targets.scene, width, height);
    gl.bindFramebuffer(gl.FRAMEBUFFER, this.rough.frame);
    if (this.rough.size !== `${width}x${height}`) {
      this.rough.size = `${width}x${height}`;
      gl.bindRenderbuffer(gl.RENDERBUFFER, this.rough.colour);
      gl.renderbufferStorageMultisample(gl.RENDERBUFFER, samples, gl.RGBA8, width, height);
      gl.framebufferRenderbuffer(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.RENDERBUFFER, this.rough.colour);
      gl.bindRenderbuffer(gl.RENDERBUFFER, this.rough.depth);
      gl.renderbufferStorageMultisample(gl.RENDERBUFFER, samples, gl.DEPTH_COMPONENT24, width, height);
      gl.framebufferRenderbuffer(gl.FRAMEBUFFER, gl.DEPTH_ATTACHMENT, gl.RENDERBUFFER, this.rough.depth);
      if (gl.checkFramebufferStatus(gl.FRAMEBUFFER) !== gl.FRAMEBUFFER_COMPLETE) throw new Error('WebGL refused the picture');
    }
    gl.viewport(0, 0, width, height);
    gl.clear(gl.DEPTH_BUFFER_BIT);
    sky(width, height);
    gl.enable(gl.DEPTH_TEST);
    p = this.use('glass');
    common(p, width, height);
    gl.uniform1f(this.at(p, 'CAST'), 0);
    gl.uniform1f(this.at(p, 'RICH'), rich);
    gl.uniform4fv(this.at(p, 'FIRE'), shot.fire);
    gl.uniform4fv(this.at(p, 'QUIET'), shot.quiet);
    this.bind(p, 'BEHIND', targets.behind.texture, 2);
    shards(p);
    gl.depthMask(false);
    gl.enable(gl.BLEND);
    gl.blendFunc(gl.ONE, gl.ONE);
    p = this.use('dust');
    common(p, width, height);
    gl.uniform1f(this.at(p, 'SIZE'), 2 * unit * (width / screen.width));
    gl.drawArrays(gl.POINTS, 0, rich > 0 ? DUST : DUST / 3);
    gl.disable(gl.BLEND);
    gl.depthMask(true);
    gl.disable(gl.DEPTH_TEST);
    gl.bindFramebuffer(gl.READ_FRAMEBUFFER, this.rough.frame);
    gl.bindFramebuffer(gl.DRAW_FRAMEBUFFER, targets.scene.frame);
    gl.blitFramebuffer(0, 0, width, height, 0, 0, width, height, gl.COLOR_BUFFER_BIT, gl.NEAREST);

    // 4. What burns has a glow around it.
    if (rich > 0 && !day) {
      const blur = (from: Target, to: Target, w: number, h: number, dx: number, dy: number, cut: number) => {
        this.resize(to, w, h, to === targets.bloom);
        gl.bindFramebuffer(gl.FRAMEBUFFER, to.frame);
        gl.viewport(0, 0, w, h);
        const p = this.use('blur');
        this.bind(p, 'FROM', from.texture, 0);
        gl.uniform2f(this.at(p, 'R'), w, h);
        gl.uniform2f(this.at(p, 'D'), dx / w, dy / h);
        gl.uniform1f(this.at(p, 'CUT'), cut);
        gl.drawArrays(gl.TRIANGLES, 0, 3);
      };
      const [w, h] = [Math.max(8, Math.round(screen.width / 3)), Math.max(8, Math.round(screen.height / 3))];
      blur(targets.scene, targets.half, w, h, 1.2, 0, 0.55);
      blur(targets.half, targets.bloom, w, h, 0, 1.2, 0);
      // The next picture is four times smaller. Without smaller copies in between it would skip pixels, and a grid would be seen.
      gl.bindTexture(gl.TEXTURE_2D, targets.bloom.texture);
      gl.generateMipmap(gl.TEXTURE_2D);
      blur(targets.bloom, targets.half2, w >> 2, h >> 2, 1.4, 0, 0);
      blur(targets.half2, targets.bloom2, w >> 2, h >> 2, 0, 1.4, 0);
    }
  }

  /** A shard is a face, a slanted rim around it, and walls that go back. That is what makes it thick. */
  private build(shards: readonly Shard[]) {
    const { gl } = this;
    const points: number[] = [];
    const corners: number[] = [];
    let first = 0;
    shards.forEach(({ corners: own }, id) => {
      const n = own.length / 2;
      const size = Math.sqrt(own.reduce((sum, v) => sum + v * v, 0) / n);
      const ring = (scale: number, z: number) => {
        for (let i = 0; i < n; i++) points.push(own[i * 2]! * scale * 12000, own[i * 2 + 1]! * scale * 12000, z * size * 12000, id);
      };
      ring(0.8, 0.2);
      ring(0.965, 0);
      ring(0.9, -0.42);
      for (let i = 0; i < n; i++) {
        const j = (i + 1) % n;
        // The front, and the back: a piece that has turned away would be an open shell without it.
        if (i > 1) for (const side of [first, first + 2 * n]) corners.push(side, side + i - 1, side + i);
        for (const base of [0, n]) corners.push(first + base + i, first + base + n + i, first + base + j, first + base + j, first + base + n + i, first + base + n + j);
      }
      first += n * 3;
    });
    const array = gl.createVertexArray();
    gl.bindVertexArray(array);
    gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
    gl.bufferData(gl.ARRAY_BUFFER, Int16Array.from(points.map(Math.round)), gl.STATIC_DRAW);
    for (const name of ['glass', 'cast'] as const) {
      const at = gl.getAttribLocation(this.programs[name], 'v');
      gl.enableVertexAttribArray(at);
      gl.vertexAttribPointer(at, 4, gl.SHORT, false, 0, 0);
    }
    gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, gl.createBuffer());
    gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, Uint32Array.from(corners), gl.STATIC_DRAW);
    gl.bindVertexArray(this.empty);
    return { array, count: corners.length };
  }

  private use(name: ProgramName) {
    this.gl.useProgram(this.programs[name]);
    this.gl.bindVertexArray(this.empty);
    return this.programs[name];
  }
  private at(program: WebGLProgram, name: string) {
    let own = this.places.get(program);
    if (!own) this.places.set(program, (own = new Map()));
    if (!own.has(name)) own.set(name, this.gl.getUniformLocation(program, name));
    return own.get(name)!;
  }
  private bind(program: WebGLProgram, name: string, texture: WebGLTexture, unit: number) {
    const { gl } = this;
    gl.activeTexture(gl.TEXTURE0 + unit);
    gl.bindTexture(gl.TEXTURE_2D, texture);
    gl.uniform1i(this.at(program, name), unit);
    gl.activeTexture(gl.TEXTURE0);
  }
  private texture(filter: number, wrap: number = this.gl.CLAMP_TO_EDGE) {
    const { gl } = this;
    const texture = gl.createTexture();
    gl.bindTexture(gl.TEXTURE_2D, texture);
    for (const name of [gl.TEXTURE_MIN_FILTER, gl.TEXTURE_MAG_FILTER]) gl.texParameteri(gl.TEXTURE_2D, name, filter);
    for (const name of [gl.TEXTURE_WRAP_S, gl.TEXTURE_WRAP_T]) gl.texParameteri(gl.TEXTURE_2D, name, wrap);
    return texture;
  }
  private resize(target: Target, width: number, height: number, hasLevels = false) {
    if (target.width === width && target.height === height) return;
    const { gl } = this;
    target.width = width;
    target.height = height;
    gl.bindTexture(gl.TEXTURE_2D, target.texture);
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA8, width, height, 0, gl.RGBA, gl.UNSIGNED_BYTE, null);
    if (hasLevels) gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR);
    gl.bindFramebuffer(gl.FRAMEBUFFER, target.frame);
    gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, target.texture, 0);
  }
}
