// Colours in this miniature are authored directly in display space.
export const vertex = `
varying vec3 p, n, v;
void main() {
  p=position;
  n=normalMatrix*normal;
  vec4 eye=modelViewMatrix*vec4(position,1.);
  v=eye.xyz;
  gl_Position=projectionMatrix*eye;
}`;

const grain = `
float hash(vec3 p){
  p=fract(p*.1031);
  p+=dot(p,p.zyx+31.32);
  return fract((p.x+p.y)*p.z);
}
float noise3(vec3 p){
  vec3 i=floor(p), f=fract(p);
  f=f*f*(3.-2.*f);
  vec3 o=vec3(0,1,0);
  return mix(
    mix(mix(hash(i),hash(i+o.yxx),f.x),mix(hash(i+o),hash(i+o.yyx),f.x),f.y),
    mix(mix(hash(i+o.xxy),hash(i+o.yxy),f.x),mix(hash(i+o.xyy),hash(i+1.),f.x),f.y),f.z);
}
float cloud(vec3 x){
  return .52*noise3(x)+.26*noise3(x*2.15)+.13*noise3(x*4.4)+.064*noise3(x*9.)+.034*noise3(x*18.);
}`;

export const surface = `
uniform float time;
uniform vec3 core;
varying vec3 p,n,v;
${grain}
void main(){
  vec3 N=normalize(n), V=normalize(-v);
  float rim=pow(max(0.,1.-dot(N,V)),2.3);
  vec3 L=normalize(core-v);
  float light=dot(N,L);
  vec3 color;
#ifdef SUN
  vec3 coord=p*4.;
  float flow=cloud(coord+time*.04);
  float turbulence=cloud(coord*3.8+flow*3.+vec3(0,time*.1,0));
  float pores=noise3(coord*47.+turbulence*6.);
  float heat=flow*.34+.77*turbulence+pores*.16;
  color=mix(vec3(.92,.21,.028),vec3(1.,.71,.18),smoothstep(.34,.73,heat));
  color=mix(color,vec3(1.,1.,.84),smoothstep(.58,.94,heat+rim*.6));
  color+=vec3(.12,.1,.01)*max(0.,N.y*.6-N.x*.4);
#else
  vec3 R=reflect(-V,N);
  float spec=pow(max(0.,dot(R,L)),20.);
  float bounce=pow(max(0.,dot(R,normalize(vec3(-1.,1.,.4)))),14.);
#ifdef METAL
  float wear=noise3(p*110.);
  float stripe=pow(max(0.,1.-abs(R.y-.48)),7.)+.6*pow(max(0.,1.-abs(R.x-.08)),20.);
  color=vec3(.36,.17,.056)*(.63+light*.35+wear*.38);
  color+=vec3(1.,.79,.48)*(.14*rim+stripe*.76+bounce*.95+1.6*spec+.44*max(0.,light));
  color+=vec3(.28,.41,.53)*pow(max(0.,R.z),6.);
#else
  float f=cloud(p*4.);
#ifdef TERRA
  float ocean=cloud(p*10.+f*2.);
  float land=smoothstep(.54,.56,f*.72+ocean*.28);
  color=mix(vec3(.055,.46,.71),vec3(.91,.7,.35)*(.65+.65*ocean),land);
  color=mix(color,vec3(.95,.92,.81),smoothstep(.56,.76,cloud(p*12.+ocean*2.)));
  color+=vec3(.15,.27,.3)*smoothstep(.87,.93,abs(p.y)+.06*f);
#elif defined(RINGS)
  float band=sin(p.y*76.+f*6.)*.13+sin(p.y*21.)*.29+f*.69+.14*sin(p.y*235.);
  color=mix(vec3(.61,.32,.19),vec3(1.,.93,.79),band);
#else
  float stone=cloud(p*18.+f);
  color=mix(vec3(.29,.17,.12),vec3(.94,.83,.71),f*.7+stone*.55);
#endif
  #ifdef TERRA
  color*=.28+1.0*max(0.,light);
  color+=vec3(.015,.10,.17)*max(0.,N.y+.22);
#else
  color*=.13+1.04*max(0.,light);
#endif
  color+=vec3(.05,.13,.18)*max(0.,N.y-N.x*.35);
  color+=vec3(1.,.84,.54)*(.26*spec+rim*max(.025,light+.35));
  color+=vec3(.21,.4,.5)*(bounce*.36+rim*.43);
#endif
#endif
  gl_FragColor=vec4(color,1.);
}`;

export const fullscreen = `
varying vec2 coord;
void main(){
  coord=uv;
  gl_Position=vec4(position.xy,0.,1.);
}`;

export const finish = `
uniform sampler2D beauty,depthMap;
uniform vec2 pixel,sun;
uniform float focus,iris,radius,clock,sourceDepth;
varying vec2 coord;
${grain}
float distanceToLens(vec2 xy){
  float z=texture2D(depthMap,xy).r;
  return 4./(80.-z*79.95);
}
void main(){
  vec3 color=texture2D(beauty,coord).rgb;
  float depth=distanceToLens(coord);
  float coc=min(7.,iris*abs(1.-focus/depth));
  vec2 spoke=vec2(.0,1.);
  if(coc>.62){
    for(int i=0;i<12;i++){
      spoke=mat2(-.7374,.6755,-.6755,-.7374)*spoke;
      color+=texture2D(beauty,coord+sqrt((float(i)+.5)/12.)*spoke*coc*pixel).rgb;
    }
    color/=13.;
  }
  vec2 d=coord-sun;
  vec2 ray=d*pixel.y/pixel;
  float r=length(ray)/radius;
  float base=hash(vec3(gl_FragCoord.xy,0.));
  // Integrate forward-scattered dust. Foreground hardware eclipses the light.
  float light=0.;
  for(int i=0;i<16;i++){
    float s=(float(i)+base)/16.;
    vec2 uv=coord-d*s;
    float nearZ=distanceToLens(uv);
    light+=smoothstep(sourceDepth-1.15,sourceDepth-.9,nearZ)*s;
  }

  float streak=noise3(vec3(normalize(ray)*61.,clock*.13));
  vec3 glow=vec3(1.,.466,.117);
  float scatter=(.33+.18*streak)*exp(-max(0.,r-1.)*.95);
  float flare=.074*exp(-abs(ray.y)*75.-abs(ray.x)*1.7);
  float edge=exp(-abs(r-.99)*10.);
  color+=glow*(scatter+flare+.55*edge)*(light/8.)*smoothstep(.74,1.,r);
  color+=vec3(.054,.115,.135)*exp(-2.3*length(ray-vec2(.23,.23)))*smoothstep(9.,22.,depth);
  color*=1.03-.54*dot(coord-.5,coord-.5);
  gl_FragColor=vec4(color+(.5-base)*.032,1.);
}`;
