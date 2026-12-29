import { type Form, palettes } from "./catalog";
import { grid, sculpt, type Mesh } from "./geometry";
const { sin, cos, PI } = Math;
export const defaultSettings = (s: Form) => ({
  palette: s.palette,
  lens: s.lens,
  finish: s.finish,
  bend: 1,
  rate: 1,
  phase: 0.13,
  zoom: 1,
  note: "",
});
export type Settings = ReturnType<typeof defaultSettings>;
export function restore(s: Form, value: string | null) {
  const a = defaultSettings(s);
  try {
    const p = JSON.parse(value ?? "null");
    if (!p) return a;
    for (const k of ["palette", "lens", "finish"] as const)
      if (Number.isInteger(p[k]) && p[k] >= 0 && p[k] < (k === "finish" ? 5 : 10)) a[k] = p[k];
    for (const [k, lo, hi] of [
      ["bend", 0.55, 1.35],
      ["rate", 0.15, 2.5],
      ["phase", 0, 1],
      ["zoom", 0.6, 1.6],
    ] as const)
      if (Number.isFinite(p[k]) && p[k] >= lo && p[k] <= hi) a[k] = p[k];
    if (typeof p.note === "string") a.note = p.note.slice(0, 800);
  } catch {
    /* default settings */
  }
  return a;
}
const vertex = `#version 300 es
in vec3 position;
in vec3 normal;
in vec2 tex;
uniform mat3 rotation;
uniform float zoom;
uniform float mode;
out vec3 N;
out vec3 P;
out vec2 uv;
void main(){
 P=rotation*position; N=rotation*normal;uv=tex;
 float w=1.0-P.z*.19;
 gl_Position=vec4(P.xy*zoom,-P.z*.43,w);
 gl_PointSize=mode==2.0?max(1.65,3.15+2.4*P.z):1.;
}`;
const fragment = `#version 300 es
precision highp float;
in vec3 N;
in vec3 P;
in vec2 uv;
out vec4 rgba;
uniform vec3 A;
uniform vec3 B;
uniform vec3 C;
uniform float mode;
uniform float clock;
float strip(float p,float w){return 1.-smoothstep(w,w+.018,abs(p));}
void main(){
 vec3 n=normalize(N+vec3(.00001));
 vec3 eye=normalize(vec3(0.,0.,5.2)-P);
 if(dot(n,eye)<0.)n=-n;
 vec3 r=reflect(-eye,n);
 float rim=pow(1.-max(0.,dot(eye,n)),2.);
 float key=max(0.,dot(n,normalize(vec3(-.5,.8,.35))));
 float shine=.78*strip(r.y+.29*r.x-.41,.055)+.3*strip(r.x-.71,.04);
 float fall=pow(max(0.,dot(r,normalize(vec3(-.5,.4,.7)))),12.);
 float sweep=.5+.5*sin(8.*r.y-3.*r.x+clock);
 vec3 color=mix(B,A,clamp(.65*key+.17*sweep+.25*uv.y,0.,1.));
 color*=.30+.45*key+.23*sweep+.14*P.z;
 color+=C*(shine*.62+fall*.8+.5*rim);
 if(mode==1.){
 vec2 cell=uv*vec2(54.,22.);
 vec2 g=abs(fract(cell-.5)-.5)/max(fwidth(cell),vec2(.0001));
 float line=1.-smoothstep(.4,1.3,min(g.x,g.y));
 color=mix(color*.48,mix(A,C,.15+key*.8),line);
 }
 if(mode==2.){
 if(length(gl_PointCoord-.5)>.47)discard;
 color=mix(A,B,.45-.4*P.y)+C*rim*.8;
 }
 if(mode==3.){
 float phase=uv.x*24.+1.6*sin(6.28*uv.y+clock)+2.*uv.y;
 color*=.55+.45*smoothstep(.19,.25,fract(phase));
 color+=C*strip(fract(phase)-.25,.026)*.55;
 }
 if(mode==4.){
 color=mix(color,B,.22)+C*(rim*.58+strip(r.y+.36,.035)*.7);
 }
 rgba=vec4(color,mode==4.?.33+.38*rim:1.);
}`;
function rgb(hex: string) {
  return [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16) / 255);
}
function init() {
  const canvas = document.createElement("canvas");
  const gl = canvas.getContext("webgl2", {
    alpha: true,
    antialias: true,
    premultipliedAlpha: true,
  });
  if (!gl) return null;
  const program = gl.createProgram()!;
  for (const [type, src] of [
    [gl.VERTEX_SHADER, vertex],
    [gl.FRAGMENT_SHADER, fragment],
  ] as const) {
    const shader = gl.createShader(type)!;
    gl.shaderSource(shader, src);
    gl.compileShader(shader);
    if (!gl.getShaderParameter(shader, gl.COMPILE_STATUS))
      throw Error(gl.getShaderInfoLog(shader) ?? "Shader");
    gl.attachShader(program, shader);
    gl.deleteShader(shader);
  }
  gl.linkProgram(program);
  if (!gl.getProgramParameter(program, gl.LINK_STATUS))
    throw Error(gl.getProgramInfoLog(program) ?? "Program");
  gl.useProgram(program);
  const attributes = ["position", "normal", "tex"].map((name) => ({
    at: gl.getAttribLocation(program, name),
    buffer: gl.createBuffer(),
  }));
  const faces = gl.createBuffer();
  const uniform = (name: string) => gl.getUniformLocation(program, name);
  const rotation = uniform("rotation"),
    zoom = uniform("zoom"),
    mode = uniform("mode"),
    A = uniform("A"),
    B = uniform("B"),
    C = uniform("C"),
    clock = uniform("clock");
  gl.enable(gl.DEPTH_TEST);
  gl.enable(gl.BLEND);
  gl.blendFuncSeparate(gl.SRC_ALPHA, gl.ONE_MINUS_SRC_ALPHA, gl.ONE, gl.ONE_MINUS_SRC_ALPHA);
  return {
    canvas,
    gl,
    draw(mesh: Mesh, angle: number[], opts: Settings, time: number, dim: number) {
      if (canvas.width !== dim || canvas.height !== dim) {
        canvas.width = dim;
        canvas.height = dim;
      }
      gl.viewport(0, 0, dim, dim);
      gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT);
      const pal = palettes[opts.palette];
      gl.uniformMatrix3fv(rotation, false, angle);
      gl.uniform1f(zoom, 0.85 * opts.zoom);
      gl.uniform1f(mode, opts.finish);
      gl.uniform1f(clock, time * 2 * PI);
      gl.uniform3fv(A, rgb(pal.a));
      gl.uniform3fv(B, rgb(pal.b));
      gl.uniform3fv(C, rgb(pal.light));
      for (const [j, data] of [mesh.xyz, mesh.normal, mesh.uv].entries()) {
        const { at, buffer } = attributes[j];
        gl.bindBuffer(gl.ARRAY_BUFFER, buffer);
        gl.bufferData(gl.ARRAY_BUFFER, data, gl.DYNAMIC_DRAW);
        gl.enableVertexAttribArray(at);
        gl.vertexAttribPointer(at, j === 2 ? 2 : 3, gl.FLOAT, false, 0, 0);
      }
      if (opts.finish === 2) {
        gl.drawArrays(gl.POINTS, 0, mesh.xyz.length / 3);
        return;
      }
      gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, faces);
      gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, mesh.faces, gl.DYNAMIC_DRAW);
      if (opts.finish === 4) {
        gl.enable(gl.CULL_FACE);
        gl.cullFace(gl.FRONT);
        gl.drawElements(gl.TRIANGLES, mesh.faces.length, gl.UNSIGNED_SHORT, 0);
        gl.cullFace(gl.BACK);
      }
      gl.drawElements(gl.TRIANGLES, mesh.faces.length, gl.UNSIGNED_SHORT, 0);
      gl.disable(gl.CULL_FACE);
    },
  };
}
function camera(k: number, t: number, lens: number, x: number, y: number) {
  const tilt = k < 5 || (k >= 10 && k <= 19) || (k >= 22 && k <= 29) || k >= 35 ? 0.81 : 0.23;
  const z = t * 2 * PI;
  const [yaw, pitch, bank] = [
    [z, 0.21 * sin(z), 0.1],
    [z, z, 0.15],
    [sin(z) * 0.77, 0.43 * cos(z), 0.11 * sin(z)],
    [z * 0.14 + sin(z), 0.64 * sin(z), 0],
    [0.5 * sin(z), 0.12, z],
    [z, 1.12 * cos(z), 0],
    [0.66 * cos(z), -0.3, -0.32 * sin(z)],
    [sin(z) * 1.63, 0.22, 0.53 * cos(z)],
    [z, 0.23 * cos(z * 2), 0.19 * cos(z)],
    [0.35 * cos(z), z, 0.55],
  ][lens];
  const a = cos(yaw + x),
    b = sin(yaw + x),
    c = cos(tilt + pitch + y),
    d = sin(tilt + pitch + y),
    e = cos(bank),
    f = sin(bank);
  return [
    e * a - f * d * b,
    f * a + e * d * b,
    -c * b,
    -f * c,
    e * c,
    d,
    e * b + f * d * a,
    f * b - e * d * a,
    c * a,
  ];
}
function fallback(ctx: CanvasRenderingContext2D, mesh: Mesh, mat: number[], settings: Settings) {
  const { xyz, cols, rows } = mesh,
    pal = palettes[settings.palette];
  const dim = ctx.canvas.width,
    scale = dim * 0.425 * settings.zoom;
  const points = [];
  for (let i = 0; i < xyz.length; i += 3) {
    const coord = (j: number) =>
      mat[j] * xyz[i] + mat[j + 3] * xyz[i + 1] + mat[j + 6] * xyz[i + 2];
    const z = coord(2);
    points.push({
      x: dim / 2 + (scale * coord(0)) / (1 - 0.19 * z),
      y: dim / 2 - (scale * coord(1)) / (1 - 0.19 * z),
      z,
    });
  }
  ctx.lineWidth = Math.max(1, dim / 480);
  for (let i = 0; i <= cols; i++) {
    ctx.beginPath();
    for (let j = 0; j <= rows; j++) {
      const p = points[i * (rows + 1) + j];
      ctx.lineTo(p.x, p.y);
      if (settings.finish === 2) {
        ctx.fillStyle = pal.a;
        ctx.fillRect(p.x, p.y, 2, 2);
      }
    }
    if (settings.finish === 2) continue;
    ctx.strokeStyle = i % 5 ? pal.a : pal.b;
    ctx.globalAlpha = Math.min(0.98, 0.58 + points[i * (rows + 1)].z * 0.33);
    ctx.stroke();
  }
  ctx.globalAlpha = 1;
}
let gpu: ReturnType<typeof init> | undefined;
const large = grid(),
  small = grid(88, 30);
export function draw(
  canvas: HTMLCanvasElement,
  s: Form,
  k: number,
  opts: Settings,
  t: number,
  x: number,
  y: number,
  thumb = false,
) {
  const ctx = canvas.getContext("2d")!;
  const mesh = thumb ? small : large;
  sculpt(mesh, s, k, t, opts.bend);
  const mat = camera(k, t, opts.lens, x, y);
  if (gpu === undefined) gpu = init();
  ctx.clearRect(0, 0, canvas.width, canvas.height);
  if (gpu && !gpu.gl.isContextLost()) {
    gpu.draw(mesh, mat, opts, t, canvas.width);
    ctx.drawImage(gpu.canvas, 0, 0);
    canvas.dataset.renderer = "webgl2";
  } else {
    fallback(ctx, mesh, mat, opts);
    canvas.dataset.renderer = "canvas";
  }
  canvas.dataset.time = String(t);
}
