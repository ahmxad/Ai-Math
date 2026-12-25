/**
 * CLOTH. One idea: a cloth is a table, M = U · Vᵀ. Every crossing of two threads is one number.
 * The course is one cloth of 178 lessons. What you know is dyed, what comes is undyed, and between them the threads stand open: there you are.
 * There is one camera and one cloth. The threads of the question are the threads of the lesson that you fly into.
 */
import { DONE, goalLeft, judge, lessons, level, levels, next, type LessonCard } from '../shared/content.ts';
import { clamp, el, random, Shader, smooth, Spring, still, style, type MakeWorld, type Moment, loop } from '../shared/kit.ts';

const W = 208; // threads across
const R = 12; // rows of one lesson
const HEM = 58; // rows of the woven name of a unit

/** Every lesson is woven from a table: thread i, row j of the lesson, y of the unit. The value 0..1 says how often the dyed thread lies on top. */
type Table = (i: number, j: number, y: number, k: number, noise: () => number) => number;
const u = (i: number) => (i - 103.5) / 104;
const mod = (a: number, n: number) => ((a % n) + n) % n;
const wave = (x: number) => 0.5 + 0.5 * Math.sin(x);
const TABLES: readonly Table[] = [
  (i, j) => +(mod(i, 26) / 2 <= j), // lengths that grow by one
  (i, _, y, k) => mod(Math.floor(i / 6) * Math.floor(y / 4), k + 5) / (k + 4), // times table, what is left over
  (i, j, _, k) => mod(Math.floor((i * (k + 2)) / W) + (j > 5 ? 1 : 0), 2), // one whole in 2, 3, 4 … parts
  (i, j) => (j < 6 ? i % 10 : Math.floor(i / 10) % 10) / 9, // ones and tens
  (i, j) => +(Math.abs(i - 103.5) < (j + 1) ** 2 * 0.72), // squares
  (i, j, _, k) => mod(Math.floor(Math.abs(i - 103.5)) + j, k + 5) / (k + 4), // both sides the same
  (i, _, y, k) => mod(y * 2 - i * (k + 1), 24) / 24, // y = m x
  (i, _, y) => mod(y - 40 * u(i) ** 2, 16) / 16, // y = x²
  (i, _, _y, k) => mod(Math.log2(i + 1) * (k + 2), 1), // log
  (i, _, y) => mod(3 * i + 2 * y, 26) / 26, // all steps of an arrow [3, 2]
  (i, j, _, k) => +(mod(i, 5 + k) < 3 + k === mod(j, 6) < 1 + (k % 5)), // same place on same place
  (i, _, y, k) => mod(Math.floor(i / 13) * (k + 1) + Math.floor(y / 6) * 3, 7) / 6, // a table of numbers
  (i, _, y) => { const a = i % 24, b = y % 24; return a === b ? 1 : mod(a * b, 9) / 11; }, // turned, it stays the same
  (_i, _j, _y, k, noise) => +(noise() < (k + 1) / 7), // chance 1/7 … 6/7
  (i, _, y, k) => +(Math.abs(u(i) - 0.5 * Math.sin(y)) < 0.12 + k * 0.08), // around the middle
  (i, _, _y, k) => Math.exp(-(u(i) ** 2) * (3 + 5 * k)), // the bell
  (i, _, y) => mod((u(i) - y / 48 + 0.5) ** 2 * 14, 1), // a parabola and its tangents
  (i, _, _y, k) => mod(Math.abs(u(i)) ** (k + 1) * 9, 1), // powers
  (i, _, y) => wave(3 * Math.sin(u(i) * 6) + y / 4), // one curve in another
  (i, _, y) => mod(Math.abs(u(i)) * 8 - y / 12, 1), // back the way you came
  (i, _, y) => mod(5 * u(i) ** 2 + ((y - 30) / 22) ** 2, 1), // a valley from above
  (i, j, _, k) => +(mod(i, 26) < (j + k) * 1.4), // errors as lengths
  (i, _, y) => +(Math.abs(u(i) - 0.9 * (-0.86) ** (y / 3)) < 0.14), // steps down a valley
  (i, _, y) => 1 / (1 + Math.exp(-7 * (u(i) + (y - 24) / 24))), // sigmoid
  (i, _, y, k) => { const s = [0, 1, 2, 3].map(a => Math.exp((a * (k + 1)) / 4)), all = s.reduce((a, b) => a + b); let x = (i / W) * all, a = 0; while (a < 3 && x > s[a]!) x -= s[a++]!; return (a % 2 ? 0.15 : 0.85) + (y % 2) * 0.05; }, // shares
  (i, _, y) => wave(y / 10000 ** (Math.floor(i / 8) / 26) + (Math.floor(i / 4) % 2) * 1.57), // positions, as in the paper
  (i, _, y) => mod(Math.sin(Math.floor(i / 17) * 12.9 + Math.floor(y / 8) * 78.2) * 43758.5, 1), // who looks at whom
  (i, _, y) => mod(Math.sin(Math.floor(i / 17) * 4.9 + Math.floor(y / 8) * 7.2) * 43758.5, 1) ** 3, // the same, sharper
  (i, _, y) => wave((i % 26) / (1 + Math.floor(i / 26)) + y / 3), // eight heads
  (i, _, y) => (Math.floor(i / 3.5) <= y ? 0.9 : 0.06), // only the words before
  (i, _, y) => mod(Math.abs(i - 103.5) + Math.abs((y % 24) - 12), 12) / 12, // brackets in brackets
  (i, _, y, k) => { const a = Math.abs(mod(i, 52) - 26) / 26, b = Math.abs((y % 24) - 12) / 12, p = [1, 2, 9][k % 3]!; return mod((a ** p + b ** p) ** (1 / p) * 3, 1); }, // three ways to measure length
  (i, _, y) => clamp(0.5 + Math.exp(-((u(i) + 0.3) ** 2) * 9) - Math.exp(-((u(i) - 0.3) ** 2) * 9)) * (y % 2 ? 1 : 0.9), // two bells apart
  (i, _, y) => { const n = i / 26; return +(y % 48 < n * n * 0.75) * 0.5 + +(y % 48 < n * 6) * 0.4; }, // n and n²
  (i, _, y) => wave(i / 9) * wave(y / 5) * 0.6 + wave(i / 23) * wave(y / 11) * 0.4, // a table from very few threads
  (i, _, y, _k, noise) => { const t = y / 72; return clamp((1 - t) * +(Math.hypot(u(i) * 2.4, (y - 30) / 24) < 1) + t * noise()); }, // a picture that turns to noise
];

type RGB = readonly [number, number, number];
const hex = (s: string): RGB => [1, 3, 5].map(at => parseInt(s.slice(at, at + 2), 16)) as unknown as RGB;
const DYES = ['#c8321f', '#b87400', '#2447d8', '#0b7d58', '#c93a80', '#0a7f9c', '#6a35c9', '#8c1d3f'].map(hex);
const WARP = hex('#f6eedd');
const THEMES = {
  dark: { ground: '#0b0a14', ink: '#f6eedd', raw: hex('#2d2a44'), rawWarp: hex('#454063'), word: hex('#d9d2e8') },
  light: { ground: '#fbf7ee', ink: '#1b1830', raw: hex('#ddd3be'), rawWarp: hex('#efe7d6'), word: hex('#3a3350') },
};

const FRAG = `
uniform sampler2D D, A, B; uniform vec3 C; uniform vec2 N, E; uniform float P, G, O, L, W0, F, U, KX, KY, DY; uniform vec4 K, S; uniform vec3 GR, HOT, COLD, RW, RP;
float h1(vec2 p){return fract(sin(dot(p,vec2(41.3,289.1)))*45758.5);}
float n1(float x){float i=floor(x),f=fract(x);f=f*f*(3.-2.*f);return mix(h1(vec2(i,1.)),h1(vec2(i+1.,1.)),f);}
float n2(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h1(i),h1(i+vec2(1,0)),f.x),mix(h1(i+vec2(0,1)),h1(i+vec2(1,1)),f.x),f.y);}
// One thread of three plies. x: across, from -1 to 1. l: along. Gives colour and normal (across, along, up).
vec3 yarn(float x,float l,vec3 c,float fine,out vec3 n){
  float a=asin(clamp(x,-1.,1.)); float ph=l*3.1+a*.95; float ply=abs(fract(ph)-.5)*2.; float groove=smoothstep(0.,.55,ply);
  float hair=n2(vec2(ph*17.,l*2.3-a*3.))*.6+n2(vec2(ph*41.,l*5.))*.4;
  n=normalize(vec3(x*.95+(ply<.99?cos(ph*6.283)*.30*fine:0.),cos(ph*6.283)*.20*fine,sqrt(max(1.-x*x,0.))+.25));
  return c*mix(1.,(.62+.38*groove)*(.80+.36*hair),fine); }
// Height and slope of a thread that climbs by h between a and b. The sum of a few of these is one thread of the question. (No arrays: the Pixel's compiler refuses them.)
vec2 climb(float x,float a,float b,float h){ float t=clamp((x-a)/(b-a),0.,1.); return h*vec2(t*t*(3.-2.*t),6.*t*(1.-t)/(b-a)); }
void main(){
  vec2 s=(gl_FragCoord.xy-.5*R)/R.x; float f=1.25, cp=cos(P), sp=sin(P);
  vec3 d=vec3(s.x,s.y*cp+f*sp,s.y*sp-f*cp); vec3 g=GR; float haze=0.;
  if(d.z>-.02){ o=vec4(g,1.); return; }
  float hgt=C.z*f*cp, t=hgt/-d.z; vec2 p=vec2(C.x,C.y-hgt*sp/cp)+t*d.xy; haze=smoothstep(1.5,9.,t*f/C.z);
  // the cloth hangs in soft folds, stronger from far away
  float am=F*(1.-L); float fo=sin(p.x*.045+p.y*.013)+.55*sin(p.x*.083-p.y*.021+1.7); vec2 df=vec2(.045*cos(p.x*.045+p.y*.013)+.55*.083*cos(p.x*.083-p.y*.021+1.7),.013*cos(p.x*.045+p.y*.013)-.55*.021*cos(p.x*.083-p.y*.021+1.7));
  p+=am*vec2(fo*.8,fo*.5); vec2 pw=fwidth(p); // before the cloth is cut: across a cut this would jump
  bool open=G>.02&&p.y>W0&&p.y<W0+G; float row=p.y>W0+G?p.y-G:p.y; float k=1.,dimm=1.;
  if(open){ float q=(p.y-W0)/G; float a=O*pow(sin(3.14159*q),.62); float dx=p.x-N.x*.5; float half_=C.z*.72; if(abs(dx)<a){ float e=(a-abs(dx)); o=vec4(g*(1.-.35*exp(-e*.35)*step(.3,g.r)),1.); return; } k=half_/(half_-a); p.x=N.x*.5+sign(dx)*(abs(dx)-a)*k; dimm=.55+.45*smoothstep(.0,.12,min(q,1.-q)); }
  if(p.x<0.||p.x>N.x||row<0.||row>N.y){ o=vec4(g,1.); return; }
  // loosened for the question: the two groups move apart
  float gap=.62*L; vec2 rel=vec2(p.x-KX,row-KY); vec2 c; bool gx=false,gy=false;
  c.x=rel.x<3.?rel.x:rel.x-gap; if(rel.x>3.&&rel.x<3.+gap) gx=true;
  // rows grow upward: five blue rows below, the orange one on top
  c.y=rel.y<5.?rel.y:rel.y-gap; if(rel.y>5.&&rel.y<5.+gap) gy=true;
  if(L<.001){ c=rel; gx=gy=false; }
  vec2 id=floor(c); vec2 q=c-id-.5; bool inX=id.x>-.5&&id.x<4.5, inY=id.y>-.5&&id.y<5.5; float ends=1.; vec2 cell=id+vec2(KX,KY);
  vec2 fw=vec2(pw.x*k,pw.y); float px=max(fw.x,fw.y); if(open) px=max(dFdx(gl_FragCoord.x)*C.z/R.x*k,.0);
  float fine=smoothstep(.42,.16,px);
  float wick=W0+DY*(3.*n1(cell.x*.37)+1.4*h1(vec2(cell.x,3.))); bool dyed=!open&&row<wick;
  vec2 uv=vec2(p.x,row)/N; vec3 flat_=dyed?texture(A,uv).rgb:texture(B,uv).rgb;
  vec3 ld=normalize(vec3(-.62,.45,.62)); vec3 col=flat_; float shade=1.;
  if(fine>.001){
    vec4 T0=texelFetch(D,ivec2(clamp(cell,vec2(0.),N-1.)),0);
    float up=T0.r*2.-1.;
    float vy=texelFetch(D,ivec2(clamp(cell+vec2(0.,sign(q.y)),vec2(0.),N-1.)),0).r*2.-1., vx=texelFetch(D,ivec2(clamp(cell+vec2(sign(q.x),0.),vec2(0.),N-1.)),0).r*2.-1.;
    float r=mix(.5,.40,L); vec3 warp=dyed?vec3(${WARP.map(v => (v / 255).toFixed(3)).join(',')}):up>0.?texelFetch(B,ivec2(clamp(cell,vec2(0.),N-1.)),0).rgb:RW, weft=dyed?T0.gba:RP;
    float lb=0.;
    if(L>0.){ if(inX) warp=mix(warp,id.x<2.5?HOT:COLD,smoothstep(0.,.8,L*2.2-(5.5-id.y)*.12)); if(inY) weft=mix(weft,id.y>4.5?HOT:COLD,smoothstep(0.,.8,L*2.2-id.x*.14)); }
    float A1=open?0.:up*.34, B1=open?0.:vy*.34, A2=-up*.34, B2=-vx*.34; float ty=abs(q.y),tx=abs(q.x);
    vec2 hx=vec2(0.), hy=vec2(0.); fw.x=1.;
    if(L>0.){ // the threads end at their numbers
      float o1=id.y>4.5||gy?-.34:.34, o2=-o1; // a thread across lies under its own colour and over the other
      hx=climb(rel.x,-.4,.5,o1)+climb(rel.x,2.5,3.+gap*.5,-o1)+climb(rel.x,3.+gap*.5,3.5+gap,o2)+climb(rel.x,4.5+gap,5.5+gap,-o2);
      float v1=id.x>2.5?.34:-.34; hy=climb(rel.y,-.5,.5,v1)+climb(rel.y,4.5,5.+gap*.5,-v1)+climb(rel.y,5.+gap*.5,5.5+gap,-v1);
      ends=mix(1.,smoothstep(-.34,-.24,rel.x)*(1.-smoothstep(5.86,5.96,rel.x)),L); fw.x=mix(1.,smoothstep(-1.15,-.35,rel.y)*(1.-smoothstep(6.86,6.96,rel.y)),L); }
    float hw=mix(A1,B1,ty*ty*(3.-2.*ty)), hf=mix(A2,B2,tx*tx*(3.-2.*tx)), sw=(B1-A1)*6.*ty*(1.-ty)*sign(q.y), sf=(B2-A2)*6.*tx*(1.-tx)*sign(q.x); hw=mix(hw,hy.x,L); hf=mix(hf,hx.x,L); sw=mix(sw,hy.y,L); sf=mix(sf,hx.y,L); float best=-9.; vec3 n=vec3(0.,0.,1.); col=g; float bz=-9.,shadow=1.;
    float fadeX=(inX?1.:1.-L)*fw.x, fadeY=(inY?1.:1.-L)*ends; float al=0.;
    bool wa=!gx&&fadeX>.01, we=!open&&!gy&&fadeY>.01; float xa=q.x/r, ya=q.y/r; float zw=-9.,zf=-9.;
    if(wa&&abs(xa)<1.) zw=hw+sqrt(1.-xa*xa)*.42; if(we&&abs(ya)<1.) zf=hf+sqrt(1.-ya*ya)*.42;
    if(zw>zf&&zw>-8.){ vec3 y=yarn(xa,(open?p.y:row)*.55+cell.x*.37,warp,fine*(open?.4:1.),n); n.y-=sw*.7; col=y; al=fadeX; if(we&&zf<0.)shadow=1.; float over=smoothstep(.62,.30,abs(q.y)-0.); shadow=1.-.0*over; best=zw; }
    else if(zf>-8.){ vec3 y=yarn(ya,p.x*.55+cell.y*.37,weft,fine,n); n=vec3(n.y,n.x,n.z); n.x-=sf*.7; col=y; al=fadeY; best=zf; }
    // what lies deeper gets less light
    float ao=.42+.58*smoothstep(-.42,.62,best); n=normalize(n); float df_=max(dot(n,ld),0.); float spc=pow(max(dot(reflect(-ld,n),vec3(0.,0.,1.)),0.),22.);
    if(best<-8.){ col=L>.5||open?g:g*.6; } else col=mix(g,col*(.22+1.12*df_)*ao*mix(1.38,1.08,L)+spc*.10*fine,al);
    if(L>.01&&best>-8.){ float wx=smoothstep(2.9,3.1+gap,rel.x), wy=smoothstep(4.9,5.1+gap,rel.y), b=mix(mix(K.z,K.w,wx),mix(K.x,K.y,wx),wy); col*=mix(1.,mix(.40,1.2,b),U*L); }
    // the four blocks of the question, and one stitch on every crossing that counts
    if(L>.01&&inX&&inY&&!gx&&!gy&&best>-8.){ float b=id.y>4.5?(id.x<2.5?K.x:K.y):(id.x<2.5?K.z:K.w), ok=id.y>4.5?(id.x<2.5?S.x:S.y):(id.x<2.5?S.z:S.w); 
      vec2 a=abs(q); float x1=abs(a.x-a.y)*.7071, len=max(a.x,a.y); float st=smoothstep(.085,.055,x1)*step(len,.27); float sh=smoothstep(.13,.06,abs(abs(q.x-.02)-abs(q.y+.03))*.7071)*step(max(abs(q.x-.02),abs(q.y+.03)),.29);
      vec3 ink=vec3(1.,.97,.88); col=mix(col,col*.35,sh*b*(1.-st)); col=mix(col,ink*(.80+.25*n2(q*60.)),st*b); }
    col=mix(flat_*.93,col,fine);
  }
  vec3 fn=normalize(vec3(-df*am*9.,1.)); shade=.50+.62*max(dot(fn,ld),0.)/.62*.80; col*=mix(1.,shade,am>0.?1.:0.);
  if(!open){ float e=min(abs(p.y-W0),G>1.?abs(p.y-W0-G):99.); col*=1.-.0*e; }
  col=mix(col*dimm,g,haze); o=vec4(col,1.);
}`;

/** Single-line letters for the loose thread: points of a smooth curve, x-height 1. Only the letters of this title are drawn so far. */
const LETTERS: Record<string, readonly (readonly [number, number])[]> = {
  A: [[0, 0.1], [0.35, 0.35], [0.85, 1.5], [1.15, 2.25], [1.3, 2.2], [1.4, 1.2], [1.5, 0.1], [1.35, 0.62], [0.95, 0.86], [0.7, 0.72], [1.0, 0.62], [1.7, 0.7], [1.95, 0.6]],
  s: [[0, 0.3], [0.35, 0.72], [0.55, 1.1], [0.6, 0.85], [0.82, 0.45], [0.66, 0.06], [0.3, 0.06], [0.24, 0.2], [0.6, 0.08], [1.0, 0.3]],
  c: [[0, 0.3], [0.25, 0.62], [0.62, 1.0], [0.9, 0.84], [0.78, 0.76], [0.6, 0.98], [0.28, 0.72], [0.28, 0.24], [0.6, 0.0], [1.05, 0.3]],
  o: [[0, 0.3], [0.25, 0.6], [0.62, 1.0], [0.3, 0.78], [0.24, 0.28], [0.55, 0.0], [0.92, 0.32], [0.88, 0.8], [0.62, 1.0], [0.78, 0.84], [1.15, 0.86]],
  r: [[0, 0.3], [0.2, 0.7], [0.32, 1.12], [0.42, 0.95], [0.72, 0.93], [0.7, 0.5], [0.76, 0.1], [0.95, 0.06], [1.2, 0.3]],
  e: [[0, 0.3], [0.35, 0.42], [0.76, 0.72], [0.62, 1.02], [0.32, 0.78], [0.28, 0.28], [0.56, 0.0], [1.0, 0.3]],
  f: [[0, 0.3], [0.35, 0.8], [0.72, 1.85], [0.62, 2.25], [0.42, 1.9], [0.42, 0.6], [0.4, -0.65], [0.55, -0.8], [0.66, -0.35], [0.5, 0.12], [0.75, 0.22], [1.0, 0.3]],
  t: [[0, 0.3], [0.25, 0.8], [0.44, 1.75], [0.42, 1.0], [0.42, 0.25], [0.62, 0.0], [0.95, 0.3]],
  w: [[0, 0.3], [0.2, 0.75], [0.28, 1.0], [0.28, 0.35], [0.5, 0.0], [0.75, 0.35], [0.82, 0.95], [0.84, 0.35], [1.05, 0.0], [1.32, 0.4], [1.34, 1.0], [1.45, 0.84], [1.75, 0.86]],
  l: [[0, 0.3], [0.35, 0.9], [0.66, 1.9], [0.52, 2.25], [0.36, 1.8], [0.38, 0.4], [0.58, 0.0], [0.92, 0.3]],
  i: [[0, 0.3], [0.2, 0.7], [0.3, 1.0], [0.3, 0.35], [0.48, 0.0], [0.8, 0.3]],
};
function write(text: string): { points: [number, number][]; width: number; dots: [number, number][]; bars: [number, number][] } {
  const points: [number, number][] = [], dots: [number, number][] = [], bars: [number, number][] = [];
  let x = 0;
  for (const letter of text) {
    if (letter === ' ') { x += 0.62; continue; }
    const shape = LETTERS[letter]!;
    for (const [px, py] of shape.slice(points.length && text[text.indexOf(letter) - 1] !== ' ' ? 1 : 0)) points.push([x + px + py * 0.2, py]);
    if (letter === 'i') dots.push([x + 0.3 + 1.5 * 0.2, 1.5]);
    if (letter === 't') bars.push([x + 0.42 + 1.2 * 0.2, 1.2]);
    x += shape.at(-1)![0];
  }
  return { points, width: x, dots, bars };
}
/** A smooth curve through all points (centripetal enough for writing), as many small steps. */
function curve(points: readonly (readonly [number, number])[], steps = 9): [number, number][] {
  const out: [number, number][] = [];
  for (let i = 0; i < points.length - 1; i++) {
    const [a, b, c, d] = [points[Math.max(0, i - 1)]!, points[i]!, points[i + 1]!, points[Math.min(points.length - 1, i + 2)]!];
    for (let n = 0; n < steps; n++) { const t = n / steps; out.push([0, 1].map(j => 0.5 * (2 * b[j]! + (c[j]! - a[j]!) * t + (2 * a[j]! - 5 * b[j]! + 4 * c[j]! - d[j]!) * t * t + (3 * b[j]! - a[j]! - 3 * c[j]! + d[j]!) * t ** 3)) as [number, number]); }
  }
  out.push([...points.at(-1)!]);
  return out;
}

export const make: MakeWorld = (stage, go) => {
  const theme = document.documentElement.dataset.theme === 'day' ? THEMES.light : THEMES.dark;
  const off = style(`
  .clo{position:absolute;inset:0;background:${theme.ground};color:${theme.ink};font:500 18px/1.4 Familjen,sans-serif;overflow:hidden;touch-action:none;user-select:none}
  .clo canvas.fill,.clo .thread{position:absolute;inset:0;width:100%;height:100%}.clo .thread{pointer-events:none}
  .clo .in{position:absolute;opacity:0;visibility:hidden;transition:opacity .25s,visibility .25s}.clo[data-at=today] .t,.clo[data-at=level] .l,.clo[data-at=lesson] .s{opacity:1;visibility:visible;transition-delay:.45s}
  .clo .shuttle{position:absolute;left:50%;width:236px;height:68px;margin-left:-118px;background:#f39a1b;color:#1b1206;font:700 20px Familjen;clip-path:path('M0 34 C50 0 80 0 118 0 C156 0 186 0 236 34 C186 68 156 68 118 68 C80 68 50 68 0 34Z')}
  .clo h1.off{position:absolute;width:1px;height:1px;overflow:hidden;clip-path:inset(50%)}
  .clo .hem{position:absolute;left:0;width:100%;min-height:48px;text-align:left}.clo .hem span{position:absolute;left:5.4%;font:600 17px/1 Familjen;color:#f6eedd}.clo .hem.raw span{color:${theme.word ? `rgb(${theme.word.join()})` : ''}}
  .clo .here{left:0;height:30px;padding:0 14px 0 16px;background:#f39a1b;color:#1b1206;font:700 16px/30px Familjen;clip-path:polygon(0 0,92% 0,100% 50%,92% 100%,0 100%)}
  .clo .tab{background:${theme.ground};color:${theme.ink};min-height:44px;min-width:44px;padding:0 14px;font:600 17px Familjen}
  .clo .num{position:absolute;font:500 40px/1 KaTeX_Main;transform:translate(-50%,-50%)}
  .clo .block{position:absolute;outline-offset:4px}.clo .shuttle:focus-visible{outline:3px solid #1b1206;outline-offset:-16px}
  .clo .foot{left:20px;right:20px;bottom:18px}.clo .sum{font:500 27px/1.2 KaTeX_Main;min-height:34px}
  .clo .check{width:100%;height:56px;margin-top:10px;background:${theme.ink};color:${theme.ground};font:700 19px Familjen;border-radius:2px}.clo .check:disabled{background:none;color:${theme.ink};border:1px solid ${theme.ink}66}
  @media (max-height:640px){.clo p{font-size:16px;line-height:1.3}.clo .t span{display:none}.clo .num{font-size:32px}.clo .foot{bottom:12px}.clo .check{height:48px;margin-top:4px}.clo .sum{font-size:23px;min-height:28px}}
  .clo[data-was=right] .help{display:none}.clo[data-was=right] .check{background:#f39a1b;color:#1b1206}`);

  // ---- the cloth -------------------------------------------------------------------------------------------------
  const parts = levels.flatMap(({ parts }) => parts);
  const starts: number[] = [], hems: number[] = [];
  let rows = 0;
  parts.forEach((part, p) => { hems[p] = rows; rows += HEM; for (const lesson of part.lessons) { starts[lesson.index] = rows; rows += R; } });
  const data = new Uint8Array(W * rows * 4), flat = new Uint8Array(W * rows * 4), raw = new Uint8Array(W * rows * 4), noise = random(11);
  const put = (i: number, y: number, over: boolean, dye: RGB, word = false) => {
    const at = (y * W + i) * 4;
    data.set([over ? 255 : 0, ...dye], at);
    flat.set([...(over ? WARP : dye), 255], at);
    raw.set([...(over ? (word ? theme.word : theme.rawWarp) : theme.raw), 255], at);
  };
  const pen = el('canvas', { width: W, height: HEM }).getContext('2d', { willReadFrequently: true })!;
  const lineOf = (title: string) => { pen.font = '700 21px Familjen'; const lines = ['']; for (const word of title.split(' ')) { const longer = `${lines.at(-1)} ${word}`.trim(); if (pen.measureText(longer).width > W - 22) lines.push(word); else lines[lines.length - 1] = longer; } return lines; };
  /** A name, woven: the pale threads lie on top wherever there is ink. */
  function hem(title: string) {
    pen.fillStyle = '#000'; pen.fillRect(0, 0, W, HEM); pen.fillStyle = '#fff'; pen.textBaseline = 'alphabetic';
    pen.font = '700 21px Familjen';
    const lines = lineOf(title);
    lines.forEach((line, i) => pen.fillText(line, 11, (lines.length > 1 ? 18 : 26) + i * 18));
    return pen.getImageData(0, 0, W, HEM).data;
  }
  function weave() {
    parts.forEach((part, p) => {
      const dye = DYES[levels.findIndex(({ parts }) => parts.includes(part))]!, words = hem(part.title);
      for (let y = 0; y < HEM; y++) for (let i = 0; i < W; i++) { const ink = words[((HEM - 1 - y) * W + i) * 4]! > 118; put(i, hems[p]! + y, ink, dye, ink); }
      part.lessons.forEach((lesson, k) => { for (let j = 0; j < R; j++) for (let i = 0; i < W; i++) { const v = TABLES[p]!(i, j, k * R + j, k, noise); put(i, starts[lesson.index]! + j, 1 - v > (((j * 3 + i) % 8) + 0.5) / 8, dye); } });
    });
  }
  const at = (l: LessonCard | undefined) => (l ? starts[l.index]! : rows);
  const KX = 105, KY = at(next); // the five threads and six rows of the question

  // ---- what stands on it -----------------------------------------------------------------------------------------
  const picked = [false, false, false, false]; // orange on orange, blue across orange, orange across blue, blue on blue
  const COUNT = [3, 2, 15, 10], NAMES = ['3 by 1', '2 by 1', '3 by 5', '2 by 5'];
  let was: '' | 'right' | 'wrong' = '';
  const say = el('p', { role: 'status', style: 'min-height:66px' }), sum = el('p', { class: 'sum', 'aria-live': 'polite' });
  const check = el('button', { class: 'check', onclick: () => (was === 'right' ? finish() : answer()) }, 'Check');
  const help = el('button', { class: 'in s help', style: 'right:20px;bottom:clamp(60px,9.4vh,78px);min-height:44px;font:600 17px Familjen;text-decoration:underline;text-underline-offset:4px', onclick: () => { if (was === 'right') return; picked.fill(false); picked[0] = true; was = ''; tell('First with first: 3 orange threads cross 1 orange thread. That makes 3 crossings. Which block is second with second?'); } }, 'Show me how');
  const blocks = COUNT.map((count, b) => el('button', { class: 'in s block', 'aria-label': `The block ${NAMES[b]}, ${count} crossings`, 'aria-pressed': false, onclick: () => { if (was === 'right') return; picked[b] = !picked[b]; was = ''; tell(); } }));
  const total = () => COUNT.reduce((all, count, b) => all + (picked[b] ? count : 0), 0);
  function tell(text = 'First place meets first place, second meets second. Only those crossings count. Touch their blocks.') {
    root.dataset.was = was; say.textContent = text;
    const on = COUNT.filter((_, b) => picked[b]);
    sum.textContent = on.length ? `${on.join(' + ')}${on.length > 1 ? ` = ${total()}` : ''}${was === 'right' ? '  ✓' : ''}` : ' ';
    blocks.forEach((block, b) => block.setAttribute('aria-pressed', String(picked[b])));
    check.toggleAttribute('disabled', !on.length); check.textContent = was === 'right' ? 'Weave it in' : 'Check';
  }
  function answer() { const { right, text, hint } = judge(total()); was = right ? 'right' : 'wrong'; tell(right ? `That’s right. ${text}` : `Not yet. ${text} ${hint} Orange meets orange, blue meets blue.`); }
  let done = DONE;
  function finish() { done = DONE + 1; go('level'); }
  const num = (text: string, colour: string) => el('span', { class: 'in s num', style: `color:${colour}`, 'aria-hidden': 'true' }, text);
  const HOT = theme === THEMES.dark ? '#ff9a2e' : '#b04a00', COLD = theme === THEMES.dark ? '#6fb4ff' : '#1d4fc4';
  const nums = [num('3', HOT), num('2', COLD), num('1', HOT), num('5', COLD)];
  const question = el('h2', { class: 'in s', style: 'left:20px;right:64px;top:18px;font:500 min(9vw,36px)/1.15 KaTeX_Main;white-space:nowrap', 'aria-label': 'What is [3, 2] · [1, 5]?' });
  question.innerHTML = `[<b style="color:${HOT};font-weight:500">3</b>, <b style="color:${COLD};font-weight:500">2</b>] · [<b style="color:${HOT};font-weight:500">1</b>, <b style="color:${COLD};font-weight:500">5</b>] = ?`;
  const title = el('h1', { class: 'off' }, next.title);
  const about = el('p', { class: 'in t', style: 'left:50%;transform:translateX(-50%);width:66%;text-align:center' }, next.summary, el('span', {}, ` After ${goalLeft} more like this one you read the paper that today’s chatbots are built on.`));
  const shuttle = el('button', { class: 'in t shuttle', onclick: () => go('lesson') }, `Start, ${next.minutes} minutes`);
  const here = el('p', { class: 'in l here' }, 'You are here');
  const names = level.parts.map(part => el('button', { class: 'in l hem', 'aria-label': `${part.title}: ${part.about}. ${part.lessons.filter(l => l.index < DONE).length} of ${part.lessons.length} finished`, onclick: () => go('lesson') }, el('span', {}, part.about)));
  const root = el('div', { class: 'clo' }, title, about, shuttle,
    el('button', { class: 'in t tab', style: 'right:12px;bottom:14px', onclick: () => go('level') }, level.title),
    ...names, el('button', { class: 'in l tab', style: 'right:12px;top:12px', 'aria-label': 'Back to today', onclick: () => go('today') }, 'Today'),
    here, question, ...nums, ...blocks, el('button', { class: 'in s tab', style: 'right:6px;top:10px;font-size:26px', 'aria-label': 'Close the lesson', onclick: () => go('today') }, '×'),
    el('div', { class: 'in s foot' }, say, sum, check), help);
  stage.append(root);
  tell();
  const shader = new Shader(root, FRAG, { scale: 2 });
  const { gl } = shader;
  function cloth() {
    weave();
    shader.texture(0, 'D', data, W, rows); shader.texture(1, 'A', flat, W, rows, true); shader.texture(2, 'B', raw, W, rows, true);
    const wide = gl.getExtension('EXT_texture_filter_anisotropic');
    for (const unit of [1, 2]) { gl.activeTexture(gl.TEXTURE0 + unit); gl.generateMipmap(gl.TEXTURE_2D); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR); if (wide) gl.texParameterf(gl.TEXTURE_2D, wide.TEXTURE_MAX_ANISOTROPY_EXT, 8); }
  }
  void document.fonts.load('700 21px Familjen').then(cloth);

  // ---- the loose thread that writes ------------------------------------------------------------------------------
  const paper = el('canvas', { class: 'thread', 'aria-hidden': 'true' }); shader.canvas.after(paper);
  const ink = paper.getContext('2d')!;
  let written = still() ? 1 : 0;
  function thread(show: number, fell: number, top: number) {
    const w = root.clientWidth, h = root.clientHeight, k = Math.min(3, devicePixelRatio);
    if (paper.width !== Math.round(w * k) || paper.height !== Math.round(h * k)) { paper.width = Math.round(w * k); paper.height = Math.round(h * k); }
    ink.setTransform(k, 0, 0, k, 0, 0); ink.clearRect(0, 0, w, h); if (show < 0.01) return;
    const lines = [write('A score for'), write('two lists')], size = Math.min((w * 0.7) / lines[0]!.width, (fell - top) * 0.075), path: [number, number][] = [[-20, fell + 1], [w * 0.07, fell - 3]];
    const marks: [number, number, boolean][] = [];
    lines.forEach(({ points, width, dots, bars }, n) => {
      const x0 = (w - width * size) / 2 + (n ? 0 : -4), y0 = top + (fell - top) * (n ? 0.5 : 0.3);
      if (!n) path.push([w * 0.045, y0 + 60], [x0 - 26, y0 + 4]); else path.push([w - x0 + 40, y0 - size * 2.9], [w * 0.62, y0 - size * 2.35], [x0 - 34, y0 - size * 1.6], [x0 - 26, y0 - 4]);
      for (const [x, y] of points) path.push([x0 + x * size, y0 - y * size]);
      for (const [x, y] of dots) marks.push([x0 + x * size, y0 - y * size, false]);
      for (const [x, y] of bars) marks.push([x0 + x * size, y0 - y * size, true]);
      if (n) path.push([w * 0.8, y0 + 8], [w * 0.86, y0 + 60], [w * 0.8, fell - 66], [w / 2 + 112, fell - 40]);
    });
    const smoothPath = curve(path, 10), last = Math.floor(smoothPath.length * clamp(written)), thick = Math.max(4.6, size * 0.2);
    ink.globalAlpha = show; ink.lineCap = ink.lineJoin = 'round';
    const line = (dx: number, dy: number, width: number, colour: string) => { ink.strokeStyle = colour; ink.lineWidth = width; ink.beginPath(); for (let i = 0; i < last; i++) ink.lineTo(smoothPath[i]![0] + dx, smoothPath[i]![1] + dy); ink.stroke(); };
    line(2.5, 4, thick + 1, theme === THEMES.dark ? '#0009' : '#0003'); line(0, 0, thick, '#a85400'); line(-0.4, -0.5, thick * 0.78, '#f39a1b'); line(-0.9, -1, thick * 0.28, '#ffd083');
    // the twist of the yarn
    ink.strokeStyle = '#8f4600b0'; ink.lineWidth = 0.9; ink.beginPath(); let run = 0;
    for (let i = 1; i < last; i++) { const [x, y] = smoothPath[i]!, [a, b] = smoothPath[i - 1]!, d = Math.hypot(x - a, y - b); if (!d) continue; const tx = (x - a) / d, ty = (y - b) / d; for (run += d; run > 3.4; run -= 3.4) { const px = x - tx * run, py = y - ty * run, s = thick * 0.42; ink.moveTo(px - ty * s - tx * 1.7, py + tx * s - ty * 1.7); ink.lineTo(px + ty * s + tx * 1.7, py - tx * s + ty * 1.7); } }
    ink.stroke();
    if (written >= 1) for (const [x, y, bar] of marks) { ink.strokeStyle = '#f39a1b'; ink.lineWidth = thick * 0.9; ink.beginPath(); ink.moveTo(x - (bar ? size * 0.36 : 0), y); ink.lineTo(x + (bar ? size * 0.4 : 0.1), y - (bar ? 2 : 0)); ink.stroke(); }
    ink.globalAlpha = 1;
  }

  // ---- one camera ------------------------------------------------------------------------------------------------
  let moment: Moment = 'today', pan = 0;
  const s = (value: number, stiffness = 34) => new Spring(value, stiffness);
  const cam = { x: s(W / 2), y: s(at(next)), z: s(Math.log(W)), tilt: s(1.12, 9), gap: s(0), open: s(0), loose: s(0), dyed: s(at(next), 5), some: s(0), folds: s(1) };
  if (still()) cam.tilt.value = 0;
  const lit = [0, 1, 2, 3].map(() => s(0, 90));
  root.addEventListener('pointermove', event => { if (moment === 'level' && event.buttons) pan += (event.movementY / root.clientWidth) * W; });
  root.addEventListener('wheel', event => { if (moment === 'level') pan -= event.deltaY * 0.4; }, { passive: true });
  const stop = loop((dt, time) => {
    const w = root.clientWidth, h = root.clientHeight, tall = h / w;
    // The size of one crossing in the question, so that the table fits above the words.
    const top = h < 640 ? 108 : 128, low = h < 640 ? 226 : 262, cellPx = Math.min((w - 84) / 5.62, (h - top - low) / 6.62);
    const first = hems[parts.indexOf(level.parts[0]!)]!, lastRow = at(lessons[level.lessons.at(-1)!.index + 1]) - 0;
    const seen = W * 0.98 * tall; pan = clamp(pan, 0, Math.max(0, lastRow - first - seen + 60));
    const Z = moment === 'lesson' ? w / cellPx : W * 0.97, G = W * tall * 0.56;
    cam.z.target = Math.log(Z);
    cam.x.target = moment === 'lesson' ? KX + 2.81 - 0.55 : W / 2;
    cam.y.target = moment === 'lesson' ? KY + 3.31 + (h / 2 - (top + (6.62 * cellPx) / 2)) / cellPx * -1 : moment === 'level' ? first + seen / 2 - 20 + pan : at(next) + G / 2 - W * tall * 0.085;
    cam.tilt.target = 0; cam.gap.target = moment === 'today' ? G : 0; cam.open.target = moment === 'today' ? W * 0.485 : 0; cam.loose.target = moment === 'lesson' ? 1 : 0;
    cam.dyed.target = starts[done] ?? rows; cam.some.target = picked.some(Boolean) ? 1 : 0; cam.folds.target = moment === 'level' ? 0.35 : 1;
    if (done > DONE && moment === 'today') cam.dyed.target = at(next);
    for (const spring of Object.values(cam)) spring.step(dt);
    const zoom = Math.exp(cam.z.value);
    shader.set('N', W, rows); shader.set('C', cam.x.value, cam.y.value, zoom); shader.set('P', cam.tilt.value); shader.set('G', Math.max(0.01, cam.gap.value)); shader.set('O', Math.max(0, cam.open.value));
    shader.set('L', clamp(cam.loose.value)); shader.set('W0', cam.dyed.value); shader.set('F', cam.folds.value); shader.set('U', clamp(cam.some.value)); shader.set('KX', KX); shader.set('KY', KY); shader.set('DY', moment === 'today' ? 0 : 1);
    const k = lit.map((spring, b) => { spring.target = picked[b] ? 1 : 0; return clamp(spring.step(dt)); }) as [number, number, number, number];
    shader.set('K', ...k); shader.set('S', 0, 0, 0, 0);
    const rgb = (c: RGB) => c.map(v => v / 255) as [number, number, number];
    shader.set('GR', ...rgb(hex(theme.ground))); shader.set('HOT', ...rgb(hex('#f08a12'))); shader.set('COLD', ...rgb(hex('#2f6bea'))); shader.set('RW', ...rgb(theme.rawWarp)); shader.set('RP', ...rgb(theme.raw));
    shader.draw(dt, time);
    // Where a place of the cloth is on the screen.
    const X = (x: number) => w / 2 + ((x - cam.x.value) / zoom) * w, Y = (y: number) => h / 2 - ((y - cam.y.value) / zoom) * w;
    const fell = Y(cam.dyed.value), far = Y(cam.dyed.value + cam.gap.value);
    if (moment === 'today') { written = Math.min(1, written + (cam.tilt.value < 0.25 ? dt / 2.2 : 0)); const calm = written > 0.02 ? 1 : 0; about.style.opacity = shuttle.style.opacity = String(calm); about.style.top = `${far + (fell - far) * 0.57}px`; shuttle.style.top = `${fell - 82}px`; }
    thread(moment === 'today' ? smooth(0.5, 0, cam.tilt.value) * smooth(0.6, 1, cam.gap.value / G) : 0, fell, far);
    level.parts.forEach((part, i) => { const p = parts.indexOf(part), high = Y(hems[p]! + HEM), below = Y(hems[p]!); names[i]!.style.cssText = `top:${high}px;height:${below - high}px`; names[i]!.classList.toggle('raw', part.lessons[0]!.index > done); (names[i]!.firstChild as HTMLElement).style.top = `${((lineOf(part.title).length > 1 ? 41.5 : 31) / HEM) * 100}%`; });
    here.style.top = `${fell - 32}px`;
    if (moment === 'lesson') {
      const x0 = X(KX), one = w / zoom, y6 = Y(KY + 6.62); const g = 0.62;
      const over = h < 640 ? 7.62 : 7.42, spots = [[1.5, over], [4 + g, over], [-0.72, 5.5 + g], [-0.72, 2.5]] as const;
      nums.forEach((n, i) => { n.style.left = `${x0 + spots[i]![0] * one}px`; n.style.top = `${Y(KY + spots[i]![1])}px`; });
      const box = [[0, 3, 0, 1], [3 + g, 2, 0, 1], [0, 3, 1 + g, 5], [3 + g, 2, 1 + g, 5]] as const;
      blocks.forEach((block, b) => { const [x, bw, y, bh] = box[b]!; Object.assign(block.style, { left: `${x0 + x * one}px`, top: `${y6 + y * one}px`, width: `${bw * one}px`, height: `${bh * one}px` }); });
    }
  });
  return { show(to) { if (to === 'lesson') { picked.fill(false); was = ''; done = DONE; tell(); } moment = to; pan = 0; root.dataset.at = to; }, destroy() { stop(); off(); } };
};
