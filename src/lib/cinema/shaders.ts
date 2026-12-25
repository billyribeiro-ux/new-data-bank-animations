export const quad = `#version 300 es
out vec2 uv;
void main(){uv=vec2((gl_VertexID<<1)&2,gl_VertexID&2);gl_Position=vec4(uv*2.-1.,0.,1.);}`;
const common = `precision highp float;
out vec4 col;
uniform vec3 tint;
uniform float t;
uniform float aspect;
uniform float center;
float hash(vec2 p){vec3 x=fract(vec3(p.xyx)*.1031);x+=dot(x,x.yzx+33.33);return fract((x.x+x.y)*x.z);}
float noise(vec2 p){vec2 i=floor(p),u=fract(p);u=u*u*(3.-2.*u);return mix(mix(hash(i),hash(i+vec2(1,0)),u.x),mix(hash(i+vec2(0,1)),hash(i+1.),u.x),u.y);}
`;
export const sky =
  `#version 300 es
` +
  common +
  `
in vec2 uv;
uniform int world;
void main(){
 vec2 p=(uv-vec2(center,.5))*vec2(aspect,1.);
 float r=length(p);
 float air=noise(p*3.+vec2(sin(t),cos(t))*.2)*.54+noise(p*6.5+.2*cos(t))*.27+noise(p*14.)*.14+noise(p*30.)*.05;
 vec3 base=vec3(.017,.019,.025)+.038*tint;
 vec3 haze=pow(tint,vec3(.77))*(1.-smoothstep(0.,1.2,r))*(.23+.28*air);
 float fog=exp(-abs(p.y+.16*sin(p.x*3.+t))*(7.+air*10.));
 float stars=step(.994,hash(floor(p*260.)))*max(0.,1.-length(fract(p*260.)-.5)*2.)*(.45+.28*sin(t*3.+p.x*160.));
 float dust=(hash(gl_FragCoord.xy)-.5)*.043;
 vec3 ink=base+haze*(.33+air)+fog*.14*tint+stars;
 vec2 q=(uv-.5)*vec2(aspect,1.);
 float tick=.03*cos(t);
 vec3 silver=vec3(.72,.86,1.);
 if(world==0){
  // Curved terminator with a thin atmospheric limb.
  float limb=length(q-vec2(-.14+tick,-1.12))-.91;
  ink=mix(vec3(.014,.018,.023)+tint*.06*air,ink,smoothstep(-.015,.006,limb));
  ink+=exp(-abs(limb)*90.)*(.52*tint+.28*silver)+.21*exp(-abs(limb)*20.)*silver;
  ink+=.3*stars;
 }else if(world==1){
  float shaft=(q.x+.14*sin(t))/(1.03-q.y);
  float ray=noise(vec2(shaft*18.,tick*7.))*.5+noise(vec2(shaft*65.,tick*9.))*.5;
  ink=mix(ink,vec3(.01,.08,.12),.48)+vec3(.13,.53,.7)*pow(uv.y,2.)*(.19+ray*ray);
  ink+=.26*vec3(.5,.9,1.)*step(.99,hash(floor(q*105.+vec2(0.,tick*27.))));
 }else if(world==2){
  for(int j=0;j<3;j++){
   float k=float(j),x=(q.x+tick*(k+1.)*.35)*(23.-k*5.);
   float h=hash(vec2(floor(x),k+3.))*.43-.05-k*.135;
   vec2 win=vec2(x*6.,q.y*105.);
   float light=step(.8,hash(floor(win)))*step(.53,fract(win.x))*step(.46,fract(win.y));
   if(q.y<h)ink=vec3(.012,.018,.025)+tint*(.11-k*.032)+light*mix(vec3(.9,.45,.2),tint,.53);
  }
 }else if(world==3){
  ink+=vec3(.45,.23,.08)*exp(-abs(q.y-.05)*6.);
  for(int j=0;j<5;j++){
   float k=float(j);
   float x=q.x+tick*k;
   float ridge=.04-.096*k+.14*noise(vec2(x*6.,k))+.045*noise(vec2(x*23.,k))+.015*noise(vec2(x*72.,k));
   if(q.y<ridge)ink=mix(.4*tint+vec3(.17,.13,.1),vec3(.016,.016,.025),.22*k+.07)+.05*exp((q.y-ridge)*18.);
  }
 }else if(world==4){
  for(int j=0;j<3;j++){
   float layer=float(j);
   float cell=(q.x+.03*layer*sin(t+q.y)+.016*sin(q.y*8.+layer))*(16.-3.*layer);
   float ht=hash(vec2(floor(cell),layer+.1))*.92;
   float blade=abs(fract(cell)-.5);
   float end=ht-uv.y;
   float veins=abs(sin(end*39.))*.27;
   if(end>0.&&blade<.012+veins*sqrt(end))ink=mix(ink,vec3(.018,.085,.045)+tint*(.25-layer*.075),.81);
  }
 }else if(world==5){
  float dial=length(p);
  float tickmark=fract(atan(p.y,p.x)*22.+.5*sin(t));
  float ring=abs(fract(dial*7.+.13*cos(t))-.5);
  ink+=silver*(.21*step(ring,.007)+.21*step(ring,.16)*step(tickmark,.06));
  ink+=tint*.17*step(.99,max(fract(p.x*20.),fract(p.y*20.)));
 }else if(world==6){
  vec2 u=abs(p);
  float z=1./max(.12,max(u.x,u.y*1.35));
  float bay=fract(z*1.5+.4*sin(t));
  float joint=smoothstep(.94,.99,bay);
  ink=ink*.58+(.22*tint+vec3(.13))*(.55*bay+joint)*smoothstep(.13,.26,r);
  if(abs(u.x-u.y*1.35)<.002)ink+=.24*tint;
 }else if(world==7){
  float streak=q.y-.48*q.x+.11*q.x*q.x;
  float x=fract(streak*13.);
  ink+=smoothstep(.976,.992,x)*(.44*silver+.33*tint);
  ink+=tint*.45*pow(max(0.,sin(q.x*5.+floor(streak*13.)*7.-t*2.)),12.)*step(x,.21);
 }else if(world==8){
  for(int j=0;j<4;j++){
   float k=float(j),h=p.y+.37*sin(1.1*k+t)*p.x+.08*k-.23;
   vec3 hue=mix(tint,tint.brg,k*.25);
   ink+=hue*(.46*exp(-abs(h)*180.)+.22*exp(-abs(h)*22.));
  }
 }else{
  vec2 moon=q-vec2(-.15+tick,.28);
  float crescent=(1.-smoothstep(.09,.092,length(moon)))*smoothstep(.082,.084,length(moon-vec2(.04,.025)));
  ink+=vec3(1.,.87,.63)*(crescent+.18*exp(-length(moon)*9.));
  ink+=smoothstep(.5,.83,air)*silver*.37;
  ink+=.13*max(0.,cos(q.y*18.+t+air*10.))*tint;
 }
 col=vec4(ink+dust,1.);
}`;
export const vertex = `#version 300 es
layout(location=0) in vec3 point;
layout(location=1) in vec2 param;
uniform vec4 lens;
uniform float aspect;
uniform float center;
out vec3 P;
out vec2 st;
mat2 spin(float a){return mat2(cos(a),sin(a),-sin(a),cos(a));}
void main(){
 st=param;
 vec3 p=point;
 p.yz=spin(lens.x)*p.yz;
 p.xz=spin(lens.y)*p.xz;
 p.xy=spin(lens.z)*p.xy;
 P=p;
 float w=4.6-p.z;
 vec2 scale=vec2(min(1.,1./aspect),min(1.,aspect))*.84;
 gl_Position=vec4(p.xy*scale*4.6*lens.w+vec2(center*2.-1.,0.)*w,-p.z,w);
}`;
export const metal =
  `#version 300 es
` +
  common +
  `
in vec3 P;
in vec2 st;
uniform vec3 key;
uniform int finish;
uniform int structure;
void main(){
 vec2 grid=fract(st*vec2(48.,24.));
 if((structure==3&&grid.y<.14)||(structure==10&&grid.x<.18)||(structure==5&&min(grid.x,grid.y)>.44)||(structure==11&&min(grid.x,grid.y)<.08))discard;
 vec3 N=normalize(cross(dFdx(P),dFdy(P)));
 vec3 V=normalize(vec3(0.,0.,4.6)-P);
 if(dot(N,V)<0.)N=-N;
 vec3 L=normalize(key);
 vec3 R=reflect(-V,N);
 float edge=pow(1.-abs(dot(N,V)),3.);
 float band=dot(R,L);
 float soft=pow(max(0.,dot(N,L)),2.);
 float stripe=smoothstep(.77,.84,band)*(.55+.45*sin(34.*band));
 float fres=pow(1.-abs(dot(N,L)),5.);
 float striation=sin(st.x*603.+4.*sin(st.y*19.+t));
 float thin=pow(abs(sin(st.y*100.+t)),18.);
 vec3 dye=tint;
 if(finish==1)dye=mix(tint,tint.gbr,.5+.5*sin(band*7.+t));
 if(finish==2)dye*=.64+.42*striation;
 if(finish==3)dye=mix(tint,vec3(.87,.58,.26),thin);
 if(finish==4)dye=mix(tint,tint.bgr,smoothstep(.45,.55,st.y));
 vec3 strip=vec3(1.,.96,.85)*stripe*.85+pow(max(0.,band),45.);
 float sky=pow(max(0.,.5+.5*R.y),4.);
 vec3 back=dye.gbr*.48*pow(max(0.,-dot(N,L)),2.);
 vec3 value=dye*(.13+.79*soft+sky*.65+.28*fres)+back+strip+edge*(.34+dye*.6);
 value+=vec3(.45,.61,.76)*pow(1.-abs(R.x-.35),25.);
 value+=.2*pow(max(0.,sin(10.*R.y+t)),16.)*dye;
 value*=.89+.11*striation;
 value=sqrt(max(value,vec3(0.)))*.96;
 col=vec4(value+(hash(gl_FragCoord.xy)-.5)*.055,1.);
}`;
export const blend = `#version 300 es
precision highp float;
uniform sampler2D front;
uniform sampler2D back;
uniform ivec3 cut;
uniform float progress;
in vec2 uv;
out vec4 col;
float show(int k,vec2 p){
 float x=p.x,y=p.y,r=length(p),a=atan(p.y,p.x);
 if(k==0)return y;
 if(k==1)return r*1.4-1.;
 if(k==2)return y*.64+abs(x)*.65-.32;
 if(k==3)return (x+y)*.5;
 if(k==4)return fract(x*5.)*1.44-.72+y*.25;
 if(k==5)return x*.7+.25*sin(y*8.);
 if(k==6)return abs(x)+abs(y)-1.;
 if(k==7)return r-.66+.24*sin(26.*r);
 if(k==8)return -y*.8+.16*x*x;
 if(k==9)return 1.-1.9*max(abs(x),abs(y));
 if(k==10)return sin(2.*a+7.*r)*.72+.15*r;
 if(k==11)return .7*sin(a*9.)+.3*(r-.5);
 if(k==12)return y*.64+.26*sin(23.*x);
 if(k==13)return .58*x+.39*fract(12.*y);
 if(k==14)return fract(a*.8)*1.6-.8+.12*r;
 if(k==15)return .7*fract(3.*x+floor(y*4.)*.311)+.44*y-.4;
 if(k==16)return 2.*abs(y)-1.;
 if(k==17)return x*.55+.38*sin(floor(y*28.)*13.);
 if(k==18)return min(abs(x),abs(y))*2.-1.;
 return .6*(-x+y*.42)+.1*cos(a*15.);
}
vec2 warp(int k,vec2 v,float w){
 vec2 p=v-.5;
 float r=length(p);
 if(k==0)return p*(1.-w*.64)+.5;
 if(k==1){float a=w*1.23;return mat2(cos(a),sin(a),-sin(a),cos(a))*p+.5;}
 if(k==2)return p*(1.+w*(.4+r))+.5;
 if(k==3)return p*(1.-w*r*r*2.)+.5;
 if(k==4)return v+vec2(w*.36,0.);
 if(k==5)return v-vec2(0.,p.y*w*.94);
 if(k==6){float a=w*(1.-r)*3.;return mat2(cos(a),sin(a),-sin(a),cos(a))*p+.5;}
 if(k==7)return v+vec2(w*.035*sin(p.y*50.),0.);
 if(k==8)return v+vec2(0.,.43*w);
 return v+p*sin(35.*r-7.*w)*w*.22;
}
vec2 mirrorUV(vec2 v){return 1.-abs(mod(v,2.)-1.);}
void main(){
 float t=progress;
 float d=show(cut.x,uv*2.-1.);
 float f=1.-smoothstep(-.12,.12,d-(t*2.4-1.2));
 vec2 a=mirrorUV(warp(cut.y,uv,t*t));
 vec2 b=mirrorUV(warp(cut.z,uv,-(1.-t)*(1.-t)));
 vec3 v=mix(texture(front,a).rgb,texture(back,b).rgb,f);
 col=vec4(v+.12*f*(1.-f),1.);
}`;
