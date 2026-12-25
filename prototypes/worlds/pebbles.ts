/** PEBBLES. One idea: "calculus" is Latin for a small stone. Every number in the app is that many stones, and never a picture of a number. */
import { DONE, goalLeft, goalPath, judge, level, next, U, V } from '../shared/content.ts';
import { el, keypad, loop, random, still, style, type MakeWorld, type Moment } from '../shared/kit.ts';

const N = 9000;
const VERTEX = `#version 300 es
in vec3 p; in vec4 c; uniform vec2 R; uniform float K; uniform float S; out vec4 v; out float s;
void main(){ vec2 q=p.xy+(S>0.?vec2(p.z*.22,p.z*.34):vec2(0.)); gl_Position=vec4(q/R*2.-1.,0.,1.); gl_Position.y*=-1.; gl_PointSize=max(1.,p.z*2.*K*(S>0.?1.25:1.)); v=c; s=p.z; }`;
const FRAGMENT = `#version 300 es
precision highp float; in vec4 v; in float s; uniform float S; out vec4 o;
float h(vec2 p){return fract(sin(dot(p,vec2(41.3,289.1)))*45758.5);}
float n(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+vec2(1,1)),f.x),f.y);}
void main(){ vec2 q=gl_PointCoord*2.-1.; float a=v.a*6.283; float w=1.+.10*sin(atan(q.y,q.x)*2.+a)+.05*sin(atan(q.y,q.x)*3.+a*3.); float r=length(q)*w*1.12;
 if(S>0.){ o=vec4(.12,.08,.05,.42*smoothstep(1.,.35,r)); return; }
 if(r>1.) discard; vec3 N=normalize(vec3(q*w,sqrt(max(1.-r*r,0.))*1.25)); vec3 L=normalize(vec3(-.5,-.7,.8));
 float g=s>5.?n(q*7.+a*9.)*.5+n(q*19.+a*5.)*.3:.4; float band=s>8.?smoothstep(.06,.0,abs(q.y*.8+q.x*.5+.18*sin(q.x*5.+a)-.2*sin(a*7.)))*step(.6,fract(v.a*7.)):0.;
 vec3 c=v.rgb*(.78+.45*g)+band*.35; float d=max(dot(N,L),0.); c*=.30+.95*d; c+=pow(max(dot(reflect(-L,N),vec3(0,0,1)),0.),28.)*.28; o=vec4(c,smoothstep(1.,.94,r)); }`;
type Colour = readonly [number, number, number];
const SAND: Colour = [0.86, 0.76, 0.58], CORAL: Colour = [0.93, 0.27, 0.16], SEA: Colour = [0.05, 0.5, 0.5], BLACK: Colour = [0.13, 0.13, 0.15], WHITE: Colour = [0.97, 0.95, 0.9], GOLD: Colour = [0.98, 0.68, 0.08];

export const make: MakeWorld = (stage, go) => {
  const off = style(`
  .peb{position:absolute;inset:0;background:#e6d2ab;color:#1d1a17;font:500 18px/1.38 Familjen,sans-serif}
  .peb section{position:absolute;inset:0;opacity:0;visibility:hidden;transition:opacity .4s;pointer-events:none}.peb section>*{pointer-events:auto}
  .peb[data-at=today] .t,.peb[data-at=level] .l,.peb[data-at=lesson] .s{opacity:1;visibility:visible}
  .peb h1{font:400 41px/1.02 Gloock,serif;letter-spacing:-.01em}
  .peb .go{height:66px;width:100%;border-radius:40px 34px 38px 32px/36px 40px 32px 38px;background:#1d1a17;color:#f7efdf;font:700 20px Familjen}
  .peb .foot{position:absolute;left:24px;right:24px;bottom:26px}
  .peb .plate{position:absolute;width:42%;min-height:44px;text-align:center;font-weight:700;line-height:1.15}.peb .plate small{display:block;font-weight:500;font-size:14px}
  .peb .keys{display:grid;grid-template-columns:repeat(6,1fr);gap:6px}.peb .key{height:50px;border-radius:26px 22px 25px 21px;background:#f6ead0;font:700 21px Familjen;box-shadow:2px 3px 0 #b59a6a}
  .peb .key:last-child{font-size:15px;background:#1d1a17;color:#fff}.peb .x{position:absolute;right:6px;top:6px;font-size:28px;width:48px;height:48px}`);
  const say = el('p', { role: 'status', style: 'min-height:76px' }, 'Each stone is one. Three by one, and two by five. How many stones in all?');
  const answer = el('output', { style: 'font:400 44px/1 Gloock;display:block;height:50px;text-align:right', 'aria-label': 'Your answer' }, '');
  let verdict = 0;
  const root = el('div', { class: 'peb' },
    el('section', { class: 't' }, el('div', { style: 'position:absolute;left:24px;right:24px;top:28px' }, el('p', {}, `${DONE} stones are yours. The next one:`), el('h1', { style: 'margin-top:6px' }, next.title)),
      el('div', { class: 'foot' }, el('p', { style: 'margin-bottom:12px' }, `The gold ring is the way to the Attention paper: ${goalLeft} more. `, el('button', { style: 'text-decoration:underline;min-height:0', onclick: () => go('level') }, 'See this level')), el('button', { class: 'go', onclick: () => go('lesson') }, `Pick up the next stone, ${next.minutes} min`))),
    el('section', { class: 'l' }, el('button', { class: 'x', 'aria-label': 'Back', onclick: () => go('today') }, '×'), el('div', { style: 'position:absolute;left:24px;right:60px;top:28px' }, el('h1', {}, level.title)),
      ...level.parts.map((part, i) => el('button', { class: 'plate', style: `left:${i % 2 ? 53 : 5}%;top:${i < 2 ? 46 : 84}%`, onclick: () => go('lesson') }, part.title, el('small', {}, part.about)))),
    el('section', { class: 's' }, el('button', { class: 'x', 'aria-label': 'Close the lesson', onclick: () => go('today') }, '×'), el('div', { style: 'position:absolute;left:24px;right:50px;top:28px' }, el('h1', {}, 'What is ', el('span', { class: 'm', style: 'white-space:nowrap' }, `[${U.join(', ')}] · [${V.join(', ')}]`), '?')),
      el('div', { class: 'foot', style: 'left:16px;right:16px;bottom:18px' }, say, answer, keypad(text => { answer.textContent = text; }, value => {
        const { right, text, hint } = judge(value);
        say.textContent = right ? `That’s right. ${text}` : `Not yet. ${text} ${hint}`;
        verdict = right ? 1 : value === 17 ? 2 : 3; place();
      }))));
  stage.append(root);
  const canvas = el('canvas', { class: 'fill', 'aria-hidden': 'true' }); root.prepend(canvas);
  const gl = canvas.getContext('webgl2', { alpha: true, premultipliedAlpha: false, antialias: false })!;
  const program = gl.createProgram();
  for (const [type, source] of [[gl.VERTEX_SHADER, VERTEX], [gl.FRAGMENT_SHADER, FRAGMENT]] as const) { const s = gl.createShader(type)!; gl.shaderSource(s, source); gl.compileShader(s); if (!gl.getShaderParameter(s, gl.COMPILE_STATUS)) throw new Error(gl.getShaderInfoLog(s)!); gl.attachShader(program, s); }
  gl.linkProgram(program); gl.useProgram(program);
  const now = new Float32Array(N * 7), want = new Float32Array(N * 7), speed = new Float32Array(N * 2);
  gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer()); gl.bufferData(gl.ARRAY_BUFFER, now.byteLength, gl.DYNAMIC_DRAW);
  for (const [name, size, at] of [['p', 3, 0], ['c', 4, 12]] as const) { const i = gl.getAttribLocation(program, name); gl.enableVertexAttribArray(i); gl.vertexAttribPointer(i, size, gl.FLOAT, false, 28, at); }
  gl.enable(gl.BLEND); gl.blendFunc(gl.SRC_ALPHA, gl.ONE_MINUS_SRC_ALPHA);
  let moment: Moment = 'today';
  const put = (i: number, x: number, y: number, r: number, [cr, cg, cb]: Colour, seed: number) => want.set([x, y, r, cr, cg, cb, seed], i * 7);
  const isPath = new Set(goalPath.map(({ index }) => index));
  /** Where every stone belongs in this moment. The stones are always the same ones. */
  function place() {
    const w = root.clientWidth, h = root.clientHeight, r = random(5);
    // The last 178 of the list are the lessons, so they lie on top of the sand.
    const stones = N - 178;
    for (let i = 0; i < stones; i++) {
      const seed = r();
      if (moment === 'level') {
        // Real figures of a vibrating square plate: sand stays where cos(nx)cos(my) = cos(mx)cos(ny).
        const plate = i % 4, side = w * 0.42, [n, m] = [[1, 2], [3, 2], [5, 2], [4, 3]][plate]!;
        let x = 0, y = 0;
        for (let k = 0; k < 14; k++) { x = r() * Math.PI; y = r() * Math.PI; if (Math.abs(Math.cos(n! * x) * Math.cos(m! * y) - Math.cos(m! * x) * Math.cos(n! * y)) < 0.07) break; }
        put(i, w * (plate % 2 ? 0.53 : 0.05) + (x / Math.PI) * side, h * (plate < 2 ? 0.225 : 0.605) + (y / Math.PI) * side, 1 + r() * 0.9, plate === 0 ? BLACK : [0.5, 0.33, 0.2], seed);
      } else {
        // Raked sand: rings around what matters.
        const cx = w / 2, cy = h * (moment === 'today' ? 0.5 : 0.4), a = r() * 6.283, ring = 14 + Math.floor(Math.sqrt(r()) * 34);
        const radius = ring * 13 + (r() + r() - 1) * 4;
        put(i, cx + Math.cos(a) * radius, cy + Math.sin(a) * radius * 1.05, 0.8 + r() * 1.1, [0.62 + r() * 0.2, 0.48 + r() * 0.14, 0.3], seed);
      }
    }
    for (let l = 0; l < 178; l++) {
      const i = stones + l, seed = (l * 0.618) % 1;
      if (moment === 'lesson') {
        // 3 by 1 and 2 by 5. The wrong 17 lays 3 by 5 and 2 by 1.
        const [a, b] = verdict === 2 ? [15, 2] : [3, 10], row = verdict === 2 ? [5, 1] : [1, 5];
        const size = 17, gap = 40;
        if (l < a + b) {
          const first = l < a, k = first ? l : l - a, cols = first ? 3 : 2;
          let x = w * 0.5 + (first ? -2.55 : 1.25) * gap + (k % cols) * gap, y = h * 0.25 + Math.floor(k / cols) * gap;
          if (verdict === 1) { const n = l; x = w * 0.5 + ((n % 5) - 2) * gap; y = h * 0.27 + Math.floor(n / 5) * gap; }
          put(i, x, y, size, first ? CORAL : SEA, seed);
          void row;
        } else put(i, w * (0.5 + 0.7 * Math.cos(l)), h * 1.15, 6, SAND, seed);
      } else if (moment === 'level') {
        const own = level.lessons.findIndex(({ index }) => index === l);
        if (own >= 0) put(i, 34 + own * ((w - 60) / 20), h * 0.185, 7, l < DONE ? BLACK : l === DONE ? CORAL : WHITE, seed); else put(i, w * 0.5, -40, 5, SAND, seed);
      } else {
        const a = l * 2.39996, d = Math.sqrt(l + 0.6) * w * 0.0325;
        put(i, w / 2 + Math.cos(a) * d, h * 0.5 + Math.sin(a) * d, l === DONE ? 17 : l < DONE ? 9.5 : isPath.has(l) ? 7.5 : 6, l === DONE ? CORAL : l < DONE ? BLACK : isPath.has(l) ? GOLD : WHITE, seed);
      }
    }
  }
  place(); now.set(want);
  const stop = loop((dt, time) => {
    const k = Math.min(3, devicePixelRatio), w = root.clientWidth, h = root.clientHeight;
    if (canvas.width !== Math.round(w * k)) { canvas.width = Math.round(w * k); canvas.height = Math.round(h * k); }
    const fast = still() ? 1 : 1 - Math.exp(-dt * 7);
    for (let i = 0; i < N; i++) {
      const at = i * 7, dx = want[at]! - now[at]!, dy = want[at + 1]! - now[at + 1]!, late = 0.35 + 0.65 * want[at + 6]!;
      const swirl = Math.min(1, Math.hypot(dx, dy) / 200) * 0.5;
      speed[i * 2] = dx - dy * swirl; speed[i * 2 + 1] = dy + dx * swirl;
      now[at]! += speed[i * 2]! * fast * late; now[at + 1]! += speed[i * 2 + 1]! * fast * late;
      for (let j = 2; j < 7; j++) now[at + j]! += (want[at + j]! - now[at + j]!) * fast;
    }
    void time;
    gl.viewport(0, 0, canvas.width, canvas.height); gl.clearColor(0.9, 0.82, 0.66, 1); gl.clear(gl.COLOR_BUFFER_BIT);
    gl.bufferSubData(gl.ARRAY_BUFFER, 0, now);
    gl.uniform2f(gl.getUniformLocation(program, 'R'), w, h); gl.uniform1f(gl.getUniformLocation(program, 'K'), k);
    const S = gl.getUniformLocation(program, 'S');
    gl.uniform1f(S, 0); gl.drawArrays(gl.POINTS, 0, N - 178);
    gl.uniform1f(S, 1); gl.drawArrays(gl.POINTS, N - 178, 178);
    gl.uniform1f(S, 0); gl.drawArrays(gl.POINTS, N - 178, 178);
  });
  return { show(to) { moment = to; root.dataset.at = to; if (to !== 'lesson') verdict = 0; place(); }, destroy() { stop(); off(); } };
};
