/**
 * Bakes what hangs behind the glass, for night and day: npx tsx scripts/make-sky.ts
 * Writes src/assets/night.webp and day.webp. As pictures they cost a weak phone nothing, and they also work without WebGL.
 */
import { readFileSync, writeFileSync } from 'node:fs';
import { chromium } from '@playwright/test';
import { FOCUS, galaxyAt } from '../src/world/space.ts';

/** A phone shows only the middle, and a screen of 21 to 9 all of it. */
const [WIDTH, HEIGHT] = [2250, 1350];
/** How many pixels are 1 in the shader. */
const UNIT = 900;
const SHADER = `#version 300 es
precision highp float; uniform float DAY; uniform vec2 R; out vec4 o;
float h(vec2 p){p=fract(p*vec2(234.34,435.345));p+=dot(p,p+34.23);return fract(p.x*p.y);}
float n(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*f*(f*(f*6.-15.)+10.);return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+1.),f.x),f.y);}
mat2 M=mat2(.8,.6,-.6,.8);
float fbm(vec2 p){float a=.5,s=0.;for(int i=0;i<8;i++){s+=a*n(p);p=M*p*2.03+7.1;a*=.5;}return s;}
float ridge(vec2 p){float a=.5,s=0.;for(int i=0;i<7;i++){s+=a*(1.-abs(n(p)*2.-1.));p=M*p*2.1+3.3;a*=.5;}return s;}
float caustic(vec2 uv){vec2 p=mod(uv*6.2831,6.2831)-250.,i=p;float c=1.;for(int k=0;k<5;k++){float t=2.3*(1.-3.5/float(k+1));i=p+vec2(cos(t-i.x)+sin(t+i.y),sin(t-i.y)+cos(t+i.x));c+=1./length(vec2(p.x/(sin(i.x+t)/.005),p.y/(cos(i.y+t)/.005)));}
 return pow(abs(1.17-pow(c/5.,1.4)),7.);}
void main(){
 vec2 p=(gl_FragCoord.xy-.5*R)/900.; vec3 c;
 if(DAY<.5){
  // Light that has gone through a lot of glass: a net of bright folds, near and sharp, and far and soft.
  vec2 q=p*2.1; vec2 w=vec2(fbm(q+1.7),fbm(q+9.2))-.5; float band=exp(-pow(p.y*.8+p.x*.5+.10+w.x*.9,2.)*5.);
  // The folds repeat like tiles. Bent and turned, nobody finds the same one twice.
  vec2 v=(vec2(fbm(p*1.6+21.),fbm(p*1.6+37.))-.5)*1.5;
  float deep=caustic(p*.62+w*.10+3.),mid=caustic(M*p*1.25+w*.16+v*.35+8.),fine=caustic(M*M*p*2.7+w*.2+v+1.);
  c=vec3(.0040,.0105,.0140)+vec3(.004,.034,.040)*fbm(q*.8+4.)*(.4+band);
  c+=vec3(.008,.125,.135)*deep*(.30+.8*band);
  c+=mix(vec3(.02,.20,.21),vec3(.42,.17,.05),smoothstep(-.12,.16,w.y+p.y*.30))*mid*(.16+1.0*band);
  c+=vec3(.85,.50,.22)*fine*(.15+mid)*band*.9;
  c*=mix(.40,1.,smoothstep(.95,.2,length(p*vec2(.9,.72))));
  c*=1.30; c=c/(1.+c*.55); c=pow(c,vec3(.80));
 } else {
  float g=fbm(p*5.)*.5+fbm(p*34.)*.5; vec2 l=p-vec2(-.34,.52);
  float sun=exp(-dot(l,l)*1.1);
  c=mix(vec3(.800,.858,.866),vec3(.985,.984,.968),sun); c*=.968+.062*g;
  float bar=smoothstep(.0,.05,abs(fract(p.x*.62+p.y*.30+.13)-.5)-.055);  // the window that the sun comes through
  c*=mix(.955,1.,bar*smoothstep(-.9,.5,p.y)+(1.-smoothstep(-.9,.5,p.y)));
 }
 o=vec4(c+(h(gl_FragCoord.xy*.713)-.5)*.012,1.);
}`;

/** The galaxy far behind the formula, in the order and the colours of the course: x, y, size and level of each speck, in pixels of the picture. */
const SPECKS = 6400;
let seed = 23;
const chance = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
const galaxy = Array.from({ length: SPECKS }, (_, i) => {
  const share = i / SPECKS;
  const [x, y, z] = galaxyAt(share, i % 2 === 1, chance);
  // The shader shows 0.3 of the picture for each half width of a phone. The middle of the galaxy lies behind the middle of the formula on Today.
  const scale = (0.3 * UNIT * FOCUS * 1.9) / (1.25 - Math.min(0, z));
  return [WIDTH / 2 + x * scale, HEIGHT * 0.29 - y * scale, 0.5 + 1.3 * chance() ** 3, Math.max(0, Math.min(7, Math.floor(share * 8 + 0.7 * (chance() - 0.5))))] as const;
});
const css = readFileSync('src/styles/index.css', 'utf8');
const tints = Array.from({ length: 8 }, (_, i) => new RegExp(`--color-level-${i + 1}: light-dark\\((#\\w+), (#\\w+)\\)`).exec(css)!.slice(1));

const browser = await chromium.launch({ channel: 'chromium', args: ['--use-angle=gl-egl', '--ignore-gpu-blocklist'] });
const page = await browser.newPage();
await page.evaluate('globalThis.__name = f => f');
for (const day of [0, 1]) {
  const picture = await page.evaluate(
    ([source, width, height, day, galaxy, tints]) => {
      const canvas = Object.assign(document.createElement('canvas'), { width, height });
      const gl = canvas.getContext('webgl2', { preserveDrawingBuffer: true })!;
      const program = gl.createProgram();
      for (const [type, text] of [
        [gl.VERTEX_SHADER, '#version 300 es\nvoid main(){gl_Position=vec4(vec2(gl_VertexID&1,gl_VertexID>>1)*4.-1.,0.,1.);}'],
        [gl.FRAGMENT_SHADER, source],
      ] as const) {
        const shader = gl.createShader(type)!;
        gl.shaderSource(shader, text);
        gl.compileShader(shader);
        if (!gl.getShaderParameter(shader, gl.COMPILE_STATUS)) throw new Error(gl.getShaderInfoLog(shader) ?? 'shader');
        gl.attachShader(program, shader);
      }
      gl.linkProgram(program);
      gl.useProgram(program);
      gl.uniform1f(gl.getUniformLocation(program, 'DAY'), day);
      gl.uniform2f(gl.getUniformLocation(program, 'R'), width, height);
      gl.drawArrays(gl.TRIANGLES, 0, 3);
      const whole = Object.assign(document.createElement('canvas'), { width, height });
      const c = whole.getContext('2d')!;
      c.drawImage(canvas, 0, 0);
      // At night it gives light, by day it is coloured dust. First its glow, then its specks.
      for (const [size, alpha, blur] of [[16, day ? 0.05 : 0.05, 26], [1, day ? 0.5 : 0.62, 0.5]] as const) {
        const layer = Object.assign(document.createElement('canvas'), { width, height });
        const l = layer.getContext('2d')!;
        for (const [x, y, wide, own] of galaxy) {
          l.fillStyle = tints[own]![day ? 0 : 1]!;
          l.globalAlpha = alpha * (0.25 + 0.75 * ((x * 7.3 + y * 3.1) % 1) ** 2);
          l.beginPath();
          l.arc(x, y, wide * size, 0, 7);
          l.fill();
        }
        c.globalCompositeOperation = day ? 'multiply' : 'lighter';
        c.globalAlpha = size > 1 ? (day ? 0.3 : 0.26) : day ? 0.55 : 0.6;
        c.filter = `blur(${blur}px)`;
        c.drawImage(layer, 0, 0);
      }
      return whole.toDataURL('image/webp', day ? 0.9 : 0.8);
    },
    [SHADER, WIDTH, HEIGHT, day, galaxy, tints] as const,
  );
  const bytes = Buffer.from(picture.split(',')[1]!, 'base64');
  writeFileSync(`src/assets/${day ? 'day' : 'night'}.webp`, bytes);
  console.log(day ? 'day' : 'night', bytes.length, 'bytes');
}
await browser.close();
