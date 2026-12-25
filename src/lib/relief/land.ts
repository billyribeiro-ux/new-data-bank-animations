export const screen = `#version 300 es
out vec2 uv;
void main(){uv=vec2((gl_VertexID<<1)&2,gl_VertexID&2);gl_Position=vec4(uv*2.-1.,0.,1.);}`;

const world = `
precision highp float;
precision highp int;
uniform vec4 eye;
uniform float focal,aspect,t,seed;
uniform vec2 lamp,cloud;
uniform int terrain,force;
uniform vec3 zenith,glow,rock;
float hash(vec2 a){
 vec3 p=fract(vec3(a.xyx)*vec3(.1031,.103,.0973));
 p+=dot(p,p.yzx+33.33);
 return fract((p.x+p.y)*p.z);
}
float n(vec2 p){
 vec2 f=fract(p),i=floor(p);
 f=f*f*(3.-2.*f);
 return mix(mix(hash(i),hash(i+vec2(1,0)),f.x),mix(hash(i+vec2(0,1)),hash(i+1.),f.x),f.y);
}
const mat2 turn=mat2(.8,.6,-.6,.8);
float fb(vec2 p){
 float v=.52*n(p);
 p=turn*p*2.13+5.;v+=.26*n(p);
 p=turn*p*2.07+8.;v+=.13*n(p);
 p=turn*p*2.11+2.;v+=.065*n(p);
 return v+.0325*n(turn*p*2.2);
}
float ridge(float v){return 1.-abs(v*2.-1.);}
vec2 sun(){return vec2(.5+lamp.x/max(1.22,aspect)-eye.w*.1,.44+.66*lamp.y+.04*eye.z);}
`;
export const sky =
  `#version 300 es
` +
  world +
  `
in vec2 uv;
out vec4 color;
void main(){
 vec2 p=vec2((uv.x-.5)*aspect,uv.y-.43);
 vec2 q=vec2(p.x+eye.w*.6,p.y);
 float h=clamp(p.y*1.7,0.,1.);
 vec3 base=mix(glow,zenith,pow(h,.58));
 vec2 d=(uv-sun())*vec2(aspect,1.);
 float r=length(d);
 float size=.061+.055*hash(vec2(seed,5.));
 vec3 light=mix(glow,vec3(1.,.97,.84),.89);
 float stars=step(.992,hash(floor(q*200.)))*(1.-smoothstep(.04,.49,length(fract(q*200.)-.5)));
 float density=1.-dot(zenith,vec3(.5,.8,.3));
 base+=stars*density*h*(.64+.25*cos(t*3.+q.x*241.));
 base+=light*.43*exp(-r*5.2)+glow*.38*exp(-r*15.);
 float disc=1.-smoothstep(size-.001,size+.001,r);
 float moon=hash(vec2(seed,7.))*5.;
 if(moon<1.)disc*=smoothstep(size*.85,size*.87,length(d-vec2(.028,.02)));
 if(moon>=1.&&moon<2.)base+=exp(-abs(length(vec2(d.x,d.y*3.+d.x))-.175)*380.)*.25;
 base=mix(base,light,disc*.93);
 float front=fb(vec2(q.x*1.84,q.y*5.7)+cloud*.44+seed);
 float clouds=smoothstep(.44,.83,front)*smoothstep(.01,.33,p.y);
 base=mix(base,mix(zenith,glow,.46)+light*pow(front,5.)*.52,clouds*.72);
 float dust=hash(gl_FragCoord.xy)*.022;
 float streak=smoothstep(.78,1.,n(q*vec2(8.,160.)+cloud+seed));
 base+=streak*glow*.13;
 color=vec4(base+dust,1.);
}`;
export const mountain =
  `#version 300 es
` +
  world +
  `
layout(location=0) in vec2 grid;
out vec3 position;
out vec2 field;
out float altitude;
float raise(vec2 p){
 float a=fb(p*.68),b=fb(turn*p*1.24+8.),f=ridge(a),e=ridge(b);
 if(terrain==0)return 1.78*pow(f,4.)*(.4+b)+.42*a;
 if(terrain==1)return .45+.42*cos(p.x*2.45+p.y*1.75+3.*a)+.36*b;
 if(terrain==2)return .32+1.16*smoothstep(.44,.51,a)+.26*b;
 if(terrain==3)return .19+1.68*smoothstep(.43,.76,b)+.27*e;
 if(terrain==4)return .21+1.72*pow(f,3.)*b+.4*e;
 if(terrain==5)return .1+2.12*a*a+.32*b;
 if(terrain==6)return .28+(1.1*f+.42*b)*smoothstep(.1,1.5,abs(p.x+.77*sin(p.y)));
 if(terrain==7)return .1+1.4*fb(p*vec2(.3,.75));
 if(terrain==8)return .21+floor(a*6.)*.28+.4*b;
 if(terrain==9)return .13+1.45*smoothstep(.52,.78,a)+.23*b;
 if(terrain==10)return floor((a+.14*b)*12.)*.17+.04*b;
 if(terrain==11)return .26+1.3*e*e*a+.37*f;
 if(terrain==12)return .19+smoothstep(.4,1.,abs(p.x+.28*p.y))*(1.32*a+.75*f);
 if(terrain==13)return .27+smoothstep(.58,.65,b)*.97+.25*a;
 if(terrain==14)return .22+1.33*smoothstep(.43,.58,a)*(.68+.54*b);
 if(terrain==15)return .39+a*.93+b*.48+n(p*24.)*.085;
 if(terrain==16)return .22+pow(e,6.)*1.24+.34*a;
 if(terrain==17)return .23+a*f*1.42+.66*e*b;
 if(terrain==18)return .16+.58*smoothstep(.38,.74,a)+.22*b;
 return .22+1.16*f*f*f+.27*e;
}
void main(){
 float z=1.35+grid.y*(5.+grid.y*11.);
 float x=(grid.x-.5)*z*aspect/focal;
 vec2 p=vec2(x+eye.x+eye.w*z,z+eye.y);
 float a=sin(t),b=cos(t);
 float uplift=0.;
 if(force==0)uplift=.22*sin(.84*p.y-t);
 if(force==1)p.x*=1.+a*.17;
 if(force==2)uplift=.27*a*tanh(p.x);
 if(force==3)p*=1.+b*.11;
 if(force==4)uplift=.17*cos(3.*length(p)-t*2.);
 if(force==5)p.x+=.6*sin(p.y*.63+t);
 if(force==6)uplift=.23*a;
 if(force==7)uplift=.24*cos(p.x*.74+t);
 if(force==8)p.y+=.36*p.x*sin(t);
 if(force==9)p.y+=.35*cos(p.x*1.75-t);
 field=p+vec2(seed*.81,seed*1.31);
 float h=raise(field);
 float y=(h+uplift)*smoothstep(1.35,4.4,z)*1.13-.91-eye.z;
 position=vec3(x,y,z);
 altitude=h;
 gl_Position=vec4(grid.x*2.-1.,(y*focal/z-.052)*2.,grid.y*1.92-.98,1.);
}`;
export const stone =
  `#version 300 es
` +
  world +
  `
in vec3 position;
in vec2 field;
in float altitude;
out vec4 color;
void main(){
 vec3 normal=normalize(cross(dFdx(position),dFdy(position)));
 if(normal.y<0.)normal=-normal;
 vec3 key=normalize(vec3(lamp.x*3.4,.32+lamp.y,.72));
 float diffuse=max(0.,dot(normal,key));
 float mineral=n(field*68.)*.19+n(field*27.)*.12;
 float vein=.5+.5*cos(altitude*73.+mineral*5.);
 float edge=pow(1.-abs(normal.y),2.);
 vec3 low=rock*(.43+.6*mineral)+zenith*.19;
 vec3 high=glow*.54+rock*.58;
 vec3 albedo=mix(low,high,diffuse*diffuse);
 albedo*=1.04+mineral*.6+vein*.09;
 if(terrain==0||terrain==14||terrain==17||terrain==13){
 float ice=smoothstep(.87,1.36,altitude+mineral-.44*edge);
 albedo=mix(albedo,mix(zenith*.6+vec3(.2,.24,.31),vec3(.99,.96,.9),diffuse),ice);
 }
 if(terrain==4)albedo+=vec3(.86,.16,.018)*pow(vein,12.)*smoothstep(1.24,1.64,altitude);
 if(terrain==15||terrain==7)albedo+=vec3(.03,.14,.04)*diffuse;
 float fog=1.-exp(-max(0.,position.z-2.)*.115);
 vec3 air=mix(zenith,glow,.62+.26*diffuse);
 color=vec4(mix(albedo,air,fog*fog)+.028*(hash(gl_FragCoord.xy)-.5),1.);
}`;
export const composite = `#version 300 es
precision highp float;
precision highp int;
in vec2 uv;
uniform sampler2D front,nextFrame;
uniform float progress,aspect;
uniform vec4 leftWater,rightWater;
uniform ivec3 cut;
out vec4 color;
float salt(vec2 p){vec3 a=fract(vec3(p.xyx)*.1031);a+=dot(a,a.yzx+33.33);return fract((a.x+a.y)*a.z);}
float aperture(vec2 p,int k){
 float x=p.x,y=p.y,r=length(p),a=atan(y,x);
 if(k==0)return x*.62+y*.27+.1*sin(y*13.);
 if(k==1)return y*.64+.23*sin(6.*x+3.*y);
 if(k==2)return length(vec2(x,y*2.))*.8-.92;
 if(k==3)return .75*y-.17*x*x;
 if(k==4)return abs(x)-abs(y);
 if(k==5)return 1.8*abs(x)-.94;
 if(k==6)return max(abs(x),abs(y+.15)) *1.55-.92;
 if(k==7)return length(p+vec2(.7,.23))*.78-.83;
 if(k==8)return .62*y+.52*salt(floor(p*70.))-.24;
 if(k==9)return .86*x+.12*sin(y*28.);
 if(k==10)return .8*sin(3.*r+1.3*x);
 if(k==11)return .66*y+.6*salt(vec2(floor(x*42.),1.))-.3;
 if(k==12)return abs(r-.58)*2.-.82;
 if(k==13)return sin(a*3.)*.59+r*.53-.36;
 if(k==14)return fract(6.*(x+y))*.82-.41+x*.53;
 if(k==15)return a*.3;
 if(k==16)return .34*sin(x*43.)+.61*y;
 if(k==17)return .46*x+.48*cos(a*3.+r*7.);
 if(k==18)return .78*y+.16*cos(x*17.+y*4.);
 return .43*x+.31*y+.38*salt(floor(p*18.))-.19;
}
vec2 shift(vec2 v,int k,float w){
 vec2 p=v-.5;
 float r=length(p),x=p.x,y=p.y;
 vec2 d=vec2(0.);
 if(k==0)d=vec2(y*.76,0.);
 if(k==1)d=vec2(.08,-.45);
 if(k==2)d=vec2(-y,x)*(.22+r);
 if(k==3)d=vec2(x*abs(y)*1.6,y*.16);
 if(k==4)d=-.78*p;
 if(k==5)d=vec2(0.,.45);
 if(k==6)d=vec2(0.,-y*.92);
 if(k==7)d=vec2(sin(9.*y),cos(5.*x))*.22;
 if(k==8)d=vec2(x*y*2.,x*.11);
 if(k==9)d=vec2(y*y*1.8,-.32);
 if(k==10)d=p*r*r*4.;
 if(k==11)d=vec2(.12*sin(83.*y),0.);
 if(k==12)d=vec2(.047*cos(x*51.+y*27.),.15*x);
 if(k==13)d=vec2(sin(8.*r),cos(8.*r))*.22;
 if(k==14)d=vec2(y,-x)*(.97-r);
 if(k==15)d=vec2(x*.54,.27*cos(15.*x));
 if(k==16)d=vec2(x*.87,-y*.42);
 if(k==17)d=vec2(x*x,y*y)*1.45;
 if(k==18)d=normalize(p+vec2(.000001))*.21;
 if(k==19)d=vec2(-x*.19,y*.53-.38);
 if(k==20)d=vec2(.39,y*.14);
 if(k==21)d=p*.34*cos(34.*r);
 if(k==22)d=vec2(-x,.21*x);
 if(k==23)d=vec2(cos(y*27.),sin(x*17.))*.16;
 if(k==24)d=vec2(abs(x)*.69,abs(y)*.62);
 return 1.-abs(mod(v+d*w,2.)-1.);
}
vec3 view(sampler2D image,vec2 p,vec4 water){
 float horizon=.29;
 if(p.y>=horizon)return texture(image,p).rgb;
 vec2 q=vec2((p.x-.5)*aspect,horizon-p.y);
 float t=water.y,z=q.y,x=q.x;
 float wave=.0;
 int k=int(water.x);
 if(k==0)wave=sin(82.*x+310.*z+3.*t);
 if(k==1)wave=cos(160.*length(q)-5.*t);
 if(k==2)wave=sin(175.*z+5.*sin(8.*x+t));
 if(k==3)wave=sin(x*40.+z*413.+5.*t)*cos(34.*x-3.*t);
 if(k==4)wave=sin(85.*z+sin(x*16.)*9.+3.*cos(t+7.*x));
 float glint=salt(floor(q*vec2(92.,660.)));
 float offset=(wave+.62*sin(z*641.+x*21.-t*4.)+glint-.5)*(.001+.112*z);
 vec2 look=vec2(p.x+offset,2.*horizon-p.y+offset);
 vec3 waterColor=texture(image,look).rgb*vec3(.68,.77,.89)*(.96-z*.63);
 float sparkle=exp(-abs(p.x-water.z+offset)*36.);
 return waterColor+vec3(1.,.88,.62)*sparkle*pow(glint,6.)*.68+.011*wave+.06*glint*smoothstep(.5,1.,wave);
}
void main(){
 vec3 v;
 if(progress<=0.)v=view(front,uv,leftWater);
 else if(progress>=1.)v=view(nextFrame,uv,rightWater);
 else{
 float t=smoothstep(.0,1.,progress);
 float edge=(t*2.4-1.2)-aperture(uv*2.-1.,cut.x);
 float m=smoothstep(-.115,.115,edge);
 vec2 a=shift(uv,cut.y,t*t),b=shift(uv,cut.z,-(1.-t)*(1.-t));
 v=mix(view(front,a,leftWater),view(nextFrame,b,rightWater),m);
 v+=vec3(1.,.77,.51)*exp(-abs(edge)*39.)*.13;
 }
 float vignette=dot(uv-.5,uv-.5);
 color=vec4(v*(1.04-.56*vignette)+(salt(gl_FragCoord.xy)-.5)*.035,1.);
}`;
