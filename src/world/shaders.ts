/**
 * The shaders of the glass. Written for the strictest compiler we know, that of the Pixel 6 Pro: no arrays made in place, highp stated everywhere.
 *
 * The idea in one line: a shard hangs at P = A + (H − A) · a, where H is its place in the formula, a its own depth, and A the one spot from
 * which everything lines up. The camera C flies; when it reaches A, the pieces are a formula again. Lit or not, every piece stands at its place.
 */
const HEAD = `#version 300 es
precision highp float; precision highp int; precision highp sampler2D;
`;
/** Places and states of the shards, 64 in a row. Row 0-28: x, y, depth, seed. Then: where a flight blows it, and its place in the galaxy. */
const SHARD = `
uniform sampler2D HOME; uniform sampler2D STATE; uniform vec3 A, C; uniform vec4 VIEW; uniform vec2 U; uniform float GALAXY, STORM, T;
vec4 home(int id){return texelFetch(HOME,ivec2(id%64,id/64),0);}
vec4 drift(int id){return texelFetch(HOME,ivec2(id%64,id/64+32),0);}
vec4 wide(int id){return texelFetch(HOME,ivec2(id%64,id/64+64),0);}
vec4 state(int id){return texelFetch(STATE,ivec2(id%64,id/64),0);}
/** How far a piece still is in the galaxy. They leave it one after the other. */
float gone(vec4 h){float g=clamp(GALAXY*2.-h.w,0.,1.); return g*g*(3.-2.*g);}
vec3 placed(int id,vec4 h,vec4 s,out float size){
  vec3 p=A+(vec3(h.xy,0.)-A)*h.z+drift(id).zxy*A.z*STORM*.5; size=h.z;
  p=mix(p,vec3(A.xy,0.)+wide(id).xyz*A.z,gone(h));
  // From far away the joints between the pieces are thinner than a pixel and would only make a letter grainy.
  size*=1.+.03*smoothstep(.35,1.4,A.z);
  // A piece just in front of the eye would hide everything else, so it becomes small.
  size*=mix(smoothstep(.12,.62,(C.z-p.z)/A.z),1.,s.x*s.y); return p; }
vec4 project(vec3 p){ float d=C.z-p.z; vec2 at=VIEW.z*(p.xy-C.xy)+VIEW.xy*d; float n=.03*A.z,f=24.*A.z; return vec4(at*U,d*(f+n)/(f-n)-2.*f*n/(f-n),d); }
mat3 turn(vec3 x,float a){ float c=cos(a),s=sin(a); vec3 t=(1.-c)*x; return mat3(t.x*x.x+c,t.x*x.y+s*x.z,t.x*x.z-s*x.y,t.x*x.y-s*x.z,t.y*x.y+c,t.y*x.z+s*x.x,t.x*x.z+s*x.y,t.y*x.z-s*x.x,t.z*x.z+c); }
`;

/** `v` holds x, y, z in units of 1/12000, and the number of the shard. */
export const GLASS_VERTEX = `${HEAD}${SHARD}
in vec4 v; uniform vec3 LAMP; uniform float WALL, CAST;
out vec3 at, own; flat out vec4 how; flat out int me; flat out vec2 slope; flat out float seed;
void main(){
  me=int(v.w+.5); vec4 h=home(me); how=state(me); seed=h.w;
  // A letter throws one shadow, although its pieces hang at different depths.
  if(CAST>.5) h.z=1.; float size; vec3 p=placed(me,h,how,size); vec4 d=drift(me);
  slope=vec2(dot(vec2(d.w,wide(me).w),vec2(-.5,.86)),gone(h));
  own=v.xyz/12000.;
  float angle=(h.w-.5)*.34+gone(h)*(1.2+3.*h.w)+STORM*(2.+h.w*4.);
  vec3 axis=normalize(vec3(d.y,-d.x,.35*d.z)+vec3(.001,.002,.003));
  vec3 q=turn(axis,angle)*own*size; at=p+q;
  if(CAST>.5){ float k=(WALL-LAMP.z)/min(at.z-LAMP.z,-.02*A.z); at=LAMP+(at-LAMP)*k; }
  gl_Position=project(at);
}`;

export const GLASS_FRAGMENT = `${HEAD}
in vec3 at, own; flat in vec4 how; flat in int me; flat in vec2 slope; flat in float seed; uniform sampler2D HOME, BEHIND; uniform vec3 A, C, LAMP; uniform vec2 R; uniform float DAY, RICH, T, HEAT; uniform vec4 FIRE; uniform vec4 QUIET; uniform vec3 TINT[8]; uniform vec3 FLASH[8]; out vec4 o;
float hash(float n){return fract(sin(n*12.9898)*43758.5453);}
vec3 room(vec3 r){ // what the glass reflects: two long lamps and a cold sky
  float a=smoothstep(.10,.0,abs(r.x*.8+r.y*.35-.42)),b=smoothstep(.05,.0,abs(r.y*.9-r.x*.3+.55));
  return vec3(1.,.93,.80)*a*1.5+vec3(.62,.86,1.)*b*.9+vec3(.10,.16,.19)*smoothstep(-.3,1.,r.y); }
void main(){
  int level=int(how.w*255.+.5); vec3 tint=TINT[level], flash=FLASH[level]; float h=seed, lit=how.x, near=how.y;
  tint=pow(tint,vec3(1.+(h-.5)*.7)); tint=max(mix(tint,tint.brg,.10*(fract(h*7.13)-.5)+.02),0.);
  vec3 n=normalize(cross(dFdx(at),dFdy(at))); if(n.z<0.) n=-n;
  // The slanted sides, seen from the piece itself: a piece that has turned away still has a face.
  float face=smoothstep(.82,.985,abs(normalize(cross(dFdx(own),dFdy(own))).z)); float rim=1.-face;
  vec2 swell=own.xy*(9.+6.*h); n=normalize(n+vec3(swell*.55,0.)*face);
  vec3 v=normalize(C-at), r=reflect(-v,n); float f=.04+.96*pow(1.-clamp(dot(n,v),0.,1.),4.);
  vec3 to=LAMP-at; float far=length(to)/A.z; to/=max(length(to),1e-5);
  float glow=1./(1.+far*far*1.9); glow/=1.+.9*glow*step(DAY,.5); float through=.5+.5*dot(normalize(vec3(n.xy,-n.z)),-to), spark=pow(max(dot(reflect(-to,n),v),0.),38.);
  vec2 uv=gl_FragCoord.xy/R; vec3 back;
  if(RICH>.01){ vec2 bend=-n.xy*(.075+.05*h)*RICH; back=vec3(texture(BEHIND,uv+bend*.88).r,texture(BEHIND,uv+bend).g,texture(BEHIND,uv+bend*1.14).b); }
  else back=texture(BEHIND,uv).rgb;
  // From far away a piece is a few pixels, and its dark sides would only make the letter dirty.
  float far2=smoothstep(.35,1.4,A.z); float ring=(distance(at.xy,FIRE.xy)-FIRE.z)/(.16*A.z), wave=FIRE.w*exp(-ring*ring);
  vec3 c;
  if(DAY<.5){
    // Unlit glass is cool and dim. Close up the sky shows through it and its sides have the colour; from far away it is one calm tone, so that the letter
    // can be read at once and only what is lit has a colour. still.ts paints the same tones.
    float moon=pow(max(dot(n,vec3(-.40,.78,.48)),0.),3.); vec3 cool=mix(vec3(.55,.69,.75),tint,.12);
    vec3 dead=mix(back*mix(vec3(1.),tint,.10+.25*rim)*1.10+cool*(.13+.05*h+.05*glow*through)+mix(vec3(.50,.74,.86),tint,.35)*rim*(.10+.45*moon+.05*glow),
      cool*(.88+.05*(h-.5)+.06*slope.x-.03*rim),far2)+mix(tint,vec3(1.),.3)*(.25+.3*rim)*wave;
    // In the galaxy every piece already carries a spark of its own light.
    dead+=slope.y*(tint*(.13+.30*through*through)+flash*rim*.05);
    float core=.52+.48*through; core*=1.12-.50*smoothstep(.0,.045,length(own.xy));
    vec3 live=min(back,vec3(.5))*tint*.8+tint*(.42+.62*glow)*core+mix(tint,vec3(1.),.35)*pow(core,6.)*glow*.34+flash*rim*(.03+.10*glow);
    // The sides are deep and dark in the same colour. Only a side that faces the lamp is pale: otherwise the joints look like mortar.
    live=mix(live,tint*tint*(.16+.30*glow)+flash*.03,rim*.62*(1.-.75*far2))+mix(tint,vec3(1.),.55)*rim*smoothstep(.35,.95,dot(n,to))*(.25+.6*glow);
    live*=mix(.78+.44*h,.86+.20*h,far2); live+=tint*.06*far2;
    // Lit glass has its own light behind it, also where the lamp is far away.
    live=live*mix(.74,1.,far2)+tint*(1.-far2)*face*(.26+.20*h)*(1.2-smoothstep(.0,.05,length(own.xy)));
    // The hotter, the nearer its middle comes to white. At the very end the formula burns.
    live+=tint*(.12+.55*core*core)*HEAT*(.35+.65*far2)+(tint*1.2+vec3(1.,.8,.55)*.5)*wave;
    // Too bright for the screen: it keeps its colour, and only the hottest goes a little towards white.
    float most=max(live.r,max(live.g,live.b)); live=pow(live/max(1.,most),vec3(1.+.20*far2))+vec3(1.,.86,.70)*(.05+.30*wave)*smoothstep(1.,2.2,most);
    // Every pane is cut from another part of the sheet: some are deep, some are pale. Without that a letter looks like felt.
    live=pow(max(live,0.),vec3(mix(1.+.75*h+.35*rim,.86+.62*h-.30*slope.x,far2)));
    // The letter as one body: its upper edge catches the light, its lower edge lies in the shade. And a few pieces flash.
    live*=1.-far2*(.16+.40*max(-slope.x,0.))+slope.x*.14;
    live+=mix(tint,vec3(1.),.62)*far2*(.40*pow(max(slope.x,0.),1.5)+.75*smoothstep(.93,1.,dot(n,normalize(vec3(-.20,.34,1.))))*step(.80,hash(float(me)+3.1)));
    // From far away the tones are calm and clean, the same ones that still.ts paints. Only the flash of a few pieces and the fire lie on top.
    vec3 calm=pow(tint,vec3(1.2*(.86+.62*h-.3*slope.x)))*(.94-.4*max(-slope.x,0.)+.30*HEAT); calm=mix(calm,vec3(1.),.3*pow(max(slope.x,0.),1.5));
    live=mix(live,calm+mix(tint,vec3(1.),.6)*(.55*smoothstep(.93,1.,dot(n,normalize(vec3(-.20,.34,1.))))*step(.88,hash(float(me)+3.1))+wave),far2);
    c=mix(dead,live,lit)+(room(r)*f*1.2+vec3(1.,.95,.85)*spark*(.35+.9*glow))*mix(.45,1.,lit)*(1.-.85*far2)+flash*f*(.05+.30*lit)*(1.-.8*far2);
  } else {
    float thick=1.05+.9*rim+.35*h; vec3 cool=mix(vec3(.39,.49,.54),tint,.08);
    vec3 clear=mix(back*mix(vec3(.90,.945,.955),pow(tint,vec3(.38)),.08+.30*rim)*(1.-.10*rim)+tint*vec3(.13,.07,.10)*rim,cool*(1.+.08*(h-.5)-.08*slope.x-.04*rim),far2);
    thick-=slope.x*(.15+.55*far2);
    vec3 live=back*pow(tint,vec3(thick))*(.92+.30*through+.10*slope.x*far2)+tint*tint*(.12+.03*HEAT)+flash*rim*.10+mix(tint,vec3(1.),.6)*wave*.55;
    vec3 calm=mix(pow(tint,vec3(1.2+.35*h-.7*slope.x))*(1.02+.08*slope.x),vec3(1.),.05); live=mix(live,calm+mix(tint,vec3(1.),.6)*wave*.55,far2*.85);
    c=mix(clear,live,lit)+(room(r)*f*.9+vec3(1.)*spark*.55)*(1.-.8*far2);
  }
  // What the page is not about fades into the sky, not into black.
  // Near the words nothing of it is left: a letter that is cut off there looks like a mistake.
  c=mix(mix(texture(BEHIND,uv).rgb,c,(DAY>.5?.42:.30+.55*lit)*smoothstep(QUIET.z-.02,QUIET.z-.20,1.-uv.y)*QUIET.w),c,near);
  // The pieces that the next lesson will light glimmer already.
  c+=mix(tint,vec3(1.,.9,.7),.3)*how.z*(1.-lit)*(DAY<.5?.42+.5*rim:-.10)+tint*how.z*lit*.4;
  o=vec4(c,1.);
}`;

/** The colour that falls on the wall or on the gas behind. */
export const CAST_FRAGMENT = `${HEAD}
in vec3 at, own; flat in vec4 how; flat in int me; uniform float DAY; uniform vec3 TINT[8]; out vec4 o;
void main(){ vec3 tint=TINT[int(how.w*255.+.5)]; float a=how.x*mix(.25,1.,how.y);
  o=vec4(DAY>.5?mix(mix(vec3(1.),vec3(.90,.925,.93),mix(.4,1.,how.y)),mix(vec3(1.),pow(tint,vec3(.72)),.80),a):tint*a,1.); }`;

const SCREEN = `${HEAD}void main(){gl_Position=vec4(vec2(gl_VertexID&1,gl_VertexID>>1)*4.-1.,0.,1.);}`;
export const SCREEN_VERTEX = SCREEN;

/** Reads a small picture without showing its squares: a cubic spline from four looks. */
const SOFT = `vec3 soft(sampler2D from,vec2 uv,int lod){ vec2 size=vec2(textureSize(from,lod)), p=uv*size-.5, f=fract(p); p-=f; vec2 f2=f*f, f3=f2*f, a=(1.-f)*(1.-f)*(1.-f), d=f3, b=3.*f3-6.*f2+4., c=6.-a-b-d;
  vec2 g0=a+b, g1=c+d, h0=(p-.5+b/g0)/size, h1=(p+1.5+d/g1)/size; float l=float(lod);
  return (g0.y*(g0.x*textureLod(from,h0,l).rgb+g1.x*textureLod(from,vec2(h1.x,h0.y),l).rgb)+g1.y*(g0.x*textureLod(from,vec2(h0.x,h1.y),l).rgb+g1.x*textureLod(from,h1,l).rgb))/36.; }
`;
/** The sky, or the wall by day, with the light that the glass throws on it. */
export const SKY_FRAGMENT = `${HEAD}
uniform sampler2D SKY, LIGHT; uniform vec2 R, U, QUIET; uniform vec3 A, C; uniform vec4 VIEW; uniform float DAY, HEAT; out vec4 o;
${SOFT}void main(){ vec2 uv=gl_FragCoord.xy/R, s=(uv*2.-1.)/U; vec2 move=(C.xy-A.xy)/A.z; float zoom=log2(1.9/A.z);
  vec2 q=s*(.30-.012*zoom)+A.xy*.055+move*.035; q.x+=.02*zoom; vec2 size=vec2(textureSize(SKY,0)); vec3 sky=texture(SKY,.5+vec2(q.x*size.y/size.x,-q.y)*.667).rgb;
  vec3 light=soft(LIGHT,uv,DAY>.5?1:2), wide=soft(LIGHT,uv,DAY>.5?3:4);
  // Behind the glass the sky is darker, so that unlit pieces can be seen.
  if(DAY<.5){ vec2 e=(uv-vec2(.5,1.-QUIET.x*.52))/vec2(.62,max(.12,QUIET.x*.46)); sky*=1.-(.45+.25*HEAT)*exp(-dot(e,e)*1.1); }
  // From far away the thrown light would be a second formula that one tries to read, so at night there is none.
  float far2=smoothstep(.35,1.4,A.z); light=mix(light,wide,far2*.75);
  if(DAY>.5) o=vec4(sky*mix(vec3(1.),light,.62-.36*far2)*mix(vec3(1.),wide,.55-.25*far2),1.);
  else { float gas=dot(sky,vec3(.4,.5,.4)); o=vec4(sky*(1.+wide*.8*(1.-far2))+(light*(.03+.20*gas)+wide*(.04+.22*gas))*(1.-far2),1.); } }`;

export const DUST_VERTEX = `${HEAD}${SHARD}
uniform float SIZE, DAY; out float a; out vec3 c;
float hash(float n){return fract(sin(n*78.233)*43758.5453);}
void main(){ float i=float(gl_VertexID); vec3 r=vec3(hash(i+.1),hash(i+.4),hash(i+.7));
  // A box of dust that repeats, so that there is some at every distance. It is as large as the view is wide.
  vec3 box=vec3(3.4,4.4,3.2)*A.z; vec3 p=mod(r*box-C*1.,box)-.5*box; p.z=-(p.z+.5*box.z)*1.; p+=C; gl_Position=project(p);
  float d=(C.z-p.z)/A.z; float blur=abs(1./max(d,.05)-1.); gl_PointSize=clamp(SIZE*(.0022+.010*min(blur,2.4)*r.x*r.x),1.,SIZE*.045);
  // Only behind the glass, so that no speck lies on a letter.
  a=smoothstep(1.32,1.5,d)*smoothstep(3.2,2.,d)*(.55*r.y*r.y+.05)/(1.+blur*blur*3.); c=mix(vec3(1.,.70,.48),vec3(.62,.92,1.),r.z); if(DAY>.5){c=vec3(1.);a*=.5;} }`;
export const DUST_FRAGMENT = `${HEAD}in float a; in vec3 c; out vec4 o; void main(){ float d=length(gl_PointCoord-.5)*2.; o=vec4(c*a*smoothstep(1.,.55,d),0.); }`;

/** One step of a blur, along `D`. The first one also keeps only what is bright. */
export const BLUR_FRAGMENT = `${HEAD}
uniform sampler2D FROM; uniform vec2 R, D; uniform float CUT; out vec4 o;
vec3 t(vec2 uv){vec3 c=texture(FROM,uv).rgb; return CUT>0.?c*smoothstep(CUT,CUT+.5,max(c.r,max(c.g,c.b))):c;}
void main(){ vec2 uv=gl_FragCoord.xy/R; o=vec4(t(uv)*.227+(t(uv+D*1.385)+t(uv-D*1.385))*.316+(t(uv+D*3.231)+t(uv-D*3.231))*.0703,1.); }`;

/** Everything together. Below `QUIET` the picture turns into plain ground, where words stand. */
export const FINISH_FRAGMENT = `${HEAD}
uniform sampler2D SCENE, BLOOM, BLOOM2, BODY; uniform vec4 SPOT; uniform vec2 R; uniform vec4 QUIET; uniform vec3 GROUND; uniform float DAY, RICH, HEAT; out vec4 o;
${SOFT}float h(vec2 p){return fract(sin(dot(p,vec2(12.9898,78.233)))*43758.5453);}
void main(){ vec2 uv=gl_FragCoord.xy/R; vec3 c=texture(SCENE,uv).rgb;
  if(DAY<.5){ c+=(soft(BLOOM,uv,0)*(.46+.40*HEAT)+soft(BLOOM2,uv,0)*(.60+1.2*HEAT))*RICH;
    // Bright light keeps its colour instead of turning white.
    float m=max(c.r,max(c.g,c.b)); c*=mix(1.,(1.-exp(-m*1.7))/max(m,.001),smoothstep(.6,1.1,m)); }
  float y=1.-uv.y; c=mix(c,GROUND,max(max(smoothstep(QUIET.x,QUIET.y,y),.66*smoothstep(QUIET.z-.03,QUIET.z+.05,y)),.62*smoothstep(.10,.0,y)));
  if(SPOT.w>.5){ vec2 q=(gl_FragCoord.xy-SPOT.xy)/SPOT.z; float d=length(q); vec4 b=texture(BODY,q+.5); vec3 warm=mix(texture(BODY,vec2(.5,.62)).rgb,vec3(1.,.80,.50),.6);
    if(DAY<.5) c+=warm*(.42*exp(-d*d*9.)+.10*exp(-d*2.6)); else c*=1.-.12*exp(-dot((q-vec2(.02,-.37))*vec2(3.2,14.),(q-vec2(.02,-.37))*vec2(3.2,14.)));
    if(abs(q.x)<.5&&abs(q.y)<.5) c=mix(c,b.rgb/max(b.a,.001),b.a); } o=vec4(c+(h(gl_FragCoord.xy)-.5)/255.,1.); }`;
