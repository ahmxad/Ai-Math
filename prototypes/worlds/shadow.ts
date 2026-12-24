/** SHADOW. One idea: one thing, seen from different sides. A single solid throws a different sign on each wall, and a dot product is a shadow. */
import { DONE, goalLeft, judge, level, next, U, V } from '../shared/content.ts';
import { clamp, el, keypad, loop, Shader, Spring, style, type MakeWorld, type Moment } from '../shared/kit.ts';

const FRAG = `
uniform sampler2D A,B,C; uniform vec2 Y; uniform float S;
mat2 r2(float a){float c=cos(a),s=sin(a);return mat2(c,-s,s,c);}
float g(sampler2D t,vec2 p){ vec2 u=p*.5+.5; float o=max(max(abs(p.x),abs(p.y))-.98,0.); return (.5-texture(t,vec2(u.x,1.-u.y)).r)*.5+o; }
// The solid is all points that lie inside all three signs at once.
float solid(vec3 p){ return max(max(g(A,p.xy),g(B,vec2(-p.z,p.y))),g(C,vec2(p.x,-p.z))); }
float scene(vec3 p){ return solid(p); }
float march(vec3 ro,vec3 rd,float m){ float t=0.; for(int i=0;i<64;i++){ vec3 p=ro+rd*t; float b=max(max(abs(p.x),abs(p.y)),abs(p.z))-1.; float d=b>.12?b:solid(p)*.8; if(d<.004) return t; t+=max(d,.006); if(t>m) break; } return -1.; }
void main(){
  vec2 s=(gl_FragCoord.xy-.5*R)/R.x; s.y-=.10;
  
  vec3 ro=vec3(0.,0.,7.2), rd=normalize(vec3(s*vec2(1.),-1.45));
  ro.yz*=r2(-Y.y); rd.yz*=r2(-Y.y); ro.xz*=r2(-Y.x); rd.xz*=r2(-Y.x);
  // the room: three walls behind the solid. Each is lit by its own lamp, straight on.
  float w=2.15; vec3 pos; vec3 c; float tw=1e9; int k=0;
  float tx=(-w-ro.x)/rd.x, ty=(-w-ro.y)/rd.y, tz=(-w-ro.z)/rd.z;
  if(tx>0.){tw=tx;k=0;} if(ty>0.&&(tw>1e8||ty<tw)){tw=ty;k=1;} if(tz>0.&&(tw>1e8||tz<tw)){tw=tz;k=2;}
  float tq=max(max(tx>0.&&rd.x<0.?tx:0.,0.),0.); 
  tw=1e9; if(rd.x<0.) {tw=tx;k=0;} if(rd.y<0.&&ty<tw){tw=ty;k=1;} if(rd.z<0.&&tz<tw){tw=tz;k=2;}
  pos=ro+rd*tw;
  vec2 q=k==2?pos.xy:k==0?vec2(-pos.z,pos.y):vec2(pos.x,-pos.z);
  float m=k==2?texture(A,vec2(q.x*.5+.5,.5-q.y*.5)).r:k==0?texture(B,vec2(q.x*.5+.5,.5-q.y*.5)).r:texture(C,vec2(q.x*.5+.5,.5-q.y*.5)).r;
  if(max(abs(q.x),abs(q.y))>.99)m=0.;
  vec3 base=k==2?vec3(1.,.80,.30):k==0?vec3(.98,.52,.24):vec3(.95,.66,.32);
  float lamp=exp(-.11*dot(q,q)); c=base*(.18+.95*lamp); c=mix(c,c*vec3(.16,.07,.16),smoothstep(.42,.58,m));
  float ed=min(min(abs(pos.x+w)+(k==0?9.:0.),abs(pos.y+w)+(k==1?9.:0.)),abs(pos.z+w)+(k==2?9.:0.)); c*=.55+.45*smoothstep(0.,1.1,ed);
  float t=march(ro+rd*5.2,rd,4.4);
  if(t>0.){ vec3 p=ro+rd*(5.2+t); vec2 e=vec2(.012,-.012); vec3 n=normalize(e.xyy*solid(p+e.xyy)+e.yyx*solid(p+e.yyx)+e.yxy*solid(p+e.yxy)+e.xxx*solid(p+e.xxx));
    float d=max(dot(n,normalize(vec3(.5,.9,.7))),0.); vec3 r=reflect(rd,n); c=vec3(.20,.07,.13)*(.35+.7*d)+vec3(1.,.72,.3)*(pow(max(n.x,0.),2.)*.55+pow(max(n.z,0.),2.)*.75+pow(max(n.y,0.),2.)*.5)*.8+pow(max(dot(r,normalize(vec3(.6,.8,1.))),0.),22.)*.6; }
  o=vec4(pow(c,vec3(.92)),1.);
}`;

/** A sign as a soft mask: 1 inside, 0 outside, with a slope between that the shader uses as a distance. */
function sign(text: string, font: string, scale = 1): HTMLCanvasElement {
  const size = 256, canvas = el('canvas', { width: size, height: size }), c = canvas.getContext('2d')!;
  c.fillStyle = '#000'; c.fillRect(0, 0, size, size); c.fillStyle = '#fff'; c.textAlign = 'center'; c.font = font.replace('$', '200');
  const box = c.measureText(text), wide = box.actualBoundingBoxLeft + box.actualBoundingBoxRight, tall = box.actualBoundingBoxAscent + box.actualBoundingBoxDescent;
  c.filter = 'blur(5px)'; c.translate(size / 2, size / 2); c.scale((236 * scale) / wide, (236 * scale) / tall);
  c.fillText(text, (box.actualBoundingBoxLeft - box.actualBoundingBoxRight) / 2, (box.actualBoundingBoxAscent - box.actualBoundingBoxDescent) / 2);
  return canvas;
}

const drawn = (draw: (c: CanvasRenderingContext2D) => void) => { const canvas = el('canvas', { width: 256, height: 256 }), c = canvas.getContext('2d')!; c.fillRect(0, 0, 256, 256); c.fillStyle = '#fff'; c.filter = 'blur(5px)'; c.beginPath(); draw(c); c.fill(); return canvas; };
const disc = () => drawn(c => c.arc(128, 128, 116, 0, 7));
const arrow = () => drawn(c => { c.moveTo(12, 84); for (const [x, y] of [[132, 84], [132, 12], [246, 128], [132, 244], [132, 172], [12, 172]] as const) c.lineTo(x, y); });

export const make: MakeWorld = (stage, go) => {
  const off = style(`
  .sha{position:absolute;inset:0;color:#fff4d8;background:#1c0a16;font:500 18px/1.36 Hanken,sans-serif}
  .sha section{position:absolute;inset:0;opacity:0;visibility:hidden;transition:opacity .4s;pointer-events:none}.sha section>*{pointer-events:auto}
  .sha[data-at=today] .t,.sha[data-at=level] .l,.sha[data-at=lesson] .s{opacity:1;visibility:visible}
  .sha h1{font:900 47px/.92 Shoulders,sans-serif;text-transform:none;letter-spacing:-.01em}
  .sha .base{position:absolute;left:0;right:0;bottom:0;padding:22px 24px 28px;background:#1c0a16}
  .sha .go{width:100%;height:64px;background:#ffc94a;color:#1c0a16;font:800 21px Hanken;margin-top:14px}
  .sha .side{flex:1;min-height:74px;padding:8px;text-align:left;font-weight:700;line-height:1.12;border-top:4px solid #ffc94a55}.sha .side[aria-pressed=true]{border-color:#ffc94a}.sha .side small{display:block;font-weight:450;font-size:14px;margin-top:3px}
  .sha .keys{display:grid;grid-template-columns:repeat(6,1fr);gap:6px}.sha .key{height:50px;background:#3a1a2c;font:700 22px Hanken}.sha .key:last-child{background:#ffc94a;color:#1c0a16;font-size:15px}
  .sha .x{position:absolute;right:6px;top:6px;width:48px;height:48px;font-size:28px;z-index:1}
  .sha svg{position:absolute;left:0;top:14%;width:100%;height:46%}`);
  const say = el('p', { role: 'status', style: 'min-height:74px' }, 'Light falls straight down on the arrow (1, 5) and throws a shadow on the line of (3, 2). Shadow times length is the score.');
  const answer = el('output', { 'aria-label': 'Your answer', style: 'display:block;height:48px;font:900 48px/1 Shoulders' }, '');
  let side = 0;
  const views = [[0.62, 0.42], [0.05, 0.06], [1.5, 0.06], [0.05, 1.5]] as const;
  const names = level.parts.slice(0, 3);
  // The shadow of v on the line of u: (u·v)/|u|² = 1 of u, because 13 / 13 = 1.
  const K = 46, ox = 95, oy = 300, X = (p: readonly [number, number]) => `${ox + p[0] * K} ${oy - p[1] * K}`;
  const drawing = el('div', {});
  drawing.innerHTML = `<svg viewBox="0 0 390 390" role="img" aria-label="Two arrows from one point: (3, 2) and (1, 5). The shadow of the second on the first ends exactly at the tip of the first.">
   <path d="M${X([-1.5, -1])} L${X([6, 4])}" stroke="#ffc94a" stroke-opacity=".35" stroke-width="3"/>
   <path d="M${X([0, 0])} L${X([1, 5])} L${X([3, 2])} Z" fill="#ffc94a" fill-opacity=".16"/><path d="M${X([1, 5])} L${X([3, 2])}" stroke="#ffc94a" stroke-dasharray="3 7" stroke-width="3"/>
   <path d="M${X([0, 0])} L${X([3, 2])}" stroke="#0b0308" stroke-width="22" stroke-linecap="round"/><path d="M${X([0, 0])} L${X([3, 2])}" stroke="#ff8a3d" stroke-width="7" stroke-linecap="round"/>
   <path d="M${X([0, 0])} L${X([1, 5])}" stroke="#fff4d8" stroke-width="7" stroke-linecap="round"/><g fill="#fff4d8" font-family="Hanken" font-weight="700" font-size="19"><text x="${ox + 1.1 * K + 10}" y="${oy - 5 * K}">[1, 5]</text><text x="${ox + 3 * K + 16}" y="${oy - 2 * K + 22}">[3, 2]</text></g></svg>`;
  const root = el('div', { class: 'sha' },
    el('section', { class: 't' }, el('div', { class: 'base' }, el('p', {}, `Next, and then ${goalLeft - 1} more to the Attention paper`), el('h1', { style: 'margin-top:4px' }, next.title), el('p', { style: 'margin-top:6px' }, next.summary, ' ', el('button', { style: 'text-decoration:underline;min-height:0', onclick: () => go('level') }, 'Turn the solid')), el('button', { class: 'go', onclick: () => go('lesson') }, `Continue, ${next.minutes} minutes`))),
    el('section', { class: 'l' }, el('button', { class: 'x', 'aria-label': 'Back', onclick: () => go('today') }, '×'), el('div', { class: 'base' }, el('h1', {}, level.title), el('p', { style: 'margin:6px 0 12px' }, 'One solid, three shadows. Tap a side.'), el('div', { style: 'display:flex;gap:10px' }, ...names.map((p, i) => el('button', { class: 'side', onclick: () => { side = i + 1; } }, p.title, el('small', {}, `${p.lessons.filter(l => l.index < DONE).length} of ${p.lessons.length}`)))))),
    el('section', { class: 's', style: 'background:#1c0a16' }, el('button', { class: 'x', 'aria-label': 'Close the lesson', onclick: () => go('today') }, '×'), el('h1', { style: 'position:absolute;left:24px;right:50px;top:26px;font-size:40px' }, 'What is ', el('span', { class: 'm', style: 'white-space:nowrap' }, `[${U.join(', ')}] · [${V.join(', ')}]`), '?'), drawing,
      el('div', { class: 'base', style: 'padding:0 16px 18px' }, say, answer, keypad(t => { answer.textContent = t; }, value => { const { right, text, hint } = judge(value); say.textContent = right ? `That’s right. ${text}` : `Not yet. ${text} ${hint}`; }))));
  stage.append(root);
  const shader = new Shader(root, FRAG, { scale: 1.4 });
  void document.fonts.load('900 40px Shoulders').then(() => {
    shader.texture(0, 'A', arrow(), 0, 0, true); shader.texture(1, 'B', disc(), 0, 0, true); shader.texture(2, 'C', sign('W', '900 $px Shoulders'), 0, 0, true);
  });
  let moment: Moment = 'today', drag = [0, 0];
  const yaw = new Spring(0.62, 26), pitch = new Spring(0.42, 26);
  root.addEventListener('pointermove', e => { if (e.buttons || e.pointerType === 'touch') { drag[0]! += e.movementX * 0.006; drag[1]! += e.movementY * 0.006; } });
  const stop = loop((dt, time) => {
    if (moment !== 'level') side = 0;
    const [y, p] = views[side]!;
    yaw.target = clamp(y + drag[0]! + (side ? 0 : 0.12 * Math.sin(time * 0.5)), 0.03, 1.52); pitch.target = clamp(p + drag[1]!, 0.03, 1.52);
    shader.set('Y', yaw.step(dt), pitch.step(dt)); shader.set('S', 0);
    if (moment !== 'lesson') shader.draw(dt, time);
  });
  return { show(to) { moment = to; root.dataset.at = to; drag = [0, 0]; }, destroy() { stop(); off(); } };
};
