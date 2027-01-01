import type { Site } from "./camera";
// Five stages of the surface shader. Each entry is a GLSL expression.
// q = texture coordinates, w = position, n = normal in camera space.
// A single shader program handles all combinations via uniform switches.
export const stages = [
  [
    ["Axial", "vec2(w.x,w.y)"],
    ["Latitude", "vec2(q.x*3.,q.y)"],
    ["Azimuth", "vec2(atan(w.x,w.z+.0001)*.3,w.y)"],
    ["Spectral", "n.xy*.54"],
    ["Ripple", "w.xy+.04*sin(w.yx*15.)"],
    ["Isometric", "vec2(w.x+w.z,w.y-w.x*.5+w.z*.5)"],
    ["Lens plane", "q-.5"],
    ["Spiral", "vec2(length(w.xy),atan(w.y,w.x+.0001)*.5+length(w.xy)*2.)"],
    ["Equatorial", "vec2(length(w.xz),w.y)"],
    ["Kaleidoscope", "abs(abs(w.xy)-.52)"],
    ["Cellular", "fract(w.yz*3.)-.5"],
    ["Strata", "w.yx+cos(w.z)*.3"],
    ["Drape", "q+sin(w.xy)*.2"],
    ["Helical", "vec2(w.y*2.,w.z+w.x*w.y)"],
    ["Cross section", "w.zx"],
    ["Vortex", "vec2(w.x*cos(w.y)-w.z*sin(w.y),w.y)"],
    ["Crystal", "vec2(dot(n,vec3(.83,.4,-.1)),n.y)"],
    ["Braid", "vec2(sin(w.x*4.),cos(w.y*4.))*.5"],
    ["Fisheye", "n.xy*(1.+n.z)"],
    ["Interference", "w.zx*.5+q.yx*.7"],
  ],
  [
    ["Brushing", "sin(a.x*188.)"],
    ["Lathe lines", "cos(a.y*195.)"],
    ["Moire", "sin(a.x*91.)*cos(a.y*124.)"],
    ["Etched waves", "sin(a.y*107.+sin(a.x*34.)*3.)"],
    ["Topography", "cos(112.*length(a))"],
    ["Crosshatch", "sin(85.*(a.x-a.y))*sin(85.*(a.x+a.y))"],
    ["Dot matrix", "smoothstep(.19,.21,length(fract(a*22.)-.5))-.7"],
    ["Carbon weave", "sign(sin(a.x*71.)*cos(a.y*71.))"],
    ["Hairline", "step(.92,fract(a.x*14.))"],
    ["Satin", "noise2(vec2(a.x*12.,a.y*134.))-.5"],
    ["Marble", "sin(a.y*54.+noise2(a*7.)*15.)"],
    ["Hammered", "noise2(floor(a*40.))*2.-1."],
    ["Fish scales", "cos(17.*length(fract(a*16.)-.5))"],
    ["Opal", "sin(42.*dot(a,a))"],
    ["Chevron", "sin(a.y*87.+abs(fract(a.x*7.)-.5)*13.)"],
    ["Tartan", "step(.78,fract(a.x*9.))+step(.88,fract(a.y*11.))-.4"],
    ["Conduit", "1.-smoothstep(.05,.2,min(abs(fract(a.x*18.)-.5),abs(fract(a.y*18.)-.5)))"],
    ["Linen", "noise2(a*221.)+sin(a.x*210.)*.44-.5"],
    ["Granite", "noise2(a*59.)*noise2(a*105.)*3.-.6"],
    ["Chain mail", "cos(33.*length(fract(a*12.)-.5))*.64+sin(a.y*131.)*.36"],
  ],
  [
    ["Vertical strip", "abs(n.x-.36)"],
    ["Ceiling bounce", "abs(n.y-.68)"],
    ["Soft box", "max(abs(n.y-.42),abs(n.x+.37))"],
    ["Rim line", "abs(n.z-.24)"],
    ["Venetian", "abs(fract(n.y*4.)-.26)*2.5"],
    ["Tower", "abs(n.x+n.y*.38+.53)"],
    ["Parabolic strip", "abs(n.y-n.x*n.x*.8+.56)"],
    ["Horst", "abs(abs(n.y)-.52)"],
    ["Split box", "abs(abs(n.x)-.59)"],
    ["Studio dome", "abs(n.z-.75)"],
    ["Bounce card", "abs(n.y+.75)"],
    ["Stagger", "abs(n.x-.47*sign(n.y))"],
    ["Facet box", "abs(abs(n.x)+abs(n.y)-.79)"],
    ["Circular lamp", "abs(length(n.xy-vec2(.38,.24))-.19)"],
    ["Horizon glow", "abs(n.y-.09)"],
    ["Compound line", "abs(n.y+n.x*n.z*.77-.45)"],
    ["Wave box", "abs(n.x-.4*sin(n.y*5.))"],
    ["Cinema screen", "abs(max(abs(n.x),abs(n.y))-.52)"],
    ["Neon cross", "min(abs(n.x+.49),abs(n.y-.58))"],
    ["Lens slit", "abs(n.x*n.x-n.y*n.y-.35)"],
  ],
  [
    ["Orbital flash", "sin(t+w.x+w.y)"],
    ["Flare chase", "sin(t*1.32+n.x*4.)"],
    ["Refraction", "cos(n.z*7.-t*.38+w.y)"],
    ["Noon", "cos(w.y*3.+t*.74)"],
    ["Sundial", "sin(t+atan(n.y,n.x+.0001)*2.)"],
    ["Pendulum beam", "cos(4.*n.x-2.*sin(t))"],
    ["Tide", "sin(length(w)*5.-t)"],
    ["Atmosphere", "sin(n.x*2.+t*.46+w.z*3.)"],
    ["Power pulse", "sin(2.*t+q.x*6.283)"],
    ["Lantern", "cos(t*.72+acos(clamp(n.y,-1.,1.))*4.)"],
    ["Veil", "cos(t*.68+2.*sin(w.z*3.))"],
    ["Gliding lamp", "sin(t*.6+6.*dot(n,vec3(.27,.5,-.7)))"],
    ["Triplet", "sin(t*.67+w.y*6.)*cos(w.x*4.)"],
    ["Shimmer", "cos(t*1.27+noise2(q*8.)*8.)"],
    ["Tidal eclipse", "sin(t-w.y-n.y*n.y*7.)"],
    ["Caustic", "sin(2.*t+sin(w.z*7.+t)+cos(4.*w.x))"],
    ["Firelight", "cos(t*.65+w.x*2.+n.z*3.)"],
    ["Light trail", "sin(t*2.+abs(w.y)*7.)"],
    ["Lattice", "cos(t+w.x*3.)*sin(t*.65+w.y*3.)"],
    ["Lighthouse", "cos(t+atan(w.x,w.z+.0001))"],
  ],
  [
    ["Copper", "vec3(1.,.61,.4)"],
    ["Titanium", "vec3(.77,.88,1.)"],
    ["Oil film", "spectrum(rim*1.34+.23*n.y)"],
    ["Ultraviolet", "mix(vec3(.39,.21,1.),vec3(.4,.8,1.),rim)"],
    ["Gold leaf", "mix(vec3(1.,.5,.16),vec3(1.,.95,.6),n.z)"],
    ["Dichroic", "mix(key,alt,smoothstep(.21,.7,rim))"],
    ["Ceramic", "mix(vec3(1.),base,.24)"],
    ["Pearl", "spectrum(n.x*.27+n.y*.2)*.34+.66"],
    ["Liquid silver", "mix(vec3(.72,.74,.77),vec3(.88,1.,1.),abs(n.y))"],
    ["Rose quartz", "mix(vec3(.95,.37,.47),vec3(1.,.82,.73),n.z)"],
    ["Bismuth", "spectrum(n.z*1.2+n.x*.4)"],
    ["Frost", "mix(vec3(.54,.92,1.),vec3(1.),rim)"],
    ["Silk dye", "mix(base,key,n.z*n.z)"],
    ["Prismatic", "spectrum(.4+n.y*.42+.12*shift)"],
    ["Candy coat", "mix(alt,vec3(1.),rim*.62)"],
    ["Brass", "mix(vec3(.51,.32,.09),vec3(1.,.88,.44),abs(n.y))"],
    ["Amethyst", "mix(vec3(.9,.73,1.),vec3(.59,.36,1.),rim)"],
    ["Anodized", "mix(key,spectrum(a.y*.11+rim),.45)"],
    ["Cobalt", "mix(vec3(.29,.38,1.),vec3(.87,.9,1.),n.z)"],
    ["Mother of pearl", "spectrum(.2*shift+rim*.28)*.44+.56"],
  ],
] as const;
export const finishIds = ({ group: g, variant: v }: Site) =>
  g === 9
    ? []
    : [
        g + v,
        g * 3 + v * 7,
        g * 7 + v * 11,
        g * 9 + v * 13,
        g * 13 + v * 17 + Math.floor(v / 5),
      ].map((n) => n % 20);
export const shaderName = (s: Site) =>
  s.group === 9
    ? "Particle morph"
    : finishIds(s)
        .map((n, i) => stages[i][n][0])
        .join(" / ");
function select(stage: number, slot: string) {
  return (
    "switch(mode" +
    stage +
    "){" +
    stages[stage]
      .map(([, expr], i) => "case " + i + ": " + slot + " = " + expr + "; break;")
      .join("") +
    "}"
  );
}
export const vertexShader = `
varying vec3 N,W,V;
varying vec2 Q;
void main() {
 vec4 local=vec4(position,1.);
 vec4 mv=modelViewMatrix*local;
 N=normalMatrix*normal;
 V=-mv.xyz;
 W=(modelMatrix*local).xyz;
 Q=uv;
 gl_Position=projectionMatrix*mv;
}
`;
export const fragmentShader = `
varying vec3 N,W,V;
varying vec2 Q;
uniform vec3 base,key,alt;
uniform float sheen,t;
uniform int mode0,mode1,mode2,mode3,mode4;
float noise2(vec2 a){
 vec3 z=fract(vec3(a.xyx)*.1031);
 z+=dot(z,z.yzx+33.33);
 return fract((z.x+z.y)*z.z);
}
vec3 spectrum(float x){ return .55+.45*cos(6.283*(x+vec3(.04,.36,.68))); }
void main(){
 vec3 n=normalize(N)*(gl_FrontFacing?1.:-1.);
 vec3 v=normalize(V);
 vec3 w=W;vec2 q=Q;
 vec2 a=vec2(0.);float grain=0.,box=0.,shift=0.;
 float rim=1.-clamp(dot(n,v),0.,1.);
 vec3 tint=key;
 ${select(0, "a")}
 ${select(1, "grain")}
 ${select(2, "box")}
 ${select(3, "shift")}
 ${select(4, "tint")}
 vec3 light=normalize(vec3(-.62,.78,.5));
 float diffuse=dot(light,n);
 float glow=smoothstep(.59,.995,shift);
 float spec=pow(max(dot(normalize(light+v),n),0.),62.);
 float fres=pow(rim,2.8);
 float brush=1.-smoothstep(.01,.085+sheen*.03,box);
 float layer=box>.18?.08:.18;
 vec3 col=base*(.39+.55*diffuse+.26*n.z+.05*shift+grain*.12);
 col+=alt*(.28*max(-diffuse,0.)+.07*glow);
 col+=tint*(.075+sheen*(layer+.4*brush+.22*glow+.52*fres));
 col+=vec3(spec*.78+fres*.29+brush*.25*sheen);
 col=mix(col,base*(.92+.2*shift)+tint*.12,step(1.5,sheen));
 float mist=clamp((length(V)-7.)*.13,0.,.8);
 gl_FragColor=vec4(mix(col,alt*.35,mist),1.);
}
`;
