import { screen, sky, mountain, stone, composite } from "./land";
import { decode, gates, pose, type Frame } from "./motion";
export const grades = [
  ["183260", "ffab64", "3f3144"],
  ["080e20", "849ddd", "1c304d"],
  ["3998c0", "ffe9b3", "2b5958"],
  ["2c142a", "ff713f", "612435"],
  ["041c27", "00dca8", "134446"],
  ["7d416d", "ffc7b3", "543146"],
  ["403561", "e990e1", "232348"],
  ["b6c3ce", "faf6ec", "364451"],
  ["18232c", "d6ae73", "182b2d"],
  ["142536", "ee715b", "264056"],
];
const tint = grades.map((row) =>
  row.map((str) => str.match(/../g)!.map((h) => parseInt(h, 16) / 255)),
);
function program(g: WebGL2RenderingContext, v: string, f: string) {
  const p = g.createProgram()!;
  for (const [kind, code] of [
    [g.VERTEX_SHADER, v],
    [g.FRAGMENT_SHADER, f],
  ] as const) {
    const s = g.createShader(kind)!;
    g.shaderSource(s, code);
    g.compileShader(s);
    if (!g.getShaderParameter(s, g.COMPILE_STATUS))
      throw Error(g.getShaderInfoLog(s) ?? "Shader error");
    g.attachShader(p, s);
    g.deleteShader(s);
  }
  g.linkProgram(p);
  if (!g.getProgramParameter(p, g.LINK_STATUS)) throw Error(g.getProgramInfoLog(p) ?? "Link error");
  const uniforms: Record<string, WebGLUniformLocation | null> = {};
  for (let i = 0; i < g.getProgramParameter(p, g.ACTIVE_UNIFORMS); i++) {
    const name = g.getActiveUniform(p, i)!.name;
    uniforms[name] = g.getUniformLocation(p, name);
  }
  return { p, u: uniforms };
}
export function renderer(canvas: HTMLCanvasElement) {
  const g = canvas.getContext("webgl2", {
    alpha: false,
    antialias: false,
    preserveDrawingBuffer: true,
  });
  if (!g) return engraving(canvas);
  const air = program(g, screen, sky),
    land = program(g, mountain, stone),
    mix = program(g, screen, composite);
  const vao = g.createVertexArray(),
    grid = g.createBuffer(),
    elem = g.createBuffer();
  const nx = 320,
    ny = 168;
  const coords = new Float32Array((nx + 1) * (ny + 1) * 2),
    indices = new Uint16Array(nx * ny * 6);
  let k = 0;
  for (let j = 0; j <= ny; j++)
    for (let i = 0; i <= nx; i++) {
      const n = j * (nx + 1) + i;
      coords[n * 2] = i / nx;
      coords[n * 2 + 1] = j / ny;
      if (i < nx && j < ny) {
        const b = n + nx + 1;
        indices.set([n, n + 1, b, n + 1, b + 1, b], k);
        k += 6;
      }
    }
  g.bindVertexArray(vao);
  g.bindBuffer(g.ARRAY_BUFFER, grid);
  g.bufferData(g.ARRAY_BUFFER, coords, g.STATIC_DRAW);
  g.vertexAttribPointer(0, 2, g.FLOAT, false, 0, 0);
  g.enableVertexAttribArray(0);
  g.bindBuffer(g.ELEMENT_ARRAY_BUFFER, elem);
  g.bufferData(g.ELEMENT_ARRAY_BUFFER, indices, g.STATIC_DRAW);
  g.bindVertexArray(null);
  const buffers = [0, 1].map(() => ({
    texture: g.createTexture(),
    target: g.createFramebuffer(),
    water: [0, 0, 0, 0],
    last: "",
  }));
  const depth = g.createRenderbuffer();
  let w = 0,
    h = 0;
  function prepare(gl: WebGL2RenderingContext) {
    w = canvas.width;
    h = canvas.height;
    gl.viewport(0, 0, w, h);
    gl.bindRenderbuffer(gl.RENDERBUFFER, depth);
    gl.renderbufferStorage(gl.RENDERBUFFER, gl.DEPTH_COMPONENT16, w, h);
    for (const b of buffers) {
      b.last = "";
      gl.bindTexture(gl.TEXTURE_2D, b.texture);
      gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, w, h, 0, gl.RGBA, gl.UNSIGNED_BYTE, null);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
      gl.bindFramebuffer(gl.FRAMEBUFFER, b.target);
      gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, b.texture, 0);
      gl.framebufferRenderbuffer(gl.FRAMEBUFFER, gl.DEPTH_ATTACHMENT, gl.RENDERBUFFER, depth);
      if (gl.checkFramebufferStatus(gl.FRAMEBUFFER) !== gl.FRAMEBUFFER_COMPLETE)
        throw Error("Incomplete landscape target");
    }
  }
  function world(gl: WebGL2RenderingContext, frame: Frame, index: number) {
    const b = buffers[index];
    const key = [frame.id, frame.grade, frame.seed, frame.phase].join("/");
    if (b.last === key) return;
    const a = decode(frame.id),
      { t, eye, cloud, lamp } = pose(a, frame.phase);
    b.water = [a[5], t, 0.5 + lamp[0] / Math.max(1.22, w / h) - eye[3] * 0.1, 0];
    b.last = key;
    const palette = tint[frame.grade];
    gl.bindFramebuffer(gl.FRAMEBUFFER, b.target);
    gl.clear(gl.DEPTH_BUFFER_BIT);
    for (const { p, u } of [air, land]) {
      gl.useProgram(p);
      gl.uniform4f(u.eye, eye[0], eye[1], eye[2], eye[3]);
      gl.uniform1f(u.aspect, w / h);
      gl.uniform1f(u.t, t);
      gl.uniform1f(u.seed, frame.seed + 0.5);
      gl.uniform3fv(u.zenith, palette[0]);
      gl.uniform3fv(u.glow, palette[1]);
      gl.uniform2fv(u.lamp, lamp);
      if (p === air.p) {
        gl.uniform2fv(u.cloud, cloud);
        gl.drawArrays(gl.TRIANGLES, 0, 3);
      } else {
        gl.uniform1f(u.focal, eye[4]);
        gl.uniform1i(u.terrain, a[0]);
        gl.uniform1i(u.force, a[2]);
        gl.uniform3fv(u.rock, palette[2]);
        gl.enable(gl.DEPTH_TEST);
        gl.bindVertexArray(vao);
        gl.drawElements(gl.TRIANGLES, indices.length, gl.UNSIGNED_SHORT, 0);
        gl.bindVertexArray(null);
        gl.disable(gl.DEPTH_TEST);
      }
    }
  }
  return {
    mode: "WebGL 2",
    render(a: Frame, b?: Frame, cut = 0, progress = 0) {
      if (g.isContextLost()) return;
      if (w !== canvas.width || h !== canvas.height) prepare(g);
      world(g, a, 0);
      if (b && progress > 0) world(g, b, 1);
      g.bindFramebuffer(g.FRAMEBUFFER, null);
      g.useProgram(mix.p);
      const u = mix.u;
      for (let i = 0; i < 2; i++) {
        g.activeTexture(g.TEXTURE0 + i);
        g.bindTexture(g.TEXTURE_2D, buffers[i].texture);
      }
      g.uniform1i(u.front, 0);
      g.uniform1i(u.nextFrame, 1);
      g.uniform4fv(u.leftWater, buffers[0].water);
      g.uniform4fv(u.rightWater, buffers[1].water);
      g.uniform1f(u.progress, b ? progress : 0);
      g.uniform1f(u.aspect, w / h);
      g.uniform3iv(u.cut, decode(cut, gates));
      g.drawArrays(g.TRIANGLES, 0, 3);
    },
    destroy() {
      for (const { p } of [air, land, mix]) g.deleteProgram(p);
      for (const b of buffers) {
        g.deleteTexture(b.texture);
        g.deleteFramebuffer(b.target);
      }
      g.deleteBuffer(grid);
      g.deleteBuffer(elem);
      g.deleteVertexArray(vao);
      g.deleteRenderbuffer(depth);
      g.getExtension("WEBGL_lose_context")?.loseContext();
    },
  };
}
// CPU fallback with layered ridgelines and a sun moving on the same track.
function engraving(canvas: HTMLCanvasElement) {
  const c = canvas.getContext("2d")!;
  function paint(f: Frame, alpha: number) {
    const a = decode(f.id),
      { eye, lamp, cloud, t } = pose(a, f.phase);
    const [top, sun, base] = grades[f.grade].map((v) => "#" + v);
    const { width: w, height: h } = canvas;
    const g = c.createLinearGradient(0, 0, 0, h);
    g.addColorStop(0, top);
    g.addColorStop(0.55, sun);
    g.addColorStop(1, base);
    c.fillStyle = g;
    c.fillRect(0, 0, w, h);
    c.fillStyle = "#fff3d8";
    c.beginPath();
    c.arc(w * (0.5 + lamp[0] * 0.52), h * (0.56 - 0.66 * lamp[1]), h * 0.085, 0, Math.PI * 2);
    c.fill();
    for (let i = 0; i < 8; i++) {
      c.beginPath();
      c.moveTo(0, h);
      for (let x = 0; x <= w + 4; x += 4) {
        const q = (x / w) * 6 + f.seed + eye[0] * 0.19 * (i + 1) + cloud[0] * 0.2;
        const y =
          0.43 +
          i * 0.068 +
          0.09 * Math.sin(q * 2 + i) +
          0.054 * Math.cos(q * (a[0] + 4) * 0.36 + t) +
          0.013 * Math.sin(67 * q);
        c.lineTo(x, y * h);
      }
      c.lineTo(w, h);
      c.fillStyle = base;
      c.globalAlpha = alpha * (0.26 + 0.092 * i);
      c.fill();
    }
    c.globalAlpha = 1;
  }
  return {
    mode: "Engraving",
    render(a: Frame, b?: Frame, _cut = 0, p = 0) {
      paint(a, 1);
      if (b && p) {
        c.save();
        c.beginPath();
        c.rect(0, 0, canvas.width * p, canvas.height);
        c.clip();
        paint(b, 1);
        c.restore();
      }
    },
    destroy() {},
  };
}
