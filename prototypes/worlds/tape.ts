/**
 * TAPE. One idea: a formula bends the number line.
 * The course is one steel tape, 178 lessons long, one mark for each. In every level it takes the shape of a function of that level, without stretching:
 * straight, parabola, unit circle, bell, sine, damped wave, sigmoid, spiral. Unbent, it hangs down as the list of all lessons.
 */
import { DONE, goalLeft, judge, lessons, level, levels, next, U, V } from '../shared/content.ts';
import { clamp, ease, el, loop, Spring, still, style, type MakeWorld, type Moment } from '../shared/kit.ts';

type V3 = readonly [number, number, number];
type RGB = readonly [number, number, number];
const hex = (s: string) => [1, 3, 5].map(at => parseInt(s.slice(at, at + 2), 16) / 255) as unknown as RGB;
const THEMES = { light: { sky: '#c4b0ff', ink: '#160c2e', shade: hex('#9c84e8'), far: hex('#c4b0ff') }, dark: { sky: '#24104f', ink: '#fff6d6', shade: hex('#160733'), far: hex('#24104f') } };
const YELLOW = hex('#ffcf0d'), PALE = hex('#fff7e0'), RED = hex('#e8232f'), BLUE = hex('#1747d1');

const sub = (a: V3, b: V3): V3 => [a[0] - b[0], a[1] - b[1], a[2] - b[2]], dot3 = (a: V3, b: V3) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
const cross = (a: V3, b: V3): V3 => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]], unit = (a: V3): V3 => { const l = Math.hypot(...a) || 1; return [a[0] / l, a[1] / l, a[2] / l]; };

// ---- the shape of the tape --------------------------------------------------------------------------------------
const PER = 10, N = lessons.length * PER; // points for each mark
/** The slope of the tape at every point: the graph of one function per level, walked with constant speed so that no mark is ever stretched. */
const slope = (() => {
  const turn = new Float32Array(N + 1); let at = 0;
  for (const { index, lessons: own } of levels) {
    const long = own.length; let x = 0;
    for (let i = 0; i < long * PER; i++) {
      const s = i / PER, t = s / long; let a = 0; const go = (d: number) => { a = Math.atan(d); x += Math.cos(a) / PER; };
      switch (index) {
        case 1: go(0.24 * (x - long * 0.36)); break; // y = 0.12 x²
        case 2: a = 6.28318 * t; break; // the unit circle, once round
        case 3: { const z = (x - 8.5) / 2.6; go((-z * 9 * Math.exp((-z * z) / 2)) / 2.6); break; } // the bell
        case 4: go(1.9 * Math.cos(x * 0.95)); break; // a wave, whose slope is a wave
        case 5: go(-Math.exp(-x * 0.16) * (1.1 * Math.cos(x * 1.1) + 1.7 * Math.sin(x * 1.1))); break; // steps that settle in a valley
        case 6: { const e = 1 / (1 + Math.exp(-(x - 10) * 0.62)); go(e * (1 - e) * 11); break; } // the sigmoid
        case 7: a = 12.5664 * t * t; break; // a spiral that opens
        default: a = 0;
      }
      turn[at++] = a;
    }
    if (index === 2) for (let i = at; i <= N; i++) turn[i] = 0;
  }
  // The joints are rounded over one and a half marks. Full turns are kept apart, so that nothing unwinds.
  const flat = Float32Array.from(turn); const out = new Float32Array(N + 1); const w = 14; let base = 0; for (let i = 1; i <= N; i++) { const d = turn[i]! - turn[i - 1]!; if (d < -5) base += 6.28318; flat[i] = turn[i]! + base; }
  for (let i = 0; i <= N; i++) { let sum = 0, all = 0; for (let d = -w; d <= w; d++) { const k = 1 - Math.abs(d) / (w + 1); sum += flat[Math.max(0, Math.min(N, i + d))]! * k; all += k; } out[i] = sum / all; }
  return out;
})();
/** Each later level crosses the view, one behind the other, so that its curve can be seen from the side. */
const yaw = (s: number) => { let way = 0.12; levels.slice(3).forEach(({ lessons: own }, i) => { const t = clamp((s - own[0]!.index + 3.5) / 7); way += ((i % 2 ? 1.3 : -1.3) - (i ? (i % 2 ? -1.3 : 1.3) : 0.12)) * t * t * (3 - 2 * t); }); return way; };
const spine = new Float32Array((N + 1) * 3), frames = new Float32Array((N + 1) * 9);
/** Bends the tape: 0 is straight, 1 is the whole journey. Its zero stays where the learner is. */
function bend(amount: number) {
  const put = (i: number, p: V3) => spine.set(p, i * 3), here = DONE * PER;
  const step = (i: number): V3 => { const a = slope[i]! * amount, b = yaw(i / PER) * amount; return [(Math.cos(a) * Math.sin(b) + 0.10 * Math.abs(Math.sin(a)) * amount) / PER, Math.sin(a) / PER, (-Math.cos(a) * Math.cos(b)) / PER]; };
  let p: V3 = [0, 0, 0]; put(here, p); for (let i = here; i < N; i++) { const d = step(i); p = [p[0] + d[0], p[1] + d[1], p[2] + d[2]]; put(i + 1, p); }
  p = [0, 0, 0]; for (let i = here - 1; i >= 0; i--) { const d = step(i); p = [p[0] - d[0], p[1] - d[1], p[2] - d[2]]; put(i, p); }
  for (let i = 0; i <= N; i++) { const a = slope[i]! * amount, b = yaw(i / PER) * amount, along: V3 = [Math.cos(a) * Math.sin(b), Math.sin(a), -Math.cos(a) * Math.cos(b)], side: V3 = [Math.cos(b), 0, Math.sin(b)]; frames.set([...along, ...side, ...cross(side, along)], i * 9); }
}

const VERT = `#version 300 es
in vec3 p; in vec3 n; in vec4 t; in vec3 c; uniform mat4 M; uniform float G, FLOOR; out vec3 vn, vp, vc; out vec4 vt;
void main(){ vec3 q=p; if(G>.5){ q=vec3(p.x+(p.y-FLOOR)*.35,FLOOR,p.z+(p.y-FLOOR)*.15); } vp=q; vn=n; vt=t; vc=c; gl_Position=M*vec4(q,1.); }`;
const FRAG = `#version 300 es
precision highp float; in vec3 vn, vp, vc; in vec4 vt; uniform sampler2D A; uniform vec3 E, SKY, SH; uniform float G, FOG, FLIP; out vec4 o;
void main(){ float d=length(vp-E), fog=1.-exp(-pow(d*FOG,1.7)); if(G>.5){ float e=smoothstep(1.,.7,abs(vt.y)); o=vec4(mix(SH,SKY,clamp(fog*1.15,0.,1.)),.75*e*(1.-fog)); return; }
 vec3 n=normalize(vn), v=normalize(E-vp); bool front=dot(n,v)>0.; if(!front) n=-n; vec3 l=normalize(vec3(-.45,.85,.5)); float df=max(dot(n,l),0.);
 // a steel tape is hollow across its width
 vec3 c=vc; vec3 h=normalize(l+v); float sp=pow(max(dot(normalize(n+vec3(vt.y*.35,0.,0.)),h),0.),42.);
 if(front){ vec2 at=vt.xz; if(FLIP>.5){ vec2 cells=vec2(16.,14.), k=floor(at*cells), q=fract(at*cells); at=(k+1.-q)/cells; } vec4 ink=texture(A,at); c=mix(c,ink.rgb,ink.a*vt.w); float edge=smoothstep(.925,.94,abs(vt.y))*(1.-smoothstep(.96,.975,abs(vt.y))); c=mix(c,vec3(.08,.05,.13),edge*vt.w); }
 else { c=mix(vec3(.62,.60,.70),c,vt.w>.5?.18:.8); sp*=1.6; }
 c*=.60+.52*df; c+=sp*.55; c*=.90+.10*smoothstep(1.,.75,abs(vt.y)); o=vec4(mix(c,SKY,fog),1.); }`;

export const make: MakeWorld = (stage, go) => {
  const dark = document.documentElement.dataset.theme === 'night', theme = dark ? THEMES.dark : THEMES.light;
  const off = style(`
  .tap{position:absolute;inset:0;background:${theme.sky};color:${theme.ink};font:500 18px/1.35 Hanken,sans-serif;overflow:hidden;touch-action:none;user-select:none}
  .tap canvas{position:absolute;inset:0;width:100%;height:100%}
  .tap .in{position:absolute;opacity:0;visibility:hidden;transition:opacity .3s,visibility .3s}.tap[data-at=today] .t,.tap[data-at=level] .l,.tap[data-at=lesson] .s{opacity:1;visibility:visible;transition-delay:.5s}
  .tap h1{font:900 58px/.88 Shoulders,sans-serif;letter-spacing:-.005em;text-wrap:balance}
  .tap .tag{background:#e8232f;color:#fff;font:800 22px/1 Shoulders;letter-spacing:.02em;min-height:60px;padding:0 22px 0 18px;transform:translate(0,-50%);clip-path:polygon(0 50%,14px 0,100% 0,100% 100%,14px 100%);padding-left:28px;padding-right:14px;white-space:nowrap}
  .tap .tag:focus-visible{outline:3px solid #fff;outline-offset:-9px}.tap .link{font:800 19px/1.1 Shoulders;letter-spacing:.02em;min-height:44px;text-decoration:underline;text-underline-offset:4px;text-decoration-thickness:2px}
  .tap .row{left:0;right:0;padding-left:22px;min-height:44px;text-align:left;font:500 17px/1.15 Hanken;transform:translateY(-50%);padding-right:96px}.tap .row.now{font-weight:800}
  .tap .unit{left:22px;right:92px;pointer-events:none}.tap .unit b{display:block;font:900 23px/1 Shoulders;white-space:nowrap}.tap .unit span{font:500 15px/1.2 Hanken}
  .tap .mark{font:800 18px/1 Shoulders;transform:translate(-50%,-50%)}.tap .hook{font:900 30px/50px Shoulders;min-width:54px;text-align:center;background:#e8232f;color:#fff;transform:translateX(-50%);pointer-events:none}.tap .hook::before{content:'';position:absolute;left:50%;top:-22px;margin-left:-4px;width:8px;height:23px;background:#e8232f}
  .tap .x{right:6px;top:10px;width:48px;height:48px;font-size:28px}
  .tap input[type=range]{appearance:none;background:none;margin:0;height:120px;cursor:grab}.tap input[type=range]::-webkit-slider-thumb{appearance:none;width:44px;height:120px;background:none}.tap input[type=range]:focus-visible{outline:3px solid ${theme.ink}}
  .tap .check{left:20px;right:20px;bottom:20px;height:58px;background:${theme.ink};color:${theme.sky};font:800 22px Shoulders;letter-spacing:.02em}.tap .check:disabled{background:none;color:${theme.ink};border:2px solid ${theme.ink}}
  @media (max-height:640px){.tap h1{font-size:46px}.tap .s p,.tap p{font-size:16px}.tap .check{height:48px;bottom:14px}.tap .hook{line-height:40px;font-size:26px}}
  @media (max-width:360px){.tap .unit b{font-size:18px}}
  .tap[data-was=right] .help{display:none}.tap[data-was=right] .check{background:#e8232f;color:#fff}
  .tap b.r{color:${dark ? '#ff8b8b' : '#8f0014'}}.tap b.b{color:${dark ? '#9dbaff' : '#0b36b8'}}`);

  // ---- what is printed on it -------------------------------------------------------------------------------------
  const CELL = 128, COLS = 16, HIGH = 192, sheet = el('canvas', { width: CELL * COLS, height: HIGH * 14 });
  function print() {
    const c = sheet.getContext('2d')!; c.clearRect(0, 0, sheet.width, sheet.height); c.fillStyle = '#160c22'; c.textAlign = 'center'; c.textBaseline = 'middle';
    const ticks = (x: number, y: number) => { for (let i = 0; i < 10; i++) { const long = i === 0 ? 40 : i === 5 ? 27 : 16, at = x + (i * CELL) / 10; c.fillRect(at - (i ? 1.5 : 3), y + 8, i ? 3 : 6, long); c.fillRect(at - (i ? 1.5 : 3), y + HIGH - 8 - long, i ? 3 : 6, long); } };
    // Lessons: the number stands upright for somebody who walks along the tape.
    for (let n = 0; n < 192; n++) { const x = (n % COLS) * CELL, y = Math.floor(n / COLS) * HIGH; ticks(x, y); if (n < lessons.length) { c.save(); c.translate(x + CELL / 2 + 4, y + HIGH / 2); c.rotate(Math.PI / 2); c.font = '900 76px Shoulders'; c.fillText(String(n + 1), 0, 4); c.restore(); } }
    // The ruler of the question, from −4 on, one number at every fifth mark.
    for (let n = 0; n < 32; n++) { const x = (n % COLS) * CELL, y = (12 + Math.floor(n / COLS)) * HIGH; c.fillRect(x - 5, y + 8, 10, (n - 4) % 5 ? 46 : 84); if (n) c.fillRect(x + CELL - 5, y + 8, 5, (n - 3) % 5 ? 46 : 84); }
  }

  // ---- words -----------------------------------------------------------------------------------------------------
  let guess = 0, was: '' | 'right' | 'wrong' = '', jump = 0, pan = 0, moment: Moment = 'today';
  const say = el('p', { role: 'status' }), ask = `A step of <b class="r">3</b>, <b class="r">1</b> time. A step of <b class="b">2</b>, <b class="b">5</b> times. Pull the tape out to where you will stand.`;
  const tell = (html: string) => { say.innerHTML = html; };
  const slider = el('input', { type: 'range', class: 'in s', min: -2, max: 18, step: 1, value: 0, 'aria-label': 'How far the tape is pulled out', oninput: () => { guess = Number(slider.value); if (was) { was = ''; jump = 0; root.dataset.was = ''; tell(ask); check.textContent = 'Walk it'; } check.removeAttribute('disabled'); } });
  const check = el('button', { class: 'in s check', onclick: () => {
    if (was === 'right') return go('level');
    const { right, text, hint } = judge(guess); was = right ? 'right' : 'wrong'; root.dataset.was = was; jump = 0.001;
    tell(right ? `<b>That’s right.</b> ${text}` : `<b>Not yet.</b> ${text} ${hint}${guess === 17 ? '' : ' The first two steps are there. Go on from them.'}`); check.textContent = right ? 'Next' : 'Walk it';
    if (!right) check.setAttribute('disabled', '');
  } }, 'Walk it');
  const help = el('button', { class: 'in s link help', style: 'left:20px;top:12px', onclick: () => { if (was === 'right') return; was = 'wrong'; guess = 0; slider.value = '0'; jump = 0.001; tell('Here are the first two steps: <b class="r">3</b>, then <b class="b">2</b>. Four more steps of <b class="b">2</b> follow. Where do you stand then?'); } }, 'Show me how');
  const tag = el('button', { class: 'in t tag', onclick: () => go('lesson') }, `Start, ${next.minutes} min`);
  const rows = level.lessons.map(lesson => el('button', { class: `in l row${lesson.index === DONE ? ' now' : ''}`, 'aria-label': `${lesson.title}${lesson.index < DONE ? ', finished' : ''}`, onclick: () => { if (!moved) go('lesson'); } }, lesson.title));
  const heads = level.parts.map(part => el('div', { class: 'in l unit' }, el('b', {}, part.title), el('span', {}, part.about)));
  const formula = el('h1', { class: 'in s', 'aria-label': 'What is [3, 2] · [1, 5]?', style: 'left:20px;right:20px;top:11%;text-align:center;font:500 min(13.6vw,54px)/1.1 KaTeX_Main;white-space:nowrap' });
  formula.innerHTML = '[<b class="r">3</b>, <b class="b">2</b>] · [<b class="r">1</b>, <b class="b">5</b>] = ?';
  const total = el('p', { class: 'in s', 'aria-hidden': 'true', style: 'font:900 min(7.4vw,30px)/1 Shoulders;transform:translate(-50%,-50%);white-space:nowrap' });
  const marks = [0, 5, 10, 15].map(n => el('span', { class: 'in s mark', 'aria-hidden': 'true' }, String(n))), hook = el('span', { class: 'in s hook', 'aria-hidden': 'true' });
  const root = el('div', { class: 'tap' }, ...marks, hook,
    el('div', { class: 'in t', style: 'left:22px;right:22px;top:24px' }, el('h1', {}, next.title), el('p', { style: 'margin-top:10px' }, next.summary), el('p', { style: 'margin-top:4px;max-width:14em;font-size:16px;line-height:1.25' }, `${goalLeft} more until you can read the paper behind today’s chatbots`)), tag,
    el('button', { class: 'in t link', style: `left:14px;bottom:14px;padding:0 8px;background:${theme.sky}`, onclick: () => go('level') }, 'All lessons'),
    ...rows, ...heads, el('button', { class: 'in l x', 'aria-label': 'Back to today', style: `background:${theme.sky}`, onclick: () => go('today') }, '×'),
    formula, total, el('button', { class: 'in s x', 'aria-label': 'Close the lesson', onclick: () => go('today') }, '×'), slider, el('div', { class: 'in s', style: 'left:20px;right:20px;bottom:clamp(70px,11.4vh,96px);min-height:clamp(62px,9.5vh,80px)' }, say), help, check);
  stage.append(root); tell(ask);

  // ---- drawing ---------------------------------------------------------------------------------------------------
  const canvas = el('canvas', { 'aria-hidden': 'true' }); root.prepend(canvas);
  const gl = canvas.getContext('webgl2', { antialias: true, alpha: false })!, p = gl.createProgram();
  for (const [type, source] of [[gl.VERTEX_SHADER, VERT], [gl.FRAGMENT_SHADER, FRAG]] as const) { const sh = gl.createShader(type)!; gl.shaderSource(sh, source); gl.compileShader(sh); if (!gl.getShaderParameter(sh, gl.COMPILE_STATUS)) throw new Error(gl.getShaderInfoLog(sh)!); gl.attachShader(p, sh); }
  gl.linkProgram(p); gl.useProgram(p);
  const SIZE = 13, room = (N + 900) * 2, data = new Float32Array(room * SIZE); gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer()); gl.bufferData(gl.ARRAY_BUFFER, data.byteLength, gl.DYNAMIC_DRAW);
  for (const [name, size, offset] of [['p', 3, 0], ['n', 3, 12], ['t', 4, 24], ['c', 3, 40]] as const) { const i = gl.getAttribLocation(p, name); gl.enableVertexAttribArray(i); gl.vertexAttribPointer(i, size, gl.FLOAT, false, SIZE * 4, offset); }
  void Promise.all([document.fonts.load('900 76px Shoulders')]).then(() => { print(); gl.bindTexture(gl.TEXTURE_2D, gl.createTexture()); gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, false); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, sheet); gl.generateMipmap(gl.TEXTURE_2D); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR); const wide = gl.getExtension('EXT_texture_filter_anisotropic'); if (wide) gl.texParameterf(gl.TEXTURE_2D, wide.TEXTURE_MAX_ANISOTROPY_EXT, 12); });
  const place = (name: string) => gl.getUniformLocation(p, name);
  let verts = 0; const strips: [number, number][] = [];
  const vertex = (q: V3, n: V3, u: number, side: number, v: number, inked: number, c: RGB) => { data.set([...q, ...n, u, side, v, inked, ...c], verts++ * SIZE); };
  const add = (a: V3, b: V3, k: number): V3 => [a[0] + b[0] * k, a[1] + b[1] * k, a[2] + b[2] * k];

  const s = (value: number, stiffness = 26) => new Spring(value, stiffness);
  const c = { ex: s(0), ey: s(0), ez: s(0), tx: s(0), ty: s(0), tz: s(0), ux: s(0), uy: s(1), uz: s(0), bend: s(still() ? 1 : 0.0, 5), width: s(0.8), pulled: s(0, 90), ask: s(0, 60), ride: s(still() ? 0 : -30, 3) };
  let begun = false;
  let moved = false; root.addEventListener('pointerdown', () => { moved = false; }); root.addEventListener('pointermove', event => { if (moment === 'level' && event.buttons) { pan += event.movementY; if (Math.abs(event.movementY) > 2) moved = true; } }); root.addEventListener('wheel', event => { if (moment === 'level') pan -= event.deltaY; }, { passive: true });
  const spot = (at: number): V3 => { const i = clamp(Math.round(at * PER), 0, N) * 3; return [spine[i]!, spine[i + 1]!, spine[i + 2]!]; };
  bend(c.bend.value); let bent = -1;
  const LESSON = 76; // pixels between two lessons when the tape hangs
  const stop = loop(dt => {
    const w = root.clientWidth, h = root.clientHeight, k = Math.min(location.search.includes('fast') ? 1.5 : 2.5, devicePixelRatio);
    if (canvas.width !== Math.round(w * k) || canvas.height !== Math.round(h * k)) { canvas.width = Math.round(w * k); canvas.height = Math.round(h * k); }
    const FOV = 1.15, first = level.lessons[0]!.index; // the screen is as wide as 1 / FOV at distance 1, twice
    c.bend.target = moment === 'today' ? 1 : 0; c.bend.step(dt); if (Math.abs(c.bend.value - bent) > 0.0004) { bent = c.bend.value; bend(bent); }
    c.ride.target = 0; const ride = c.ride.step(dt);
    let eye: V3, look: V3, up: V3 = [0, 1, 0];
    if (moment === 'today') { const a = spot(DONE + ride); eye = [a[0] - 4.6, a[1] + 6.6, a[2] + 9.2]; look = [a[0] - 0.4, a[1] + (h < 640 ? 9.4 : 6.2), a[2] - 5]; }
    else if (moment === 'level') { const total_ = level.lessons.length * LESSON; pan = clamp(pan, -(total_ - h + 190), 90); const d = (w / 2 / LESSON) * FOV, x = (w * 0.5 - 62) / LESSON, z = -(first - DONE) - (h / 2 - 118 - pan) / LESSON; eye = [-x, d, z]; look = [-x, 0, z]; up = [0, 0, 1]; eye = [-(w / 2 - 46) / LESSON * -1, d, z]; look = [eye[0], 0, z]; }
    else { const mark = (w - 40) / 20, d = (w / 2 / mark) * FOV; eye = [6.2 + 1, d * 0.62, -8 - 0]; look = [0, 0, 0]; const lift = (h < 640 ? h * 0.05 : -h * 0.03) / mark; eye = [d * 0.93, d * 0.36 - lift * 0.4, -8]; look = [0, -lift, -8]; }
    // Level: later lessons hang lower. Question: numbers grow to the right.
    if (moment === 'level') up = [0, 0, 1];
    const want = [...eye, ...look, ...up], keys = ['ex', 'ey', 'ez', 'tx', 'ty', 'tz', 'ux', 'uy', 'uz'] as const;
    keys.forEach((key, i) => { c[key].target = want[i]!; if (!begun) c[key].value = want[i]!; c[key].step(dt); }); begun = true;
    const E: V3 = [c.ex.value, c.ey.value, c.ez.value], T: V3 = [c.tx.value, c.ty.value, c.tz.value], f = unit(sub(T, E)), r = unit(cross(f, [c.ux.value, c.uy.value, c.uz.value])), u = cross(r, f);
    const near = 0.3, far = 260, ax = FOV, ay = (FOV * w) / h, M = new Float32Array([r[0] * ax, u[0] * ay, (-f[0] * -(far + near)) / (far - near), f[0], r[1] * ax, u[1] * ay, (f[1] * (far + near)) / (far - near), f[1], r[2] * ax, u[2] * ay, (f[2] * (far + near)) / (far - near), f[2], -dot3(r, E) * ax, -dot3(u, E) * ay, (-dot3(f, E) * (far + near) - 2 * far * near) / (far - near), -dot3(f, E)]);
    const on = (q: V3) => { const d = sub(q, E), z = dot3(d, f); return { x: w / 2 + ((dot3(d, r) * ax) / z) * (w / 2), y: h / 2 - ((dot3(d, u) * ay) / z) * (h / 2), z }; };

    // ---- the long tape
    c.width.target = moment === 'level' ? 0.46 : 0.8; const half = c.width.step(dt); verts = 0; strips.length = 0; const asked = clamp(c.ask.step(dt)); c.ask.target = moment === 'lesson' ? 1 : 0;
    if (asked < 0.98) for (let i = 0; i < N; i++) {
      const cell = Math.floor(i / PER), col = cell % COLS, row = Math.floor(cell / COLS), start = verts;
      if (i % PER === 0) {
        const colour = cell < DONE ? YELLOW : cell === DONE ? RED : PALE;
        for (let j = 0; j <= PER; j++) { const q = (i + j) * 3, b = (i + j) * 9, at: V3 = [spine[q]!, spine[q + 1]! - asked * 14 * asked, spine[q + 2]!], side: V3 = [frames[b + 3]!, frames[b + 4]!, frames[b + 5]!], n: V3 = [frames[b + 6]!, frames[b + 7]!, frames[b + 8]!]; for (const e of [-1, 1]) vertex(add(at, side, e * half), n, (col + (j / PER) * 0.998 + 0.001) / COLS, e, ((row + 0.5 + e * 0.495) * HIGH) / sheet.height, 1, colour); }
        strips.push([start, verts - start]);
      }
    }
    // ---- the question: a ruler, the tape on it, and the steps. Marks run along −z; 0 lies at the middle of 24 marks.
    if (asked > 0.02) {
      if (jump) jump = Math.min(9, jump + dt * (still() ? 99 : 2.6));
      const Z = (m: number) => -m, broad = 2.6, y0 = (1 - asked) * 16, flat = (from: number, to: number, x: number, y: number, wide: number, colour: RGB, inked: number) => {
        const n = Math.max(1, Math.ceil(to) - Math.floor(from)); let at = from;
        for (let q = 0; q < n && at < to - 1e-4; q++) { const end = Math.min(to, Math.floor(at + 1.0001)), cell = Math.floor(at + 1e-4) + 4, col = cell % COLS, row = 12 + Math.floor(cell / COLS), start = verts; for (const m of [at, end]) for (const e of [-1, 1]) vertex([x - e * wide, y, Z(m)], [0, 1, 0], (col + clamp(m + 4 - cell, 0.002, 0.998)) / COLS, e, ((row + 0.5 - e * 0.495) * HIGH) / sheet.height, inked, colour); strips.push([start, 4]); at = end; }
      };
      flat(-2, 18, 0, y0, broad, PALE, 1); c.pulled.target = guess; const pull = c.pulled.step(dt); if (Math.abs(pull) > 0.02) flat(Math.min(0, pull), Math.max(0, pull), 0, y0 + 0.05, broad * 0.98, YELLOW, 1);
      const mixed = was === 'wrong' && guess === 17, steps = mixed ? [...Array(V[1]).fill(U[0]), ...Array(V[0]).fill(U[1])] as number[] : [...Array(V[0]).fill(U[0]), ...Array(V[1]).fill(U[1])] as number[], shown = was === 'right' || mixed ? steps.length : was ? 2 : 0; let from = 0;
      steps.forEach((size, i) => {
        const t = i < shown ? ease(clamp(jump - i * 0.8)) : 0, colour = size === U[0] ? RED : BLUE; if (t > 0) { const start = verts, bits = 22; for (let j = 0; j <= bits; j++) { const a = (j / bits) * t * Math.PI, m = from + (size * (1 - Math.cos(a))) / 2, y = Math.sin(a) * size * 1.7; for (const e of [-1, 1]) vertex([-e * 1.15 + 0.3, y0 + 0.12 + y, Z(m)], [0, -Math.cos(a) * -Math.sin(a) + 0.0001 + Math.sin(a), Math.cos(a)], 0, e, 0, 0, colour); } strips.push([start, verts - start]); }
        from += size;
      });
      total.textContent = shown === steps.length && jump > steps.length * 0.8 + 0.6 ? `${steps.join(' + ')} = ${from}` : ''; const tip = on([0, 9.2, Z(from / 2)]); total.style.left = '50%'; total.style.top = `${Math.max(tip.y, formula.offsetTop + formula.offsetHeight + (h < 640 ? 14 : 30))}px`;
      const a = on([0, 0, Z(-2)]), b = on([0, 0, Z(18)]); marks.forEach((mark, i) => { const q = on([broad, y0, Z(i * 5)]); mark.style.left = `${q.x}px`; mark.style.top = `${q.y + 16}px`; }); const e = on([broad, y0, Z(pull)]); hook.style.left = `${clamp(e.x, 30, w - 30)}px`; hook.style.top = `${e.y + 48}px`; hook.textContent = `${String(guess).replace('-', '−')}${was === 'right' ? ' ✓' : ''}`;  slider.style.left = `${a.x - 22}px`; slider.style.width = `${b.x - a.x + 44}px`; slider.style.top = `${a.y - 20}px`;
    }
    gl.bufferSubData(gl.ARRAY_BUFFER, 0, data.subarray(0, verts * SIZE)); gl.viewport(0, 0, canvas.width, canvas.height); gl.clearColor(...theme.far, 1); gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT);
    gl.uniformMatrix4fv(place('M'), false, M); gl.uniform3f(place('E'), ...E); gl.uniform3f(place('SKY'), ...theme.far); gl.uniform3f(place('SH'), ...theme.shade); gl.uniform1f(place('FLOOR'), -5.5); gl.uniform1f(place('FLIP'), moment === 'level' ? 1 : 0); gl.uniform1f(place('FOG'), moment === 'today' ? 0.0125 : 0.004);
    gl.enable(gl.BLEND); gl.blendFunc(gl.SRC_ALPHA, gl.ONE_MINUS_SRC_ALPHA);
    if (moment === 'today') { gl.disable(gl.DEPTH_TEST); gl.uniform1f(place('G'), 1); for (const [start, count] of strips) gl.drawArrays(gl.TRIANGLE_STRIP, start, count); }
    gl.enable(gl.DEPTH_TEST); gl.uniform1f(place('G'), 0); for (const [start, count] of strips) gl.drawArrays(gl.TRIANGLE_STRIP, start, count);

    // ---- words that hold on to the tape
    if (moment === 'today') { const q = on(add(spot(DONE + 0.5), [1, 0, 0], half)); tag.style.left = `${clamp(q.x + 6, 0, w - 158)}px`; tag.style.top = `${q.y}px`; }
    if (moment === 'level') {
      rows.forEach((row, i) => { const q = on(add(spot(first + i + 0.5), [0, 0, 0], 0)); row.style.top = `${q.y + (level.parts.some(part => part.lessons[0]!.index === first + i) ? 12 : 0)}px`; });
      heads.forEach((head, i) => { const q = on(spot(level.parts[i]!.lessons[0]!.index)); head.style.top = `${q.y - 22}px`; });
    }
  });
  return { show(to) { moment = to; root.dataset.at = to; pan = 0; was = ''; jump = 0; guess = 0; slider.value = '0'; root.dataset.was = ''; tell(ask); check.textContent = 'Walk it'; check.setAttribute('disabled', ''); }, destroy() { stop(); off(); } };
};
