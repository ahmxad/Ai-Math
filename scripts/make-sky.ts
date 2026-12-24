/**
 * Bakes what hangs behind the glass, for night and day: npx tsx scripts/make-sky.ts
 * Writes src/assets/night.webp and day.webp. As pictures they cost a weak phone nothing, and they also work without WebGL.
 */
import { writeFileSync } from 'node:fs';
import { chromium } from '@playwright/test';

const [WIDTH, HEIGHT] = [900, 1350];
const SHADER = `#version 300 es
precision highp float; uniform float DAY; uniform vec2 R; out vec4 o;
float h(vec2 p){p=fract(p*vec2(234.34,435.345));p+=dot(p,p+34.23);return fract(p.x*p.y);}
float n(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*f*(f*(f*6.-15.)+10.);return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+1.),f.x),f.y);}
mat2 M=mat2(.8,.6,-.6,.8);
float fbm(vec2 p){float a=.5,s=0.;for(int i=0;i<8;i++){s+=a*n(p);p=M*p*2.03+7.1;a*=.5;}return s;}
float ridge(vec2 p){float a=.5,s=0.;for(int i=0;i<7;i++){s+=a*(1.-abs(n(p)*2.-1.));p=M*p*2.1+3.3;a*=.5;}return s;}
void main(){
 vec2 p=(gl_FragCoord.xy-.5*R)/R.x; vec3 c;
 if(DAY<.5){
  vec2 q=p*2.1; vec2 w=vec2(fbm(q+1.7),fbm(q+9.2)); vec2 v=vec2(fbm(q+w*2.4+3.1),fbm(q+w*2.4+6.6));
  float gas=smoothstep(.34,.92,fbm(q*1.15+v*2.1)); float veins=pow(ridge(q*1.3+v*1.7),4.6); float dark=smoothstep(.40,.72,fbm(q*1.6+v*1.2+20.));
  float arm=exp(-pow(p.y*.85+p.x*.55-.05+.16*(w.x-.5),2.)*7.);
  c=vec3(.0055,.0125,.0165);
  c+=vec3(.012,.190,.200)*gas*(.32+arm);                              // verdigris
  c+=vec3(.36,.115,.035)*pow(v.x,2.6)*arm*1.35;                       // copper
  c+=vec3(.25,.02,.075)*pow(w.y,3.2)*(.25+arm)*1.1;                   // oxblood
  c+=vec3(.75,.42,.16)*veins*gas*arm*.62;                             // lit edges of the gas
  c*=1.-.86*dark*(.45+.55*arm);
  for(int k=0;k<4;k++){float s=float(k);vec2 g=p*(60.+s*70.),i=floor(g),f=fract(g)-.5;float r=h(i+s*17.);vec2 at=vec2(h(i+3.1),h(i+7.7))-.5;float d=length(f-at*.7);
   float b=step(.93,r)*exp(-d*d*(130.-s*18.))*(.25+.9*pow(h(i+11.),5.));c+=b*mix(vec3(1.,.72,.5),vec3(.66,.86,1.),h(i+5.))*(1.-.7*dark);}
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

const browser = await chromium.launch({ channel: 'chromium', args: ['--use-angle=gl-egl', '--ignore-gpu-blocklist'] });
const page = await browser.newPage();
await page.evaluate('globalThis.__name = f => f');
for (const day of [0, 1]) {
  const picture = await page.evaluate(
    ([source, width, height, day]) => {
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
      return canvas.toDataURL('image/webp', day ? 0.92 : 0.78);
    },
    [SHADER, WIDTH, HEIGHT, day] as const,
  );
  const bytes = Buffer.from(picture.split(',')[1]!, 'base64');
  writeFileSync(`src/assets/${day ? 'day' : 'night'}.webp`, bytes);
  console.log(day ? 'day' : 'night', bytes.length, 'bytes');
}
await browser.close();
