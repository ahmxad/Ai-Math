/**
 * The lamp is alive: molten light with a new body for each level. A drop, then ripples, a star of arrows, a die, a hedgehog of slopes, valleys,
 * eight arms that look at each other, and rings around all of it. The bodies come from docs/design/design-reference.html.
 */
export const CREATURE_FRAGMENT = `#version 300 es
precision highp float; precision highp int;
uniform vec2 R,E; uniform float T,L,J,AWAKE,DAY; uniform vec3 G,F; uniform int STEPS; out vec4 o;
mat2 r2(float a){float c=cos(a),s=sin(a);return mat2(c,-s,s,c);}
float sm(float a,float b,float k){float h=max(k-abs(a-b),0.)/k;return min(a,b)-h*h*k*.25;}
float cap(vec3 p,vec3 a,vec3 b,float ra,float rb){vec3 q=p-a,d=b-a;float h=clamp(dot(q,d)/max(dot(d,d),1e-4),0.,1.);return length(q-d*h)-mix(ra,rb,h);}
float spk(vec3 p,float f){vec3 q=p;q.xz*=r2(T*.25);q.xy*=r2(.5);vec3 s=sin(q*f);float n=s.x*s.y*s.z;float m=sin(q.x*f+q.y*f)*sin(q.y*f-q.z*f)*.5;return pow(clamp(abs(n)+max(m,0.)*.5,0.,1.),1.6);}
float form(float i,vec3 p){
 float l=length(p);
 if(i<.5){float sway=.10*sin(T*1.7+p.y*2.);vec3 q=p+vec3(sway*max(p.y,0.),.12,0.);return sm(length(q)-.78-.02*sin(q.x*5.-T*1.6),cap(q,vec3(0.,.35,0.),vec3(-.06,1.32,0.),.5,.02),.34)*.85;}
 if(i<1.5)return (l-.86-.085*sin(p.y*13.-T*3.+sin(p.x*3.+T)))*.62;
 if(i<2.5){float d=l-.66-.02*sin(T*2.+p.x*6.);for(int k=min(STEPS,0);k<5;k++){float f=float(k),a=f*1.2566+.35+.12*sin(T*.9+f*2.);vec3 v=vec3(cos(a),sin(a),.25*sin(f*2.+T*.5));float len=1.12+.1*sin(T*1.3+f*1.7);d=sm(d,cap(p,v*.4,v*len,.24,.045),.3);}return d*.8;}
 if(i<3.5){vec3 q=p;q.xy*=r2(.35+.25*sin(T*.6));q.yz*=r2(.6+T*.35);q.xz*=r2(.7+T*.25);vec3 a=abs(q);float d=length(max(a-.5,0.))-.2;
  vec3 s=a;if(s.x<s.y)s.xy=s.yx;if(s.x<s.z)s.xz=s.zx;d=-sm(-d,length(s-vec3(.78,0.,0.))-.2,.08);d=-sm(-d,length(s-vec3(.76,.36,.36))-.13,.05);return d*.8;}
 if(i<4.5){float s=spk(p/max(l,.01)*.95,8.4);return (l-.72-.60*s)*.4;}
 if(i<5.5){vec3 q=p;q.yz*=r2(.75+.15*sin(T*.5));float a=acos(clamp(q.y/max(l,.01),-1.,1.));return (l-.92-.1*pow(.5+.5*sin(a*15.-T*2.),.7)-.05*sin(atan(q.z,q.x)*3.+T))*.5;}
 if(i<6.5){float d=l-.5;for(int k=min(STEPS,0);k<8;k++){float f=float(k),a=f*.7854+T*.35;vec3 v=vec3(cos(a),sin(a)*(.92+.1*sin(T+f)),.35*sin(a*2.+T*.7))*1.12;d=sm(d,cap(p,vec3(0.),v,.12,.035),.16);d=sm(d,length(p-v)-.2-.035*sin(T*2.+f*2.4),.1);}return d*.85;}
 vec3 q=p;float d=l-.6-.16*spk(p/max(l,.01)*.8,8.4);q.xy*=r2(T*.2);
 vec3 a=q;a.yz*=r2(1.15+.2*sin(T*.4));d=sm(d,length(vec2(length(a.xz)-1.2,a.y))-.075,.12);
 vec3 b=q;b.yz*=r2(-1.05);b.xz*=r2(T*.3);d=sm(d,length(vec2(length(b.xz)-1.06,b.y))-.06,.12);return d*.62;}
// The loops here and below are for the compiler: it would copy all eight bodies to every place that calls them, and need seconds for it.
// \`min(STEPS,0)\` is always 0, but the compiler does not know that and leaves the loop alone.
float map(vec3 p){ p/=1.+.03*sin(T*1.6)+.10*J; float i=floor(L),f=smoothstep(0.,1.,L-i),d=0.; for(int k=min(STEPS,0);k<2;k++){ float part=k==0?1.-f:f; if(part>.001) d+=part*form(i+float(k),p); } if(J>.01)d-=.06*J*spk(p/max(length(p),.01),9.); return d; }
vec3 env(vec3 r){ float u=r.y*.5+.5; vec3 c=DAY>.5?mix(mix(vec3(.93,.95,.95),G,.22),mix(vec3(.36,.44,.47),G,.25),smoothstep(.10,.62,u)):mix(G*.42,vec3(.012),smoothstep(.05,.55,u));
 c+=vec3(1.,.97,.9)*smoothstep(.70,.79,r.y+.12*sin(r.x*3.+1.))*smoothstep(1.03,.9,r.y)*1.3;
 c+=vec3(1.)*smoothstep(.07,0.,abs(r.x+.62+.12*r.y))*smoothstep(.0,.4,r.y); c+=F*1.1*smoothstep(.13,0.,abs(r.x-.70))*smoothstep(-.05,.35,r.y); return c; }
void main(){ vec2 w=(gl_FragCoord.xy/R*2.-1.)*1.62; o=vec4(0.); if(length(w)>1.62) return;
 float z=1.7,d=1.; bool hit=false; float near=9.,zn=z; for(int i=0;i<STEPS;i++){ d=map(vec3(w,z)); if(d<near){near=d;zn=z;} if(d<.005){hit=true;break;} z-=max(d,.006); if(z<-1.5)break; }
 // The outline is one pixel soft.
 float a=hit?1.:1.-smoothstep(.002,.020,near); if(a<=0.) return; if(!hit) z=zn;
 vec3 p=vec3(w,z); vec3 n=vec3(0.); for(int i=min(STEPS,0);i<4;i++){ vec3 e=vec3(((i+3)>>1)&1,(i>>1)&1,i&1)*2.-1.; n+=e*map(p+.006*e); } n=normalize(n);
 vec3 r=reflect(vec3(0.,0.,-1.),n); float f=pow(1.-max(n.z,0.),2.4);
 vec3 film=.5+.5*cos(6.283*(vec3(0.,.33,.67)+f*1.1+n.y*.35+n.x*.2+T*.04)); vec3 c=env(r);
 if(DAY>.5) c=mix(c,film*.75+G*.25,f*.55);
 else { float hot=pow(max(n.z,0.),1.5); vec3 fire=mix(G,vec3(1.,.96,.88),.25+.6*hot); c=fire*(.42+.62*hot)+c*.62+film*f*.35+F*f*.30; c*=mix(.45,1.,AWAKE); }
 float open=AWAKE*mix(1.,.06,step(.972,fract(T*.23))*step(J,.1));
 for(int k=0;k<2;k++){ vec2 q=w-vec2(0.,.08)-vec2(k==0?-.21:.21,0.)-E*min(1.,1./max(length(E),.01))*.055; float ball=length(q*vec2(1.25,.80/max(open,.07)))-.125, m=1.-smoothstep(-.015,.015,ball);
  vec3 eye=vec3(.015,.025,.03)+F*.22*smoothstep(.02,-.10,length(q-vec2(.0,-.075))-.05); eye=mix(eye,vec3(1.),(1.-smoothstep(-.012,.012,length(q-vec2(-.032,.052))-.034))*step(.3,open)); c=mix(c,eye,m); }
 o=vec4(min(c,vec3(1.))*a,a); }`;
