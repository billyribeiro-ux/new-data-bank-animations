// A rectangular cloth is mapped onto a curved surface. Warp and weft stay
// attached to the material as it bends under the moving light.
export const vertex = `#version 300 es
precision highp float;
in vec2 uv;
out vec3 world;
out vec2 cloth;
uniform float time,variant,zoom,aspect,pitch;
uniform int form,force,view,rib;
const float tau=6.2831853;
mat2 rot(float a){return mat2(cos(a),sin(a),-sin(a),cos(a));}
vec3 surface(float a,float v,float t){
 float n=3.+floor(variant*.5),b=v*3.14159265;
 float c=cos(a),s=sin(a),r=.72+variant*.017;
 vec2 dir=vec2(c,s);
 float z=.08*sin(t+a*3.);
 if(form==0){
 float k=a*(.5+floor(variant/3.)*.5)+.45*sin(t);
 return vec3(dir*(.79+.44*v*cos(k)),.55*v*sin(k)+.29*sin(a*2.+t));}
 if(form==1)return vec3(dir*(.64+.47*v+(.15+.13*v)*cos(a*(n+2.)+t*.4)),.42*cos(v*2.7)+.14*cos(a*n+t));
 if(form==2)return vec3(rot(a*(1.1+variant*.12))*vec2(.84+.28*v,0.),(a-3.14)*.43+.18*sin(a*4.+t)+.23*v);
 if(form==3)return vec3(dir*(.62+.23*cos(b+.7)+.08*sin(a*(n+6.)+t)),v*1.21);
 if(form==4)return vec3((a-3.14)*.4,v*.91,.32*sin(a*(1.+variant*.1)+v*3.+t)+.12*cos(v*7.+t));
 if(form==5)return vec3(rot((a-3.14)*.34)*vec2(.98+.74*v,0.)-vec2(.72,0.),.2*sin(a*(n+1.)+t)*(.8+.5*v));
 if(form==6){
 vec2 p=rot(a*2.)*vec2(.89+.35*cos(3.*a+t)+.19*v,0.);
 return vec3(p,.4*sin(a*3.+t)+.18*v*cos(n*a));}
 if(form==7)return vec3(rot(a*2.)*vec2(.1+.145*a+(.1+.05*a)*cos(b),0.),.24*(a-3.14)+(.13+.05*a)*sin(b)+z);
 if(form==8)return vec3(dir*(.68+.51*v),.25-.65*v*v-.32*v+.15*(1.+v)*sin(a*n+t));
 if(form==9)return vec3(rot(v*(2.+variant*.3)+t*.5)*vec2((a-3.14)*.29,.2*sin(a*2.+t)),v*1.22);
 if(form==10)return vec3(rot((a-3.14)*.67)*vec2(r+.29*v,0.),.57*sin(a+t*.4)+.25*v);
 if(form==11)return vec3(dir*(.22+.67*cos(b*.5)+.08*sin(a*(n+5.)+t)),1.22*v);
 if(form==12)return vec3(dir*(.64+.55*v),.54-.9*exp(-3.*(v+1.))+.17*sin(n*a+4.*v+t));
 if(form==13)return vec3(v*.73*sin(a*.5)+.2*sin(a+t),(a-3.14)*.42,.26*abs(v)+.16*cos(v*6.+a*n+t));
 if(form==14)return vec3(dir*(.78+.23*cos(a*n+t)+.23*cos(b)),.27*sin(b)+.17*cos(a*n+t));
 if(form==15)return vec3(rot(a*1.7)*vec2(.12+a*.136,0.),v+.17*sin(a*2.+t));
 if(form==16)return vec3(dir*(.8+.48*v+.12*sin(6.*a-v+t)),.33*sin(n*a+t)*(.75+.72*v)+.11*cos(a*15.-t));
 if(form==17)return vec3((a-3.14)*.35,v*.95,.14*(a-3.14)*v+.22*cos(a*2.+t));
 if(form==18)return vec3(rot(a*(2.+variant*.18))*vec2(.77+.23*cos(b),0.),.37*(a-3.14)+.19*sin(b));
 if(form==19)return vec3(dir*(.69+.66*v),.23*cos(b*1.7+t)+.12*cos(a*n-t));
 return vec3((a-3.14)*.33,v,.38*abs(sin(a*(2.+variant*.24)+t))+.27*cos(b+t));}
void main(){
 float t=time;
 float a=uv.x*tau,v=2.*uv.y-1.,q=float(force);
 vec3 p=surface(a,v,t);
 float pulse=sin(t+q*.31);
 float h=sin(a*(1.+mod(q,4.))+t+v*2.);
 if(force==0)p*=1.+.11*pulse;
 if(force==1)p.yz*=1.+.13*pulse;
 if(force==2)p.z+=.24*h;
 if(force==3)p.x*=1.+.19*sin(p.y*3.+t);
 if(force==4)p.x+=.16*pulse*p.y*p.y;
 if(force==5)p.xy=rot(.36*p.z*pulse)*p.xy;
 if(force==6)p.xy*=1.-.31*exp(-4.*p.z*p.z)*(.6+.4*pulse);
 if(force==7)p.yz=rot(p.x*.48*pulse)*p.yz;
 if(force==8)p.xy*=1.+.2*v*pulse;
 if(force==9)p.y+=.06*sin(a*9.+3.*t);
 if(force==10)p.x+=.24*p.z*pulse;
 if(force==11)p.z*=1.25+.23*pulse;
 if(force==12)p.z+=.21*sin(p.y*3.+t);
 if(force==13)p.y+=.17*h;
 if(force==14)p.xy=rot(.36*h)*p.xy;
 if(force==15)p.xz*=1.+.17*pulse;
 if(force==16)p.z+=.37*p.x*p.x*pulse;
 if(force==17)p.x+=.12*cos(p.z*5.+t);
 if(force==18)p.xz=rot(.33*p.y+.25*pulse)*p.xz;
 if(force==19)p.yz=rot(.54*pulse)*p.yz;
 float f=float(rib);
 p.z+=.006*f*sin(a*(5.+f)+v*mod(f,3.)*2.+t*.6);
 float k=float(view),j=mod(k,5.);
 float spin=.32*sin(t+k*.27);
 p.xy=rot(-.4+variant*.13+spin+(j==0.?t:.0))*p.xy;
 p.xz=rot(.38+pitch+.3*cos(t+.29*k)+.1*j)*p.xz;
 p.yz=rot(.59+.46*sin(t+.42*k)+.14*floor(k/5.))*p.yz;
 world=p;cloth=uv;
 float camera=4.7+.31*sin(t+.73*k);
 float d=camera-p.z;
 gl_Position=vec4(p.xy*vec2(min(1.,1./aspect),min(aspect,1.))*zoom*3.28,-p.z,d);
}`;
export const fragment = `#version 300 es
precision highp float;
in vec3 world;
in vec2 cloth;
uniform int printMode;
uniform vec3 base,highlight,dark,lamp;
uniform float repeatSize;
out vec4 color;
float hash(vec2 p){return fract(sin(dot(p,vec2(12.9898,78.233)))*43758.5453);}
float stripe(float x,float w){float f=max(fwidth(x),.002);return (1.-smoothstep(w-f,w+f,abs(fract(x)-.5)));}
float pattern(vec2 p){
 float x=p.x,y=p.y;
 vec2 z=fract(p)-.5;
 if(printMode==0)return stripe(x,.062);
 if(printMode==1)return step(.5,fract((floor(x)+floor(y))*.5+z.x*.4+z.y*.4));
 if(printMode==2)return 1.-smoothstep(.24,.3,length(z));
 if(printMode==3)return stripe(y+abs(z.x),.18);
 if(printMode==4)return stripe(x+sin(y*.34)*.9,.13)*.6+.4*stripe(x*1.1,.2);
 if(printMode==5)return max(stripe(x,.065),stripe(y,.07));
 if(printMode==6)return stripe(x+hash(floor(p*vec2(1.,26.)))*.42,.21);
 if(printMode==7)return .45+.42*cos(x*.83);
 if(printMode==8)return stripe(abs(z.x)+abs(z.y),.09);
 if(printMode==9)return .9*stripe(y*.33,.075)+.1*stripe(y*3.,.1);
 if(printMode==10)return stripe(x*.6+sin(y*1.3+sin(x*.32)),.15);
 if(printMode==11)return stripe(x*.5,.2)*.48+.5*stripe(y*.5,.16);
 if(printMode==12)return stripe(length(p),.16);
 if(printMode==13)return stripe(y+z.x*z.x*1.35,.09);
 if(printMode==14)return .5+.49*cos(length(z)*16.+hash(floor(p))*2.);
 if(printMode==15)return max(stripe(x-y,.07),stripe(x+y,.05));
 if(printMode==16)return stripe(x+.11*sin(y*5.),.24);
 if(printMode==17)return stripe(mod(floor(x)+floor(y),2.)>.5?x*2.:y*2.,.29);
 if(printMode==18)return stripe(y+.4*sin(x*1.2),.17);
 return step(.55,hash(floor(p*3.)));
}
void main(){
 vec3 n=normalize(cross(dFdx(world),dFdy(world)));
 vec3 l=normalize(lamp);
 float light=.48+.52*dot(n,l);
 float gloss=pow(max(0.,dot(n,normalize(l+vec3(0.,0.,1.)))),18.);
 float edge=pow(1.-abs(n.z),3.);
 float pat=pattern((cloth-.5)*vec2(27.,13.)*repeatSize);
 vec3 ink=mix(base,highlight,.49*pat);
 float thread=stripe(cloth.x*175.,.085);
 vec3 fabric=mix(dark*.43,ink,pow(max(.0,light),1.45));
 fabric+=highlight*(.33*gloss+.22*edge+.055*thread);
 fabric*=.85+.12*world.z;
 float seam=smoothstep(.485,.5,abs(cloth.y-.5));
 color=vec4(mix(fabric,highlight*.91,seam)+.038*(hash(gl_FragCoord.xy)-.5),1.);
}`;
