import * as T from "three";
import { type Site, type Frame, cameraPose } from "./camera";
import { workshop, tau, sin, cos, rgb, type Kit } from "./workshop";
import { orbit, gates, projector, optical, wheel, structure, cells } from "./machine";
import { liquid, layers, cloud, plant, relief, pendulum, orrery } from "./nature";
import { typepiece, records, robot, watch } from "./objects";
export { cameraName, shots } from "./camera";
export { shaderName, stages, finishIds } from "./finish";
export type { Site, Frame };
const build: ((k: Kit) => void)[] = [
  orbit,
  gates,
  projector,
  optical,
  wheel,
  structure,
  cells,
  liquid,
  (k) => layers(k, false),
  cloud,
  (k) => typepiece(k, false),
  records,
  plant,
  (k) => layers(k, true),
  robot,
  relief,
  pendulum,
  (k) => typepiece(k, true),
  watch,
  orrery,
];
export type Art = { kind: "canvas" | "webgl"; draw: (f: Frame) => void; dispose: () => void };
function fallback(canvas: HTMLCanvasElement, s: Site): Art {
  const c = canvas.getContext("2d")!;
  return {
    kind: "canvas",
    draw(f) {
      const { width: w, height: h } = f;
      if (canvas.width !== w || canvas.height !== h) {
        canvas.width = w;
        canvas.height = h;
      }
      const portrait = w / h < 1.05;
      const r = Math.min(w, h) * 0.36,
        u = f.p * 0.47 + (f.quiet ? 0 : f.t * 0.25) + s.variant;
      c.setTransform(1, 0, 0, 1, 0, 0);
      c.fillStyle = s.colors[0];
      c.fillRect(0, 0, w, h);
      c.translate(w * (portrait ? 0.5 : 0.66), h * (portrait ? 0.35 : 0.5));
      const light = c.createRadialGradient(0, 0, r * 0.15, 0, 0, r * 1.38);
      light.addColorStop(0, s.colors[3]);
      light.addColorStop(1, s.colors[0]);
      c.fillStyle = light;
      c.beginPath();
      c.arc(0, 0, r * 1.38, 0, tau);
      c.fill();
      for (let i = 0; i < 36; i++) {
        const a = u * 0.25 + i * 0.044;
        c.strokeStyle = s.colors[1 + (i % 4)];
        c.lineWidth = w * 0.0015;
        c.beginPath();
        c.ellipse(
          0,
          0,
          r * (0.73 + 0.18 * cos(a * 3)),
          r * (0.5 + 0.31 * sin(i * 0.03 + u * 0.47)),
          a,
          0,
          tau,
        );
        c.stroke();
      }
      c.fillStyle = s.colors[1];
      c.textAlign = "center";
      c.textBaseline = "middle";
      c.font = "italic " + r * 0.42 + "px Georgia";
      c.fillText(s.name.slice(0, 1), 0, 0);
    },
    dispose() {},
  };
}
export function mountArt(canvas: HTMLCanvasElement, site: Site): Art {
  const gl = canvas.getContext("webgl2", {
    alpha: false,
    antialias: true,
    preserveDrawingBuffer: true,
    powerPreference: "high-performance",
  });
  if (!gl) return fallback(canvas, site);
  // An earlier canvas upload may leave these sticky WebGL flags enabled.
  gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, false);
  gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, false);

  const renderer = new T.WebGLRenderer({
    canvas,
    context: gl,
    antialias: true,
    preserveDrawingBuffer: true,
  });
  const stage = new T.Scene(),
    camera = new T.PerspectiveCamera(32, 1, 0.06, 70),
    art = workshop(stage, site);
  const uniforms = {
    bg: { value: rgb(site.colors[0]) },
    warm: { value: rgb(site.colors[2]) },
    cool: { value: rgb(site.colors[3]) },
    location2d: { value: new T.Vector2() },
    ratio: { value: new T.Vector2() },
    clock: { value: 0 },
    path: { value: site.variant * 0.478 + site.group },
    mist: { value: site.group === 8 || site.group === 13 ? 1 : 0 },
    setId: { value: [0, 1, 2, 3, 2, 1, 3, 4, 4, 0, 2, 3, 4, 4, 1, 3, 2, 0, 2, 1][site.group] },
  };
  const sky = new T.Mesh(
    new T.PlaneGeometry(2, 2),
    new T.ShaderMaterial({
      uniforms,
      depthWrite: false,
      depthTest: false,
      vertexShader: `varying vec2 u;void main(){u=uv;gl_Position=vec4(position.xy,0.,1.);}`,
      fragmentShader: `varying vec2 u;uniform vec3 bg,warm,cool;uniform vec2 location2d,ratio;uniform float clock,path,mist;uniform int setId;
   float noise2(vec2 p){vec3 q=fract(p.xyx*.1031);q+=dot(q,q.yzx+33.33);return fract((q.x+q.y)*q.z);}
   float field(vec2 a){vec2 p=floor(a),f=fract(a);f=f*f*(3.-2.*f);return mix(mix(noise2(p),noise2(p+vec2(1,0)),f.x),mix(noise2(p+vec2(0,1)),noise2(p+vec2(1,1)),f.x),f.y);}
   void main(){
    vec2 a=(u-location2d)*ratio;
    float r=length(a);
    vec2 l=vec2(cos(path+clock*.14),sin(path+clock*.16));
    float haze=field(a*4.+vec2(path+clock*.048,0.))*.58+field(a*9.+clock*.069)*.28+field(a*19.-clock*.156)*.14;
    float light=exp(-r*r*4.5);
    vec3 color=bg+mix(cool,warm,clamp(.39+dot(a,l),0.,1.))*light*(.13+.53*haze+.37*mist);
    color+=warm*exp(-length(a-l*.29)*8.)*.29;
    float rays=sin(atan(a.x,a.y+.0001)*15.+path+clock*.33);
    color+=cool*.08*light*rays*haze;
    vec2 pos=a*57.+clock*.08;
    float dust=noise2(floor(pos));
    float star=(1.-smoothstep(.0,.113,length(fract(pos)-.5)))*step(.877,dust);
    if(setId==0) color+=star*mix(cool,vec3(1.),dust)*(.41+.29*sin(clock+dust*300.));
    if(setId==1){
      vec2 g=abs(fract(a*14.+.5)-.5);
      float lines=1.-smoothstep(.0,.026,min(g.x,g.y));
      color=bg+cool*light*.21+warm*light*(.07+.13*lines);
    }
    if(setId==2){
      float sweep=exp(-abs(dot(a,vec2(.8,-.6))+.22+.14*l.x)*12.);
      vec2 pool=vec2(a.x,6.*(a.y+.386));
      color=bg+mix(cool,warm,smoothstep(-.41,.41,a.x))*(.22*light+.26*light*sweep+.21*exp(-dot(pool,pool)*6.));
    }
    if(setId==3){
      float hal=length(a)-.36;
      float traces=max(0.,cos(115.*hal));
      color=bg+light*mix(cool,warm,haze)*(.21+.2*haze)+warm*light*(.24*exp(-22.*abs(hal))+.042*traces);
    }
    if(setId==4){
      float depth=clamp(1.-u.y,0.,1.);
      float banks=field(vec2(a.x*2.+clock*.06,a.y*14.))*.4+field(vec2(a.x*4.,a.y*29.))*.32;
      color+=mix(cool,warm,haze)*(.24*depth+.3*banks)*(.18+.82*mist);
    }
    color+=(noise2(gl_FragCoord.xy)-.5)*.023;
    gl_FragColor=vec4(color,1.);
   }`,
    }),
  );
  sky.frustumCulled = false;
  sky.renderOrder = -10;
  stage.add(sky);
  build[site.group](art);
  art.bake(art.root);
  let w = -1,
    h = -1;
  return {
    kind: "webgl",
    draw(f) {
      const { width, height } = f;
      if (width <= 0 || height <= 0) return;
      const aspect = width / height,
        small = aspect < 1.05;
      if (width !== w || height !== h) {
        w = width;
        h = height;
        renderer.setSize(w, h, false);
        const x = small ? 0.5 : 0.665,
          y = small ? 0.35 : 0.5;
        camera.setViewOffset(w, h, (0.5 - x) * w, (0.5 - y) * h, w, h);
        uniforms.location2d.value.set(x, 1 - y);
        uniforms.ratio.value.set(Math.max(1, aspect), Math.max(1, 1 / aspect));
      }
      const { azimuth: a, elevation: b, distance: d, roll } = cameraPose(site, f);
      const r = ((small ? 7.01 : 6.85) * (1 + (d - 1) * 0.89)) / Math.min(1, aspect);
      uniforms.clock.value = f.p + (f.quiet ? 0 : f.t * 0.39);
      const factor =
        site.group === 1 || site.group === 8 || site.group === 13
          ? 0.24
          : site.group === 17 || site.group === 10
            ? 0.61
            : 1;
      camera.position.set(
        r * sin(a * factor) * cos(b * factor),
        r * sin(b * factor),
        r * cos(a * factor) * cos(b * factor),
      );
      camera.lookAt(0, 0, 0);
      camera.rotateZ(roll * 0.76);
      art.render(f);
      renderer.render(stage, camera);
    },
    dispose() {
      art.dispose();
      renderer.dispose();
    },
  };
}
