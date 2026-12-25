/** FERRO. One idea: a formula is a field, and a black liquid makes the field visible. Its spikes are always the real values. */
import { DONE, goalLeft, judge, level, next, U, V } from '../shared/content.ts';
import { clamp, el, keypad, loop, Shader, Spring, style, type MakeWorld, type Moment } from '../shared/kit.ts';

const FRAG = `
uniform float M, L, G, P; uniform vec2 F;
float sm(float a,float b,float k){float h=max(k-abs(a-b),0.)/k;return min(a,b)-h*h*k*.25;}
// height of the liquid. Spikes stand on a hexagonal grid and are as high as the field there.
float field(vec2 p){
  float r=length(p-F*.6);
  float calm=.55*exp(-1.1*dot(p,p))*(1.+.25*sin(T*.9))+.35*exp(-3.*r*r);
  float x=p.x*1.5,y=p.y*1.5; float lv= P<.5? .8*exp(-dot(p,p)*.7)*(.6+.4*sin(atan(p.y,p.x)*3.+T*.5)) : P<1.5? .55*(.5+.5*cos(x*2.)*cos(y*2.))*exp(-dot(p,p)*.4) : P<2.5? .8*exp(-pow(p.x+p.y,2.)*3.)*exp(-dot(p,p)*.25) : .7*exp(-pow(length(p)-1.,2.)*8.);
  return mix(calm,lv,M);
}
float H(vec2 p){
  float pool=.24*(1.-smoothstep(1.55,1.95,length(p*vec2(1.,.92))+.05*sin(atan(p.y,p.x)*4.+T*.4)));
  if(L>.01){ // counted spikes: G=0 pairs 3x1 and 2x5, G=1 crosses 3x5 and 2x1
    float s=.36, h=0.; vec2 a=mix(vec2(3.,1.),vec2(3.,5.),G), b=mix(vec2(2.,5.),vec2(2.,1.),G);
    vec2 q=(p-vec2(-1.22,.72))/vec2(s,-s), i=clamp(floor(q+.5),vec2(0.),a-1.); h=exp(-length(q-i)*5.2)*.62;
    q=(p-vec2(.62,.72))/vec2(s,-s); i=clamp(floor(q+.5),vec2(0.),b-1.); h=max(h,exp(-length(q-i)*5.2)*.62);
    pool=mix(pool,.10*(1.-smoothstep(1.5,1.9,length(p))),L); return pool+h*L; }
  vec2 g=vec2(1.,1.732)*.23; vec2 a=mod(p,g)-g*.5,b=mod(p-g*.5,g)-g*.5; vec2 c=dot(a,a)<dot(b,b)?a:b; vec2 id=p-c;
  float f=field(id); float d=length(c)/.115; return pool+f*(.25+.75*exp(-d*d*2.2*(.7+f)))*smoothstep(.0,.2,pool);
}
vec3 env(vec3 r){ float u=r.z; vec3 c=mix(vec3(.02,.02,.03),vec3(.10,.11,.14),smoothstep(-.1,.7,u));
  c+=vec3(1.,.96,.9)*1.5*smoothstep(.86,.93,u+.05*sin(r.x*4.)); c+=vec3(1.,.25,.08)*1.2*smoothstep(.16,.0,abs(r.x-.62))*smoothstep(-.2,.3,u); c+=vec3(.1,.45,1.)*.9*smoothstep(.14,.0,abs(r.x+.72))*smoothstep(-.2,.3,u); return c; }
void main(){
  vec2 s=(gl_FragCoord.xy-.5*R)/R.x; s.y-=mix(.06,.30,L)*1.; vec3 ro=vec3(0.,-3.5+1.6*L,3.1+1.*L), f=normalize(vec3(0.,.12,.15)-ro), x=vec3(1.,0.,0.), y=cross(x,f); y=cross(f,x)*-1.; y=normalize(cross(x,f));
  vec3 rd=normalize(f*1.35+x*s.x*1.+y*s.y*1.);
  float t=(1.25-ro.z)/rd.z; vec3 p; float hit=0.; for(int i=0;i<70;i++){ p=ro+rd*t; float d=p.z-H(p.xy); if(d<.004){hit=1.;break;} if(p.z<0.)break; t+=d*.42; }
  vec3 floorc=vec3(.90,.905,.92); float z=(0.-ro.z)/rd.z; vec2 q=(ro+rd*z).xy; float pool=H(q);
  vec3 c=floorc*(1.-.12*dot(s,s)); float sh=1.-smoothstep(1.4,2.5,length(q-vec2(.12,-.1))); c*=1.-.55*sh*sh;
  if(hit>.5&&p.z>.012){ vec2 e=vec2(.006,0.); vec3 n=normalize(vec3(H(p.xy-e.xy)-H(p.xy+e.xy),H(p.xy-e.yx)-H(p.xy+e.yx),2.*e.x)); vec3 r=reflect(rd,n); float fr=pow(1.-max(dot(-rd,n),0.),4.); c=env(r)*(.75+.8*fr)+vec3(.01); }
  o=vec4(pow(c,vec3(.9)),1.);
}`;

export const make: MakeWorld = (stage, go) => {
  const off = style(`
  .fer{position:absolute;inset:0;color:#0c0d10;font:450 18px/1.36 Geologica,sans-serif;background:#e6e7eb}
  .fer section{position:absolute;inset:0;opacity:0;visibility:hidden;transition:opacity .4s;pointer-events:none}.fer section>*{pointer-events:auto}
  .fer[data-at=today] .t,.fer[data-at=level] .l,.fer[data-at=lesson] .s{opacity:1;visibility:visible}
  .fer h1{font:250 46px/.98 Geologica,sans-serif;letter-spacing:-.05em}
  .fer .go{width:100%;height:64px;background:#0c0d10;color:#fff;border-radius:4px;font:500 19px Geologica;display:flex;justify-content:space-between;align-items:center;padding:0 20px}
  .fer .row{display:flex;justify-content:space-between;width:100%;min-height:58px;border-top:1px solid #0c0d1040;text-align:left;align-items:center;gap:12px;font-weight:500;line-height:1.2}.fer .row small{font-weight:350;font-size:14px;text-align:right}
  .fer .keys{display:grid;grid-template-columns:repeat(6,1fr);gap:1px;background:#0c0d1030}.fer .key{height:54px;background:#eff0f3;font:350 23px Geologica}.fer .key:last-child{background:#0c0d10;color:#fff;font-size:14px}
  .fer .x{position:absolute;right:6px;top:8px;width:48px;height:48px;font-size:26px;z-index:1}.fer .foot{position:absolute;left:22px;right:22px;bottom:24px}`);
  const say = el('p', { role: 'status', style: 'min-height:74px' }, 'Two fields, one for each place. How many spikes rise in all?');
  const answer = el('output', { 'aria-label': 'Your answer', style: 'display:block;height:56px;font:250 50px/1 Geologica' }, '');
  let cross = 0, part = 0;
  const root = el('div', { class: 'fer' },
    el('section', { class: 't' }, el('div', { style: 'position:absolute;left:22px;right:22px;top:30px' }, el('p', {}, 'Next'), el('h1', {}, next.title), el('p', { style: 'margin-top:10px' }, next.summary)),
      el('div', { class: 'foot' }, el('p', { style: 'margin-bottom:12px' }, `${goalLeft} lessons to the Attention paper. `, el('button', { onclick: () => go('level'), style: 'text-decoration:underline;min-height:0' }, 'This level')), el('button', { class: 'go', onclick: () => go('lesson') }, 'Continue', el('span', {}, `${next.minutes} min`)))),
    el('section', { class: 'l' }, el('button', { class: 'x', 'aria-label': 'Back', onclick: () => go('today') }, '×'), el('h1', { style: 'position:absolute;left:22px;right:60px;top:30px' }, level.title),
      el('div', { class: 'foot' }, ...level.parts.map((p, i) => el('button', { class: 'row', onclick: () => { part = i; }, ondblclick: () => go('lesson') }, p.title, el('small', {}, `${p.lessons.filter(l => l.index < DONE).length} of ${p.lessons.length}`))))),
    el('section', { class: 's' }, el('button', { class: 'x', 'aria-label': 'Close the lesson', onclick: () => go('today') }, '×'), el('h1', { style: 'position:absolute;left:22px;right:50px;top:30px;font-size:36px' }, 'What is ', el('span', { class: 'm' }, `[${U.join(', ')}] · [${V.join(', ')}]`), '?'),
      el('div', { class: 'foot' }, say, answer, keypad(t => { answer.textContent = t; }, value => { const { right, text, hint } = judge(value); say.textContent = right ? `That’s right. ${text}` : `Not yet. ${text} ${hint}`; cross = value === 17 ? 1 : 0; }))));
  stage.append(root);
  const shader = new Shader(root, FRAG, { scale: 1.6 });
  let moment: Moment = 'today';
  const s = { M: new Spring(0, 40), L: new Spring(0, 40), G: new Spring(0, 40), x: new Spring(0, 30), y: new Spring(0, 30) };
  root.addEventListener('pointermove', e => { s.x.target = (e.clientX - root.getBoundingClientRect().left) / root.clientWidth * 3 - 1.5; s.y.target = 1.6 - e.clientY / root.clientHeight * 3.4; });
  const stop = loop((dt, time) => {
    s.M.target = moment === 'level' ? 1 : 0; s.L.target = moment === 'lesson' ? 1 : 0; s.G.target = cross;
    shader.set('M', s.M.step(dt)); shader.set('L', clamp(s.L.step(dt))); shader.set('G', Math.round(s.G.step(dt))); shader.set('P', part); shader.set('F', s.x.step(dt), s.y.step(dt));
    shader.draw(dt, time);
  });
  return { show(to) { moment = to; root.dataset.at = to; }, destroy() { stop(); off(); } };
};
