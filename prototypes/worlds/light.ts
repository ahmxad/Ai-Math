/**
 * LIGHT. One idea: understanding is standing in the right place.
 * Every step of the course is one piece of glass in the air, 1840 in all. From most places their shadow is dust. From one place it is a formula.
 * Nothing on the wall is painted: each spot is thrown by its own piece, S = L + (P − L) / a, with the lamp at L and a piece at P.
 */
import { DONE, goalLeft, judge, lessons, level, levels, next, U, V } from '../shared/content.ts';
import { clamp, ease, el, loop, random, Spring, still, style, type MakeWorld, type Moment } from '../shared/kit.ts';

type RGB = readonly [number, number, number];
const hex = (s: string) => [1, 3, 5].map(at => parseInt(s.slice(at, at + 2), 16) / 255) as unknown as RGB;
const GLASS = ['#f0382b', '#ff9100', '#1e62ff', '#00a878', '#e0218a', '#00a5d6', '#7a35f0', '#ffc400'].map(hex);
const THEMES = {
  light: { wall: hex('#ffffff'), ink: '#15131f', clear: [0.80, 0.81, 0.85] as RGB, paper: '#f7f6f3' },
  dark: { wall: hex('#17131f'), ink: '#f6efe6', clear: [0.13, 0.12, 0.16] as RGB, paper: '#17131f' },
};
const RED = hex('#f0382b'), BLUE = hex('#1e62ff');

const SHARDS = `#version 300 es
in vec4 p; in vec4 c; in vec4 g; in float id; uniform vec2 R, L; uniform float S; out vec4 v; out vec2 t; flat out float me; out vec2 q;
void main(){ q=vec2(gl_VertexID&1,gl_VertexID>>1)*2.-1.; vec2 at=p.xy; float k=p.w*p.z; if(S>.5){ at=L+(p.xy-L)/p.z; k=p.w; } at+=q*g.z*g.w*k; t=g.xy+vec2(q.x,-q.y)*g.z; me=id; v=c; gl_Position=vec4(at.x,at.y*R.x/R.y,0.,1.); }`;
const GLASSY = `#version 300 es
precision highp float; precision highp sampler2D; in vec4 v; in vec2 t, q; flat in float me; uniform sampler2D N; uniform float S, DARK; out vec4 o;
float is(ivec2 i){ vec4 a=texelFetch(N,i,0); return abs(floor(a.r*255.+.5)+floor(a.g*255.+.5)*256.-me)<.5&&a.a>.5?1.:0.; }
void main(){ vec2 e=t-.5; ivec2 i=ivec2(floor(e)); vec2 f=fract(e); float m=mix(mix(is(i),is(i+ivec2(1,0)),f.x),mix(is(i+ivec2(0,1)),is(i+ivec2(1,1)),f.x),f.y); m=smoothstep(.25,.75,m); if(m<.01) discard;
 float h=fract(sin(me*12.9898)*43758.5); vec3 c=v.rgb*(.90+.20*h);
 if(S>.5){ float a=m*v.a; o=vec4(DARK>.5?c*a:mix(vec3(1.),c,a),1.); return; }
 float sheen=smoothstep(.12,.0,abs(q.x+q.y*(.4+h)-.6+h)); o=vec4(mix(c*.86,vec3(1.),sheen*.6),m*mix(.55,.95,v.a)); }`;
const WALL = `#version 300 es
precision highp float; uniform sampler2D M; uniform vec2 R, L; uniform vec3 W; uniform float DARK, ON; out vec4 o;
float h(vec2 p){return fract(sin(dot(p,vec2(41.3,289.1)))*45758.5);} float n(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+vec2(1,1)),f.x),f.y);}
void main(){ vec2 uv=gl_FragCoord.xy/R, s=(uv*2.-1.)*vec2(1.,R.y/R.x); vec3 m=texture(M,uv).rgb; float g=n(s*36.)*.5+n(s*110.)*.35+n(s*vec2(9.,5.))*.5; float d=length((s-L)*vec2(.8,.55)); float lamp=mix(1.,exp(-d*d*.34)*1.14,DARK>.5?.8:.10);
 vec3 c; if(DARK>.5){ c=W*(.55+lamp*1.2)*(.94+.09*g)+m*(.86+.2*g)*ON; } else { c=W*(.955+.028*g)*mix(1.,lamp,.85); c*=mix(vec3(1.),m,ON); }
 o=vec4(c+(h(gl_FragCoord.xy)-.5)/255.,1.); }`;

interface Pane { readonly map: Uint8Array; readonly width: number; readonly height: number; readonly shards: readonly { readonly x: number; readonly y: number; readonly half: number }[] }
/** Cuts a drawing into `count` shards that fill it from edge to edge, with a thin line of lead between them: Voronoi cells, evened out three times. */
function cut(count: number, width: number, height: number, draw: (c: CanvasRenderingContext2D) => void, lead = 1): Pane {
  const c = el('canvas', { width, height }).getContext('2d', { willReadFrequently: true })!;
  c.fillStyle = '#fff'; c.strokeStyle = '#fff'; c.textAlign = 'center'; c.lineJoin = 'round'; draw(c);
  const { data } = c.getImageData(0, 0, width, height), chance = random(5), filled: number[] = [];
  for (let i = 0; i < width * height; i++) if (data[i * 4 + 3]! > 127) filled.push(i);
  const gap = Math.sqrt(filled.length / count), across = Math.ceil(width / gap) + 1, owner = new Int32Array(width * height).fill(-1);
  let seeds = Array.from({ length: count }, (_, n) => { const i = filled[Math.floor(((n + chance()) / count) * filled.length)]!; return [i % width, Math.floor(i / width)] as [number, number]; });
  for (let round = 0; round < 5; round++) {
    const cells = new Map<number, number[]>(); seeds.forEach(([x, y], n) => { const at = Math.floor(y / gap) * across + Math.floor(x / gap); cells.set(at, [...(cells.get(at) ?? []), n]); });
    const sum = new Float64Array(count * 3);
    for (const i of filled) {
      const x = i % width, y = Math.floor(i / width), gx = Math.floor(x / gap), gy = Math.floor(y / gap); let best = -1, near = 1e9;
      for (let reach = 2; best < 0 && reach < 40; reach *= 2) for (let b = -reach; b <= reach; b++) for (let a = -reach; a <= reach; a++) for (const n of cells.get((gy + b) * across + gx + a) ?? []) { const d = (seeds[n]![0] - x) ** 2 + (seeds[n]![1] - y) ** 2; if (d < near) { near = d; best = n; } }
      owner[i] = best; sum[best * 3]! += x; sum[best * 3 + 1]! += y; sum[best * 3 + 2]! += 1;
    }
    if (round < 4) seeds = seeds.map((s, n) => (sum[n * 3 + 2] ? [sum[n * 3]! / sum[n * 3 + 2]!, sum[n * 3 + 1]! / sum[n * 3 + 2]!] : s));
  }
  const map = new Uint8Array(width * height * 4), box = seeds.map(([x, y]) => ({ x, y, half: 1 }));
  for (const i of filled) {
    const n = owner[i]!, x = i % width, y = Math.floor(i / width); let edge = false;
    for (let d = 1; d <= lead; d++) for (const j of [i + d, i + d * width]) if (owner[j] !== n && (owner[j] ?? -1) >= 0) edge = true;
    if (edge) continue;
    map.set([n & 255, n >> 8, 0, 255], i * 4); box[n]!.half = Math.max(box[n]!.half, Math.abs(x - box[n]!.x) + 2, Math.abs(y - box[n]!.y) + 2);
  }
  return { map, width, height, shards: box };
}

export const make: MakeWorld = (stage, go) => {
  const dark = document.documentElement.dataset.theme === 'night', theme = dark ? THEMES.dark : THEMES.light;
  const off = style(`
  .lig{position:absolute;inset:0;background:${theme.paper};color:${theme.ink};font:350 18px/1.42 Geologica,sans-serif;overflow:hidden;touch-action:none;user-select:none}
  .lig canvas{position:absolute;inset:0;width:100%;height:100%}
  .lig .in{position:absolute;opacity:0;visibility:hidden;transition:opacity .3s,visibility .3s}.lig[data-at=today] .t,.lig[data-at=level] .l,.lig[data-at=lesson] .s,.lig:not([data-at=lesson]) .tl{opacity:1;visibility:visible;transition-delay:.35s}
  .lig h1{font:250 46px/1 Geologica;letter-spacing:-.045em;text-wrap:balance}
  .lig .lamp{position:absolute;width:112px;height:112px;margin:-56px;border-radius:50%;background:radial-gradient(circle,#fff 0 34%,#fff3c9 52%,#ffd45e 70%);box-shadow:0 0 0 1px #0000001a,0 0 60px 26px #ffdf8499;color:#221a05;font:600 19px/1.15 Geologica;cursor:grab;z-index:3;touch-action:none}
  .lig .lamp small{display:block;font-weight:400;font-size:15px}
  .lig .plain{min-height:44px;padding:0 4px;font:500 16px Geologica;text-decoration:underline;text-underline-offset:4px;text-decoration-thickness:1px}
  .lig .unit{z-index:4;left:24px;right:24px;text-align:left;min-height:56px;font:300 20px/1.15 Geologica;letter-spacing:-.02em;transform:translateY(-50%)}.lig .unit small{display:block;font:350 15px/1.3 Geologica;letter-spacing:0}
  .lig .unit[aria-pressed=true]{font-weight:700}.lig .unit[aria-pressed=true]::before{content:'';position:absolute;left:-24px;top:0;bottom:0;width:8px;background:#ffd45e}
  .lig input[type=range]{position:absolute;appearance:none;background:none;height:64px;margin:0;z-index:3;cursor:grab}
  .lig input[type=range]::-webkit-slider-thumb{appearance:none;width:44px;height:64px;background:none}
  .lig input[type=range]:focus-visible{outline:3px solid ${theme.ink};outline-offset:2px}
  .lig .check{min-height:56px;padding:0 30px;border-radius:28px;font:600 19px Geologica;background:${theme.ink};color:${theme.paper}}
  .lig .x{right:8px;top:12px;width:48px;height:48px;font-size:28px;font-weight:250}
  @media (max-height:640px){.lig .t h1{font-size:32px}.lig p{font-size:16px;line-height:1.34}.lig .l h1,.lig>h1.l{font-size:25px!important}.lig .unit{min-height:46px;font-size:17px;white-space:nowrap}.lig .unit small{font-size:14px;margin:0}.lig .lamp{width:92px;height:92px;margin:-46px}.lig .check{min-height:48px}.lig .low{display:none}}
  .lig[data-was=right] .help{display:none}
  .lig .check:disabled{background:none;color:${theme.ink};border:2px solid ${theme.ink}}
  .lig b.r{color:${dark ? '#ff7a6e' : '#c81d12'};font-weight:600}.lig b.b{color:${dark ? '#8db0ff' : '#1a4fd6'};font-weight:600}`);

  // ---- the pieces ------------------------------------------------------------------------------------------------
  const owner = lessons.flatMap(lesson => Array.from({ length: lesson.steps }, () => lesson.index)), N = owner.length;
  const levelOf = lessons.map(({ index }) => levels.findIndex(l => l.lessons.some(x => x.index === index)));
  const SIZE = 13, want = new Float32Array(N * SIZE), now = new Float32Array(N * SIZE), from = new Float32Array(N * SIZE), late = new Float32Array(N), chance = random(3);
  for (let i = 0; i < N; i++) late[i] = chance() * 0.5;
  const pale = (c: RGB): RGB => c.map((v, j) => v * 0.24 + (dark ? [0.10, 0.09, 0.14] : [0.70, 0.71, 0.74])[j]!) as unknown as RGB;
  const colourOf = (i: number): RGB => { const c = GLASS[levelOf[owner[i]!]!]!; return owner[i]! < DONE ? c : pale(c); };
  const wide = () => root.clientHeight / root.clientWidth, lampY = () => -wide() * 0.68, yOf = (px: number) => wide() - (2 * px) / root.clientWidth;
  /** Hangs a piece so that the lamp at (lx, ly) throws it exactly on its own place in the pane, whose middle is at (x, y) and which is `size` across (the screen is 2). */
  function hang(i: number, pane: Pane, n: number, x: number, y: number, size: number, lx: number, ly: number, a: number, colour: RGB, solid: number) {
    const s = pane.shards[n]!, k = size / pane.width, sx = x + (s.x - pane.width / 2) * k, sy = y - (s.y - pane.height / 2) * k;
    want.set([lx + (sx - lx) * a, ly + (sy - ly) * a, a, 1, ...colour, solid, s.x + 0.5, s.y + 0.5, s.half, k, n], i * SIZE);
  }
  /** Out of sight, below the lamp. */
  const away = (i: number) => { for (let j = 0; j < SIZE; j++) want[i * SIZE + j] = now[i * SIZE + j]!; want[i * SIZE] = (late[i]! * 4 - 1) * 1.5; want[i * SIZE + 1] = -wide() * (1.2 + late[i]!); want[i * SIZE + 2] = 0.5; want[i * SIZE + 3] = 0; };
  const STOPS = [-0.72, -0.24, 0.24, 0.72];
  let formula: Pane, signs: Pane[] = [];
  function draw() {
    const font = (family: string, size: number) => `${family === 'Math' ? 'italic ' : ''}${size}px KaTeX_${family}`;
    // The formula of the Attention paper, set by hand from the letters of KaTeX.
    formula = cut(N, 1000, 820, c => {
      const put = (text: string, x: number, y: number, family: string, size: number, fat: number) => { c.font = font(family, size); c.lineWidth = fat; c.fillText(text, x, y); c.strokeText(text, x, y); };
      put('softmax', 500, 232, 'Main', 280, 9);
      put('Q', 270, 500, 'Math', 236, 9); put('K', 452, 500, 'Math', 236, 9); put('T', 604, 402, 'Main', 118, 7); c.fillRect(150, 548, 520, 17);
      put('d', 440, 772, 'Math', 210, 9); put('k', 535, 806, 'Math', 112, 7);
      c.lineWidth = 18; c.beginPath(); c.moveTo(232, 690); c.lineTo(268, 672); c.lineTo(312, 786); c.lineTo(366, 602); c.lineTo(610, 602); c.stroke();
      c.lineWidth = 21; for (const side of [1, -1]) { c.beginPath(); c.ellipse(side > 0 ? 176 : 642, 556, 112, 292, 0, side > 0 ? 2.25 : -0.89, side > 0 ? 4.03 : 0.89); c.stroke(); }
      put('V', 872, 640, 'Math', 280, 10);
    });
    const steps = level.parts.map(part => part.lessons.reduce((sum, l) => sum + l.steps, 0));
    const big = (paint: (c: CanvasRenderingContext2D) => void) => (c: CanvasRenderingContext2D) => paint(c);
    signs = [
      cut(steps[0]!, 900, 700, big(c => { c.lineWidth = 92; c.beginPath(); c.moveTo(150, 590); c.lineTo(620, 230); c.stroke(); c.beginPath(); c.moveTo(800, 92); c.lineTo(470, 150); c.lineTo(690, 436); c.fill(); }), 3),
      cut(steps[1]!, 900, 700, big(c => { c.lineWidth = 22; c.font = font('Math', 560); c.fillText('u', 190, 480); c.strokeText('u', 190, 480); c.fillText('v', 722, 480); c.strokeText('v', 722, 480); c.beginPath(); c.arc(458, 360, 48, 0, 7); c.fill(); }), 3),
      cut(steps[2]!, 900, 700, big(c => { c.lineWidth = 46; for (const side of [-1, 1]) { c.beginPath(); c.moveTo(450 + side * 240, 60); c.lineTo(450 + side * 370, 60); c.lineTo(450 + side * 370, 640); c.lineTo(450 + side * 240, 640); c.stroke(); } for (const x of [-170, 0, 170]) for (const y of [-180, 0, 180]) { c.beginPath(); c.arc(450 + x, 350 + y, 56, 0, 7); c.fill(); } }), 3),
      cut(steps[3]!, 900, 700, big(c => { c.lineWidth = 22; c.font = font('Math', 720); c.fillText('A', 360, 640); c.strokeText('A', 360, 640); c.font = font('Main', 330); c.fillText('T', 740, 300); c.strokeText('T', 740, 300); }), 3),
    ];
  }

  // ---- the question ----------------------------------------------------------------------------------------------
  // In units of one mark, with the ruler along [3, 2]: a step to the right is (3, −2), a step up is (2, 3). Its shadow on the ruler is 3 or 2 marks.
  const FROM = -4, TO = 20;
  const bench = () => { const w = root.clientWidth, h = root.clientHeight, low = h - (h < 640 ? 236 : 262), unit = Math.min((w - 48) / (TO - FROM), (low - 70) / 28.5), rail = Math.min(low, 112 + 28.5 * unit); return { unit, x: (w - (TO - FROM) * unit) / 2 - FROM * unit, rail, zero: rail - 13 * unit }; };
  let guess = 0, was: '' | 'right' | 'wrong' = '', lit = 0;
  type Chain = readonly (readonly [number, number, RGB])[];
  const walk = (right: number, up: number): Chain => [...Array.from({ length: right }, () => [U[0], -U[1], RED] as const), ...Array.from({ length: up }, () => [U[1], U[0], BLUE] as const)];
  const chain = () => (was === 'wrong' && guess === U[0] * V[1] + U[1] * V[0] ? walk(V[1], V[0]) : walk(V[0], V[1]));

  /** The rods of the question, cut from glass, one pane as large as the screen. */
  const benches = new Map<string, Pane>();
  function rods(steps: Chain): Pane {
    const w = root.clientWidth, h = root.clientHeight, key = `${w}x${h}:${steps.map(([x]) => x).join()}`, { unit, x, zero } = bench();
    let pane = benches.get(key);
    if (!pane) {
      pane = cut(150, w * 2, h * 2, c => { c.scale(2, 2); c.lineWidth = unit * 0.95; c.lineCap = 'butt'; let px = 0, py = 0; for (const [dx, dy] of steps) { const long = Math.hypot(dx, dy) * unit, ux = (dx * unit) / long, uy = (-dy * unit) / long; c.beginPath(); c.moveTo(x + px * unit + ux * 2, zero - py * unit + uy * 2); px += dx; py += dy; c.lineTo(x + px * unit - ux * 2, zero - py * unit - uy * 2); c.stroke(); } }, 1);
      benches.set(key, pane);
    }
    return pane;
  }
  let shown: Pane | undefined;
  function place() {
    const h = root.clientHeight, w = root.clientWidth, ly = lampY();
    if (moment === 'today') {
      // The glass fills the formula in the order in which it is read, so colour ends where the learner is.
      const read = ({ x, y }: { x: number; y: number }) => (y < 262 ? x : 2000 + (x > 735 ? 3000 : x)) + Math.sin(x * 12.9 + y * 78.2) * 26, index = formula.shards.map((_, i) => i).sort((p, q) => read(formula.shards[p]!) - read(formula.shards[q]!));
      const words = head.offsetTop + head.offsetHeight, low = words + (h < 640 ? 6 : 20), size = Math.min(1.94, (2 * (h * 0.63 - low)) / w / 0.82);
      for (let i = 0; i < N; i++) hang(i, formula, index[i]!, 0, yOf(low + (size * 0.82 * w) / 4), size, 0, ly, 0.2 + 0.24 * ((late[i]! * 7.7) % 1), colourOf(i), owner[i]! < DONE ? 1 : 0.9);
      shown = formula;
    } else if (moment === 'level') {
      // Four units, four places for the lamp. All four signs belong on the same piece of wall.
      const seen = [0, 0, 0, 0]; let first = 0; panes.width = 900; panes.height = 2800; panes.map = new Uint8Array(900 * 2800 * 4);
      signs.forEach((sign, u) => { panes.map.set(sign.map, 900 * 700 * 4 * u); });
      for (let i = 0; i < N; i++) {
        const unit = level.parts.findIndex(part => part.lessons.some(l => l.index === owner[i]));
        if (unit < 0) { away(i); continue; }
        const n = seen[unit]!++; hang(i, signs[unit]!, n, 0, yOf(h * 0.285), Math.min(1.5, (2 * h * 0.33) / w / 0.78), STOPS[unit]!, ly, 0.10 + 0.13 * late[i]!, colourOf(i), 1);
        want[i * SIZE + 9]! += 700 * unit;
      }
      void first; shown = panes;
    } else {
      const steps = chain(), pane = rods(steps), { unit, x } = bench(), ends = steps.reduce<number[]>((all, [dx]) => [...all, (all.at(-1) ?? 0) + dx], []);
      for (let i = 0; i < N; i++) {
        const n = level.parts.some(part => part.lessons.some(l => l.index === owner[i])) ? taken++ : 1e9;
        if (n >= pane.shards.length) { away(i); continue; }
        const mark = (pane.shards[n]!.x / 2 - x) / unit; hang(i, pane, n, 0, 0, 2, 0, wide() + 1, 1, (steps[ends.findIndex(end => mark < end)] ?? steps.at(-1)!)[2], 0.55);
      }
      taken = 0; shown = pane;
    }
    from.set(now); at = 0; fresh = true;
  }
  const unitY = (i: number) => root.clientHeight * (root.clientHeight < 640 ? 0.45 + i * 0.076 : 0.485 + i * 0.076);
  let taken = 0, fresh = false;
  const panes = { map: new Uint8Array(4), width: 1, height: 1, shards: [] } as { map: Uint8Array; width: number; height: number; shards: [] };

  const say = el('p', { role: 'status' });
  const tell = (html: string) => { say.innerHTML = html; };
  const ask = `A red step throws a shadow of <b class="r">3</b>, a blue step a shadow of <b class="b">2</b>. There is <b class="r">1</b> red step and there are <b class="b">5</b> blue ones. Drag the mark: where will the shadow end?`;
  const slider = el('input', { type: 'range', class: 'in s', min: FROM, max: TO, step: 1, value: 0, 'aria-label': 'Where the shadow ends', oninput: () => { guess = Number(slider.value); if (was) { was = ''; root.dataset.was = ''; lit = 0; tell(ask); check.textContent = 'Light'; place(); } check.removeAttribute('disabled'); } });
  const check = el('button', { class: 'in s check', style: 'right:20px;bottom:22px', onclick: () => {
    if (was === 'right') return go('level');
    const { right, text, hint } = judge(guess); was = right ? 'right' : 'wrong'; root.dataset.was = was; lit = 0.001; place();
    tell(right ? `<b>That’s right.</b> ${text}` : `<b>Not yet.</b> ${text} ${hint}${guess === 17 ? '' : ' Look at the first shadow and go on from there.'}`);
    check.textContent = right ? 'Next' : 'Light';
  } }, 'Light');
  const help = el('button', { class: 'in s plain help', style: 'left:18px;bottom:26px', onclick: () => { if (was === 'right') return; was = 'wrong'; guess = 0; slider.value = '0'; lit = 0.001; place(); tell('Here is the shadow of the <b class="r">red</b> step: it ends at <b class="r">3</b>. Now add <b class="b">2</b> for each of the five <b class="b">blue</b> steps.'); } }, 'Show me how');
  const lamp = el('button', { class: 'in tl lamp', onclick: () => { if (!dragged) go('lesson'); } });
  const units = level.parts.map((part, i) => el('button', { class: 'in l unit', onclick: () => { if (stop === i) go('lesson'); stop = i; aim.target = STOPS[i]!; } }, part.title, el('small', {}, part.about)));
  const pieces = el('p', { class: 'in t low', style: 'right:18px;bottom:12px;width:44%;text-align:right;font-size:15px;line-height:1.3' }, `The formula in today’s chatbots. ${goalLeft} lessons until you can read it.`);
  const head = el('div', { class: 'in t', style: 'left:24px;right:24px;top:22px' }, el('h1', {}, next.title), el('p', { style: 'margin-top:8px' }, next.summary));
  const root = el('div', { class: 'lig' },
    head, pieces,
    el('button', { class: 'in t plain', style: 'left:20px;bottom:12px;width:40%;text-align:left;line-height:1.25', onclick: () => go('level') }, level.title),
    el('h1', { class: 'in l', style: 'left:24px;right:70px;top:24px;font-size:32px' }, level.title), el('button', { class: 'in l x', 'aria-label': 'Back to today', onclick: () => go('today') }, '×'), ...units,
    el('h1', { class: 'in s', 'aria-label': 'What is [3, 2] · [1, 5]?', style: 'left:22px;top:20px;font:500 min(9.8vw,38px)/1.1 KaTeX_Main;letter-spacing:0;white-space:nowrap' }), el('button', { class: 'in s x', 'aria-label': 'Close the lesson', onclick: () => go('today') }, '×'),
    slider, el('div', { class: 'in s', style: 'left:22px;right:22px;bottom:clamp(74px,11vh,92px)' }, say), help, check, lamp);
  root.querySelectorAll('h1')[2]!.innerHTML = '[<b class="r">3</b>, <b class="b">2</b>] · [<b class="r">1</b>, <b class="b">5</b>] = ?';
  stage.append(root); tell(ask);

  // ---- drawing ---------------------------------------------------------------------------------------------------
  const canvas = el('canvas', { 'aria-hidden': 'true' }), over = el('canvas', { 'aria-hidden': 'true', style: 'pointer-events:none' }); root.prepend(canvas, over);
  const pen = over.getContext('2d')!, gl = canvas.getContext('webgl2', { antialias: false, alpha: false })!;
  const program = (v: string, f: string) => { const p = gl.createProgram(); for (const [type, source] of [[gl.VERTEX_SHADER, v], [gl.FRAGMENT_SHADER, f]] as const) { const s = gl.createShader(type)!; gl.shaderSource(s, source); gl.compileShader(s); if (!gl.getShaderParameter(s, gl.COMPILE_STATUS)) throw new Error(gl.getShaderInfoLog(s)!); gl.attachShader(p, s); } gl.linkProgram(p); return p; };
  const dots = program(SHARDS, GLASSY), wall = program('#version 300 es\nvoid main(){gl_Position=vec4(vec2(gl_VertexID&1,gl_VertexID>>1)*4.-1.,0.,1.);}', WALL);
  const place_ = (p: WebGLProgram, name: string) => gl.getUniformLocation(p, name);
  const buffer = gl.createBuffer(), bag = gl.createVertexArray(), empty = gl.createVertexArray();
  gl.bindVertexArray(bag); gl.bindBuffer(gl.ARRAY_BUFFER, buffer); gl.bufferData(gl.ARRAY_BUFFER, now.byteLength, gl.DYNAMIC_DRAW);
  for (const [name, size, offset] of [['p', 4, 0], ['c', 4, 16], ['g', 4, 32], ['id', 1, 48]] as const) { const i = gl.getAttribLocation(dots, name); gl.enableVertexAttribArray(i); gl.vertexAttribPointer(i, size, gl.FLOAT, false, SIZE * 4, offset); gl.vertexAttribDivisor(i, 1); }
  const lead = gl.createTexture(); const shade = gl.createTexture(), frame = gl.createFramebuffer(); let sw = 0, sh = 0;

  let moment: Moment = 'today', at = 1, stop = 1, dragged = false, held = false;
  const aim = new Spring(0, 30); aim.value = still() ? 0 : -0.95;
  lamp.addEventListener('pointerdown', event => { held = true; dragged = false; lamp.setPointerCapture(event.pointerId); });
  lamp.addEventListener('pointermove', event => { if (!held) return; const x = clamp(((event.clientX - root.getBoundingClientRect().left) / root.clientWidth) * 2 - 1, -0.86, 0.86); if (Math.abs(x - aim.target) > 0.03) dragged = true; if (dragged) { aim.target = x; stop = STOPS.findIndex(s => Math.abs(s - x) < 0.1); } });
  lamp.addEventListener('pointerup', () => { held = false; });
  lamp.addEventListener('keydown', event => { if (event.key === 'ArrowLeft' || event.key === 'ArrowRight') aim.target = clamp(aim.target + (event.key === 'ArrowLeft' ? -0.11 : 0.11), -0.86, 0.86); });

  function overlay(w: number, h: number, k: number, on: number) {
    if (over.width !== Math.round(w * k) || over.height !== Math.round(h * k)) { over.width = Math.round(w * k); over.height = Math.round(h * k); }
    pen.setTransform(k, 0, 0, k, 0, 0); pen.clearRect(0, 0, w, h); if (on < 0.01) return; pen.globalAlpha = on;
    const { unit, x, rail, zero } = bench(), steps = chain(), css = (c: RGB, a: number) => `rgba(${c.map(v => Math.round(v * 255)).join()},${a})`;
    // coloured light falls straight down from each step onto the ruler
    let px = 0, py = 0; const show = was === 'right' || (was === 'wrong' && guess === 17) ? steps.length : was === 'wrong' ? 1 : 0;
    steps.forEach(([dx, dy, colour], i) => {
      const t = i < show ? ease(clamp(lit * 1.6 - i * 0.42)) : 0;
      if (t > 0) {
        const X0 = x + px * unit, X1 = x + (px + dx) * unit, Y0 = zero - py * unit, Y1 = zero - (py + dy) * unit, g = pen.createLinearGradient(0, Math.min(Y0, Y1), 0, rail); g.addColorStop(0, css(colour, 0.42)); g.addColorStop(1, css(colour, 0.16));
        pen.fillStyle = g; pen.beginPath(); pen.moveTo(X0, Y0); pen.lineTo(X1, Y1); pen.lineTo(X1, Y1 + (rail - Y1) * t); pen.lineTo(X0, Y0 + (rail - Y0) * t); pen.fill();
        if (t > 0.98) { pen.fillStyle = css(colour, 1); pen.fillRect(X0 + 1, rail - 1, X1 - X0 - 2, 12); }
      }
      px += dx; py += dy;
    });
    // the ruler
    pen.strokeStyle = pen.fillStyle = theme.ink; pen.lineWidth = 1.6; pen.beginPath(); pen.moveTo(0, rail + 12); pen.lineTo(w, rail + 12); pen.stroke(); pen.textAlign = 'center'; pen.font = '500 15px Geologica';
    for (let n = FROM; n <= TO; n++) { const long = n % 5 === 0; pen.fillRect(x + n * unit - (long ? 1 : 0.5), rail + 12, long ? 2 : 1, long ? 13 : 7); if (long) pen.fillText(String(n).replace('-', '−'), x + n * unit, rail + 42); }
    // where the walk begins, and the mark of the learner
    pen.beginPath(); pen.arc(x, zero, 6, 0, 7); pen.fill();
    const gx = x + guess * unit; pen.fillStyle = theme.ink; pen.beginPath(); pen.moveTo(gx, rail + 10); pen.lineTo(gx - 13, rail - 14); pen.lineTo(gx + 13, rail - 14); pen.fill(); pen.beginPath(); pen.roundRect(gx - 23, rail - 50, 46, 38, 19); pen.fill();
    pen.fillStyle = theme.paper; pen.font = '600 20px Geologica'; pen.fillText(was === 'right' ? `${guess}✓` : String(guess).replace('-', '−'), gx, rail - 24); pen.globalAlpha = 1;
  }
  const ruler = new Spring(0, 40);
  const end = loop(dt => {
    const w = root.clientWidth, h = root.clientHeight, k = Math.min(location.search.includes('fast') ? 1.4 : 2.5, devicePixelRatio), W = Math.round(w * k), H = Math.round(h * k);
    if (canvas.width !== W || canvas.height !== H) { canvas.width = W; canvas.height = H; }
    if (sw !== W >> 0 || sh !== H) { sw = W; sh = H; gl.bindTexture(gl.TEXTURE_2D, shade); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA8, sw, sh, 0, gl.RGBA, gl.UNSIGNED_BYTE, null); for (const p of [gl.TEXTURE_MIN_FILTER, gl.TEXTURE_MAG_FILTER]) gl.texParameteri(gl.TEXTURE_2D, p, gl.LINEAR); for (const p of [gl.TEXTURE_WRAP_S, gl.TEXTURE_WRAP_T]) gl.texParameteri(gl.TEXTURE_2D, p, gl.CLAMP_TO_EDGE); gl.bindFramebuffer(gl.FRAMEBUFFER, frame); gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, shade, 0); }
    if (fresh && shown) { fresh = false; gl.activeTexture(gl.TEXTURE1); gl.bindTexture(gl.TEXTURE_2D, lead); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA8, shown.width, shown.height, 0, gl.RGBA, gl.UNSIGNED_BYTE, shown.map); for (const q of [gl.TEXTURE_MIN_FILTER, gl.TEXTURE_MAG_FILTER]) gl.texParameteri(gl.TEXTURE_2D, q, gl.NEAREST); gl.activeTexture(gl.TEXTURE0); }
    if (at < 1) {
      at = still() ? 1 : Math.min(1, at + dt / 1.5);
      for (let i = 0; i < N; i++) {
        const t = ease(clamp(at * 1.5 - late[i]!)), swing = Math.sin(t * Math.PI) * 0.35 * (late[i]! - 0.25), b = i * SIZE;
        for (let j = 0; j < 8; j++) now[b + j] = from[b + j]! + (want[b + j]! - from[b + j]!) * t;
        // the new shape is there from the start; it grows on the way
        for (let j = 8; j < SIZE; j++) now[b + j] = want[b + j]!;
        now[b]! += swing; now[b + 1]! += swing * 0.6; now[b + 3]! *= 0.35 + 0.65 * t;
      }
      gl.bindBuffer(gl.ARRAY_BUFFER, buffer); gl.bufferSubData(gl.ARRAY_BUFFER, 0, now);
    }
    if (moment === 'lesson') aim.target = 0; const lx = aim.step(dt), ly = lampY(), Ly = moment === 'lesson' ? wide() + 1 : ly;
    ruler.target = moment === 'lesson' ? 1 : 0; const on = clamp(ruler.step(dt)); if (lit) lit = Math.min(3, lit + dt * (still() ? 99 : 0.9));
    const uniforms = (p: WebGLProgram) => { gl.useProgram(p); gl.uniform2f(place_(p, 'R'), W, H); gl.uniform2f(place_(p, 'L'), moment === 'lesson' ? 0 : lx, Ly); gl.uniform1f(place_(p, 'DARK'), dark ? 1 : 0); };
    gl.viewport(0, 0, W, H); gl.enable(gl.BLEND); gl.bindVertexArray(bag); uniforms(dots); gl.uniform1i(place_(dots, 'N'), 1);
    gl.bindFramebuffer(gl.FRAMEBUFFER, frame); const base = dark ? 0 : 1; gl.clearColor(base, base, base, 1); gl.clear(gl.COLOR_BUFFER_BIT); gl.blendEquation(dark ? gl.MAX : gl.MIN); gl.uniform1f(place_(dots, 'S'), 1); gl.drawArraysInstanced(gl.TRIANGLE_STRIP, 0, 4, N);
    gl.bindFramebuffer(gl.FRAMEBUFFER, null); gl.blendEquation(gl.FUNC_ADD); gl.disable(gl.BLEND); gl.bindVertexArray(empty); uniforms(wall); gl.uniform3f(place_(wall, 'W'), ...theme.wall); gl.uniform1f(place_(wall, 'ON'), 1); gl.bindTexture(gl.TEXTURE_2D, shade); gl.drawArrays(gl.TRIANGLES, 0, 3);
    gl.enable(gl.BLEND); gl.blendFunc(gl.SRC_ALPHA, gl.ONE_MINUS_SRC_ALPHA); gl.bindVertexArray(bag); uniforms(dots); gl.uniform1f(place_(dots, 'S'), 0); gl.drawArraysInstanced(gl.TRIANGLE_STRIP, 0, 4, N);
    overlay(w, h, Math.min(3, devicePixelRatio), on);
    const py = ((h / w - ly) / 2) * w; lamp.style.left = `${((lx + 1) / 2) * w}px`; lamp.style.top = `${py}px`;
    units.forEach((unit, i) => { unit.style.top = `${unitY(i)}px`; unit.setAttribute('aria-pressed', String(Math.abs(aim.target - STOPS[i]!) < 0.1)); });
    const { unit, x, rail } = bench(); slider.style.left = `${x + FROM * unit - 22}px`; slider.style.width = `${(TO - FROM) * unit + 44}px`; slider.style.top = `${rail - 50}px`;
  });
  void Promise.all([document.fonts.load('40px KaTeX_Main'), document.fonts.load('italic 40px KaTeX_Math')]).then(() => { draw(); place(); now.set(want); from.set(want); at = 0.999; });
  return {
    show(to) {
      moment = to; root.dataset.at = to; root.dataset.was = was = ''; lit = 0; guess = 0; slider.value = '0'; tell(ask); check.textContent = 'Light'; check.setAttribute('disabled', '');
      lamp.innerHTML = to === 'today' ? `Start<small>${next.minutes} min</small>` : 'Open'; lamp.setAttribute('aria-label', to === 'today' ? `Start the lesson ${next.title}, ${next.minutes} minutes. Drag to move the lamp` : 'Open the lit unit. Drag to move the lamp');
      stop = 1; aim.target = to === 'level' ? STOPS[1]! : 0; if (formula) place();
    },
    destroy() { end(); off(); },
  };
};
