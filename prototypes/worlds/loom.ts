/** LOOM. One idea: a matrix is a cloth. The whole course is one long cloth, and every lesson weaves its rows. */
import { DONE, goalLeft, goalPath, judge, lessons, level, levels, next, step, U, V } from '../shared/content.ts';
import { clamp, el, keypad, loop, random, Shader, Spring, style, type MakeWorld, type Moment } from '../shared/kit.ts';

const WARPS = 96;
const ROWS = 3;
const DYES = [[0.93, 0.89, 0.8], [0.95, 0.7, 0.07], [0.1, 0.5, 0.36], [0.09, 0.16, 0.5], [0.93, 0.42, 0.55], [0.93, 0.36, 0.09], [0.42, 0.18, 0.5], [0.13, 0.55, 0.72], [0.08, 0.07, 0.08], [0.98, 0.8, 0.3]];

/** Which thread lies on top. Every level is woven by its own mathematics. */
function over(kind: number, x: number, y: number, noise: () => number): boolean {
  const c = x - WARPS / 2;
  switch (kind) {
    case 0: return Math.floor(x / 6) % 5 < (Math.floor(y / 6) % 5) + 1 ? (x + y) % 2 === 0 : (x + y) % 4 === 0;
    case 1: return Math.abs(((c * c) / 60 - y) % 14) < 5 ? x % 2 === 0 : (x + y * 2) % 5 === 0;
    case 2: return ((x * 3 + y * 1) % 13 + (x * 1 + y * 5) % 13) % 13 < 6;
    case 3: return noise() < 0.15 + 0.75 * Math.exp(-(c * c) / 500);
    case 4: return Math.sin(c / 9 + y / 7) * Math.cos(y / 11) > ((x + y) % 4) / 4 - 0.3;
    case 5: return (Math.hypot(c, (y % 60) - 30) + (x + y) % 3) % 9 < 4;
    case 6: { const a = x % 12, b = y % 12; return a <= b ? (x + y) % 2 === 0 : (x + y) % 6 === 0; }
    default: return (x ^ y) % 7 < 3;
  }
}

const FRAG = `
uniform sampler2D D, E; uniform vec2 C, N; uniform float Z, W, F, Q, H, A; uniform vec3 B;
vec4 cell(vec2 c){ return Q<.5 ? texelFetch(D,ivec2(clamp(c,vec2(0.),N-1.)),0) : texelFetch(E,ivec2(clamp(c,vec2(0.),vec2(6.,7.))),0); }
vec3 dye(float i){ vec3 p[10]=vec3[10](${DYES.map(c => `vec3(${c.join(',')})`).join(',')}); return p[int(i*255.+.5)]; }
float n1(vec2 p){ return fract(sin(dot(p,vec2(12.98,78.23)))*43758.5); }
void main(){
  vec2 s=(gl_FragCoord.xy-.5*R)/R.x; s.y=-s.y;
  float fold=F*(sin(s.x*9.+s.y*2.+T*.35)+.6*sin(s.x*17.-s.y*3.-T*.22));
  vec2 dfold=F*vec2(9.*cos(s.x*9.+s.y*2.+T*.35)+10.*cos(s.x*17.-s.y*3.-T*.22),2.*cos(s.x*9.+s.y*2.+T*.35));
  s.x+=fold*.010; s.y+=fold*.006;
  vec2 p=C+s*Z; vec2 size=Q<.5?N:vec2(7.,8.);
  vec3 col=B*(1.-.35*dot(s,s)); float px=Z/R.x;
  vec2 c=floor(p), f=p-c-.5;
  bool inX=p.x>0.&&p.x<size.x; bool woven=Q<.5 ? p.y>0.&&p.y<W : p.y>0.&&p.y<size.y;
  vec4 t=cell(c);
  float rad=Q<.5?.47:.36; vec3 L=normalize(vec3(-.45,-.55,.75));
  float best=-9.; vec3 nor=vec3(0.,0.,1.); vec3 paint=col; float hit=0.;
  bool warpHere=inX && (Q<.5 || t.g>0.), weftHere=woven && (Q<.5?inX:true) && (Q<.5||t.b>0.);
  // the thread that goes down
  if(warpHere && p.y>-60.){
    float a=woven?(t.r*2.-1.):0., b=woven?(cell(c+vec2(0.,sign(f.y))).r*2.-1.):0.;
    if(Q>.5&&t.b<.001)a=0.; float k=smoothstep(.12,.5,abs(f.y)); float h=mix(a,(a+b)*.5,k);
    float x=f.x/rad; if(abs(x)<1.){ float z=h*.42+sqrt(1.-x*x)*.5; float tw=sin((f.y*9.+f.x*7.+c.y*9.)*6.283*.5);
      best=z; nor=normalize(vec3(x*.9+tw*.10,-(b-a)*sign(f.y)*.5*step(.12,abs(f.y))+tw*.12,1.)); paint=dye(t.g)*(.93+.07*tw)*(woven?1.:1.); hit=1.; }
  }
  if(weftHere){
    float a=-(t.r*2.-1.), b=-(cell(c+vec2(sign(f.x),0.)).r*2.-1.); if(Q>.5&&t.g<.001)a=0.;
    float k=smoothstep(.12,.5,abs(f.x)); float h=mix(a,(a+b)*.5,k); float y=f.y/rad;
    if(abs(y)<1.){ float z=h*.42+sqrt(1.-y*y)*.5; float tw=sin((f.x*9.+f.y*7.+c.x*9.)*6.283*.5);
      if(z>best){ best=z; nor=normalize(vec3(-(b-a)*sign(f.x)*.5*step(.12,abs(f.x))+tw*.12,y*.9+tw*.10,1.)); paint=dye(t.b)*(.93+.07*tw); hit=1.; } }
  }
  if(hit>.5){
    float fine=smoothstep(.55,.2,px); nor=normalize(mix(vec3(0.,0.,1.),nor,fine));
    nor=normalize(nor+vec3(-dfold*.035,0.));
    float d=max(dot(nor,L),0.); float sp=pow(max(dot(reflect(-L,nor),vec3(0.,0.,1.)),0.),18.);
    float ao=mix(1.,.45+.55*smoothstep(-.5,.7,best),fine);
    vec3 lit=paint*(.32+.95*d)*ao+sp*.10;
    lit*=.94+.06*n1(floor(p*7.));
    if(Q>.5){ float same=inX&&woven?t.a:0.; float mark=H>0.?step(.9,same):H<0.?step(same,.6)*step(.4,same):0.; float r=length(f);
      lit=mix(lit,lit*.38,A*(1.-mark)*step(.5,abs(H))); if(mark>.5) lit+=vec3(1.,.95,.8)*A*smoothstep(.42,.36,r)*smoothstep(.28,.34,r); }
    col=lit;
    if(Q<.5&&!woven){ float go=clamp((p.y-W)/70.,0.,1.); col=mix(col,B*.9,go*.35); col*=.82+.18*smoothstep(0.,5.,p.y-W);
      float edge=smoothstep(7.,0.,p.y-W); col*=1.-.35*edge; }
  } else if(Q<.5&&inX&&!woven) col*=.8;
  else if(Q>.5) col*=.86+.14*n1(floor(gl_FragCoord.xy));
  o=vec4(pow(col,vec3(.95)),1.);
}`;

export const make: MakeWorld = (stage, go) => {
  const off = style(`
  .loom{position:absolute;inset:0;color:#fff;font:500 18px/1.4 Bricolage,sans-serif;background:#a3151c}
  .loom .scene{position:absolute;inset:0;transition:opacity .35s;pointer-events:none;opacity:0;visibility:hidden}
  .loom[data-at=today] .today,.loom[data-at=level] .level,.loom[data-at=lesson] .lesson{opacity:1;visibility:visible}
  .loom .scene>*{pointer-events:auto}
  .loom .tag{position:absolute;left:24px;right:24px;background:#f6f1e4;color:#1c1413;padding:20px 20px 18px;box-shadow:0 1px 0 #fff inset,0 10px 24px #3a050866;outline:2px dashed #a3151c99;outline-offset:-8px}
  .loom h1{font:800 40px/1 Bricolage,sans-serif;letter-spacing:-.03em;font-stretch:80%}
  .loom .go{display:block;width:100%;margin-top:14px;height:60px;background:#a3151c;color:#fff;font:800 21px Bricolage,sans-serif}
  .loom .low{position:absolute;left:24px;right:24px;bottom:28px;display:flex;justify-content:space-between;align-items:end;gap:16px}
  .loom .far{font:800 54px/.9 Bricolage,sans-serif;letter-spacing:-.04em}
  .loom .bands{position:absolute;inset:0}
  .loom .band{position:absolute;left:0;max-width:78%;min-height:52px;background:#f6f1e4;color:#1c1413;padding:9px 16px;text-align:left;font-weight:750;line-height:1.15;box-shadow:0 6px 14px #0006}
  .loom .band small{display:block;font-weight:500;font-size:15px}
  .loom .key{height:52px;padding:0;min-width:0;background:#f6f1e4;color:#1c1413;font:700 23px Bricolage,sans-serif}.loom .key:last-child{font-size:15px}
  .loom .keys{display:grid;grid-template-columns:repeat(6,1fr);gap:4px}
  .loom .answer{height:58px;font:800 46px/58px Bricolage,sans-serif;text-align:center}
  .loom .sheet{position:absolute;left:0;right:0;bottom:0;padding:12px 14px 24px;background:#1b1a3cee}
  .loom .say{min-height:78px;padding:6px 6px;line-height:1.3}
  .loom .q{position:absolute;left:24px;right:24px;top:26px;text-shadow:0 1px 12px #000a}.loom .lesson .q{left:0;right:0;top:0;padding:22px 60px 18px 24px;background:#1b1a3c}
  .loom .x{position:absolute;right:8px;top:8px;width:48px;height:48px;font-size:26px;z-index:2}`);
  const say = el('p', { class: 'say', role: 'status' }, 'Orange crosses orange, blue crosses blue. How many crossings belong together?');
  const answer = el('output', { class: 'answer', 'aria-label': 'Your answer' }, '?');
  const mark = new Spring(0, 60);
  let sign = 0;
  const root = el('div', { class: 'loom' },
    el('section', { class: 'scene today' },
      el('div', { class: 'tag', style: 'top:46%' }, el('p', {}, 'Your next rows'), el('h1', {}, next.title), el('p', { style: 'margin-top:8px' }, next.summary),
        el('button', { class: 'go', onclick: () => go('lesson') }, `Continue, ${next.minutes} minutes`)),
      el('div', { class: 'low' }, el('p', {}, el('span', { class: 'far' }, String(goalLeft)), ' lessons to the Attention paper'), el('button', { onclick: () => go('level'), style: 'text-decoration:underline' }, 'See the cloth'))),
    el('section', { class: 'scene level' }, el('div', { class: 'q' }, el('p', {}, `Level ${level.index}`), el('h1', {}, level.title)), el('button', { class: 'x', 'aria-label': 'Back', onclick: () => go('today') }, '×'),
      el('div', { class: 'bands' }, ...level.parts.map((part, i) => el('button', { class: 'band', style: `top:${23 + i * 18.5}%`, onclick: () => go('lesson') }, part.title, el('small', {}, `${part.about}. ${part.lessons.filter(l => l.index < DONE).length} of ${part.lessons.length}`))))),
    el('section', { class: 'scene lesson' }, el('div', { class: 'q' }, el('p', {}, 'A score for two lists'), el('h1', { style: 'font-size:33px' }, 'What is ', el('span', { class: 'm', style: 'white-space:nowrap' }, `[${U.join(', ')}] · [${V.join(', ')}]`), '?')), el('button', { class: 'x', 'aria-label': 'Close the lesson', onclick: () => go('today') }, '×'),
      el('div', { class: 'sheet' }, say, answer, keypad(text => { answer.textContent = text || '?'; }, value => {
        const { right, text, hint } = judge(value);
        say.textContent = right ? `That’s right. ${text}` : `Not yet. ${text} ${hint}`;
        sign = right ? 1 : value === 17 ? -1 : 0;
        mark.value = 0; mark.target = sign ? 1 : 0;
      }))));
  stage.append(root);

  const shader = new Shader(root, FRAG, { scale: 2 });
  const height = lessons.length * ROWS;
  const data = new Uint8Array(WARPS * height * 4);
  const noise = random(7);
  const onPath = new Set(goalPath.map(({ index }) => index));
  lessons.forEach((lesson, l) => {
    const kind = levels.findIndex(({ lessons }) => lessons.includes(lesson));
    for (let r = 0; r < ROWS; r++) for (let x = 0; x < WARPS; x++) {
      const y = l * ROWS + r, at = (y * WARPS + x) * 4;
      data[at] = over(kind, x, y, noise) ? 255 : 0;
      data[at + 1] = x > 1 && x < 5 && onPath.has(l) ? 9 : 0;
      data[at + 2] = l === levels[kind]!.lessons[0]!.index ? 0 : kind + 1;
      data[at + 3] = 255;
    }
  });
  shader.texture(0, 'D', data, WARPS, height);
  // Seven places across: 3 threads, a gap, 2 threads. Eight down: 1 thread, a gap, 5 threads.
  const small = new Uint8Array(7 * 8 * 4);
  for (let y = 0; y < 8; y++) for (let x = 0; x < 7; x++) {
    const warp = x < 3 ? 1 : x > 3 && x < 6 ? 2 : 0, weft = y === 0 ? 1 : y > 1 && y < 7 ? 2 : 0, at = (y * 7 + x) * 4;
    small.set([warp && weft && warp === weft ? 255 : 0, [0, 5, 7][warp]!, [0, 5, 7][weft]!, warp && weft ? (warp === weft ? 255 : 128) : 0], at);
  }
  shader.texture(1, 'E', small, 7, 8);
  const cam = { x: new Spring(WARPS / 2, 50), y: new Spring(DONE * ROWS, 50), z: new Spring(WARPS * 0.98, 50), f: new Spring(1, 50) };
  let deep = false, moment: Moment = 'today';
  const stop = loop((dt, time) => {
    const tall = root.clientHeight / root.clientWidth;
    const want = { today: [WARPS / 2, DONE * ROWS + 0.17 * WARPS * tall, WARPS * 1.0, 1], level: [WARPS / 2, 45 * ROWS + 31, 88, 0.5], lesson: deep ? [3, 5.6, 8.6, 0] : [30, DONE * ROWS - 2, 6, 0] }[moment] as number[];
    if (moment === 'lesson' && !deep && cam.z.value < 9) { deep = true; cam.x.value = 3; cam.y.value = 4; cam.z.value = 9; }
    if (moment !== 'lesson' && deep) { deep = false; cam.x.value = 30; cam.y.value = DONE * ROWS; }
    [cam.x.target, cam.y.target, cam.z.target, cam.f.target] = want as [number, number, number, number];
    shader.set('C', cam.x.step(dt), cam.y.step(dt)); shader.set('Z', cam.z.step(dt)); shader.set('F', cam.f.step(dt));
    shader.set('N', WARPS, height); shader.set('W', DONE * ROWS); shader.set('Q', deep ? 1 : 0); shader.set('H', sign); shader.set('A', clamp(mark.step(dt)));
    shader.set('B', ...(deep ? [0.1, 0.1, 0.22] : [0.6, 0.06, 0.08]) as [number, number, number]);
    shader.draw(dt, time);
  });
  return { show(to) { moment = to; root.dataset.at = to; }, destroy() { stop(); off(); } };
};
void step;
