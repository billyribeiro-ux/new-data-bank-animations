import { form, patch, lens, rhythm, light, decode, cutAxes, ease } from "./motion";
import { quad, vertex, metal, sky, blend } from "./shaders";
export const colors = [
  "ff5824",
  "8ae2fa",
  "99f98d",
  "edabe0",
  "f1bd61",
  "a49aff",
  "2c8bef",
  "ff385d",
  "e4dac0",
  "20dcc5",
];
export type Frame = { id: number; color: number; time: number; world?: number; center?: number };
function shape(a: number[], t: number, cols: number, rows: number, points: Float32Array) {
  let j = 0;
  for (let y = 0; y <= rows; y++) {
    const v = y / rows;
    for (let x = 0; x <= cols; x++) {
      const u = x / cols;
      form(a[0], a[1], u, v, t, points, j);
      const shift = patch(a[3], u, v, t);
      points[j++] += shift[0];
      points[j++] += shift[1];
      points[j++] += shift[2];
    }
  }
}
export function projector(canvas: HTMLCanvasElement) {
  const gl = canvas.getContext("webgl2", {
    antialias: false,
    alpha: false,
    preserveDrawingBuffer: true,
  });
  if (!gl) return fallback(canvas);
  const g = gl;
  function program(v: string, f: string) {
    const p = g.createProgram()!;
    for (const [kind, src] of [
      [g.VERTEX_SHADER, v],
      [g.FRAGMENT_SHADER, f],
    ] as const) {
      const shader = g.createShader(kind)!;
      g.shaderSource(shader, src);
      g.compileShader(shader);
      if (!g.getShaderParameter(shader, g.COMPILE_STATUS))
        throw Error(g.getShaderInfoLog(shader) ?? "Shader failed");
      g.attachShader(p, shader);
      g.deleteShader(shader);
    }
    g.linkProgram(p);
    if (!g.getProgramParameter(p, g.LINK_STATUS))
      throw Error(g.getProgramInfoLog(p) ?? "Program failed");
    return p;
  }
  const bg = program(quad, sky),
    object = program(vertex, metal),
    cut = program(quad, blend);
  const cols = 144,
    rows = 72,
    n = (cols + 1) * (rows + 1),
    points = new Float32Array(n * 3),
    params = new Float32Array(n * 2),
    indices = new Uint16Array(cols * rows * 6);
  let k = 0;
  for (let j = 0; j < n; j++) {
    const x = j % (cols + 1),
      y = Math.floor(j / (cols + 1));
    params[2 * j] = x / cols;
    params[2 * j + 1] = y / rows;
    if (x === cols || y === rows) continue;
    const b = j + cols + 1;
    indices.set([j, j + 1, b, b, b + 1, j + 1], k);
    k += 6;
  }
  const vao = g.createVertexArray();
  g.bindVertexArray(vao);
  const pos = g.createBuffer(),
    uv = g.createBuffer(),
    idx = g.createBuffer();
  g.bindBuffer(g.ARRAY_BUFFER, pos);
  g.bufferData(g.ARRAY_BUFFER, points.byteLength, g.DYNAMIC_DRAW);
  g.vertexAttribPointer(0, 3, g.FLOAT, false, 0, 0);
  g.enableVertexAttribArray(0);
  g.bindBuffer(g.ARRAY_BUFFER, uv);
  g.bufferData(g.ARRAY_BUFFER, params, g.STATIC_DRAW);
  g.vertexAttribPointer(1, 2, g.FLOAT, false, 0, 0);
  g.enableVertexAttribArray(1);
  g.bindBuffer(g.ELEMENT_ARRAY_BUFFER, idx);
  g.bufferData(g.ELEMENT_ARRAY_BUFFER, indices, g.STATIC_DRAW);
  g.bindVertexArray(null);
  const targets = [0, 1].map(() => ({ tex: g.createTexture(), fb: g.createFramebuffer() }));
  const depth = g.createRenderbuffer();
  let w = 0,
    h = 0;
  function resize() {
    w = canvas.width;
    h = canvas.height;
    g.viewport(0, 0, w, h);
    g.bindRenderbuffer(g.RENDERBUFFER, depth);
    g.renderbufferStorage(g.RENDERBUFFER, g.DEPTH_COMPONENT16, w, h);
    for (const { tex, fb } of targets) {
      g.bindTexture(g.TEXTURE_2D, tex);
      g.texParameteri(g.TEXTURE_2D, g.TEXTURE_MIN_FILTER, g.LINEAR);
      g.texParameteri(g.TEXTURE_2D, g.TEXTURE_MAG_FILTER, g.LINEAR);
      g.texParameteri(g.TEXTURE_2D, g.TEXTURE_WRAP_S, g.CLAMP_TO_EDGE);
      g.texParameteri(g.TEXTURE_2D, g.TEXTURE_WRAP_T, g.CLAMP_TO_EDGE);
      g.texImage2D(g.TEXTURE_2D, 0, g.RGBA, w, h, 0, g.RGBA, g.UNSIGNED_BYTE, null);
      g.bindFramebuffer(g.FRAMEBUFFER, fb);
      g.framebufferTexture2D(g.FRAMEBUFFER, g.COLOR_ATTACHMENT0, g.TEXTURE_2D, tex, 0);
      g.framebufferRenderbuffer(g.FRAMEBUFFER, g.DEPTH_ATTACHMENT, g.RENDERBUFFER, depth);
      if (g.checkFramebufferStatus(g.FRAMEBUFFER) !== g.FRAMEBUFFER_COMPLETE)
        throw Error("Framebuffer allocation failed");
    }
  }
  const locate = (p: WebGLProgram, name: string) => g.getUniformLocation(p, name);
  function draw(frame: Frame, fb: WebGLFramebuffer | null) {
    const { id, color, time, center = 0.5 } = frame;
    const a = decode(id),
      t = rhythm(a[4], time);
    const tint = colors[color].match(/../g)!.map((x) => Math.pow(parseInt(x, 16) / 255, 2));
    shape(a, t, cols, rows, points);
    g.bindFramebuffer(g.FRAMEBUFFER, fb);
    g.clear(g.DEPTH_BUFFER_BIT);
    for (const p of [bg, object]) {
      g.useProgram(p);
      g.uniform1f(locate(p, "t"), t);
      g.uniform1f(locate(p, "aspect"), w / h);
      g.uniform1f(locate(p, "center"), center);
      g.uniform3fv(locate(p, "tint"), tint);
      if (p === bg) {
        g.uniform1i(locate(p, "world"), frame.world ?? 0);
        g.drawArrays(g.TRIANGLES, 0, 3);
        continue;
      }
      g.uniform3fv(locate(p, "key"), light(a[5], t));
      g.uniform4fv(locate(p, "lens"), lens(a[2], t));
      g.uniform1i(locate(p, "structure"), a[3]);
      g.uniform1i(locate(p, "finish"), color % 5);
      g.bindVertexArray(vao);
      g.bindBuffer(g.ARRAY_BUFFER, pos);
      g.bufferSubData(g.ARRAY_BUFFER, 0, points);
      g.enable(g.DEPTH_TEST);
      g.drawElements(g.TRIANGLES, indices.length, g.UNSIGNED_SHORT, 0);
      g.disable(g.DEPTH_TEST);
      g.bindVertexArray(null);
    }
  }
  function render(first: Frame, other?: Frame, transition = 0, progress = 0) {
    if (g.isContextLost()) return;
    if (w !== canvas.width || h !== canvas.height) resize();
    if (!other || progress <= 0 || progress >= 1) {
      draw(other && progress >= 1 ? other : first, null);
      return;
    }
    draw(first, targets[0].fb);
    draw(other, targets[1].fb);
    g.bindFramebuffer(g.FRAMEBUFFER, null);
    g.useProgram(cut);
    targets.forEach(({ tex }, i) => {
      g.activeTexture(g.TEXTURE0 + i);
      g.bindTexture(g.TEXTURE_2D, tex);
      g.uniform1i(locate(cut, i ? "back" : "front"), i);
    });
    g.uniform3iv(locate(cut, "cut"), decode(transition, cutAxes));
    g.uniform1f(locate(cut, "progress"), ease(progress));
    g.drawArrays(g.TRIANGLES, 0, 3);
  }
  function destroy() {
    for (const p of [bg, object, cut]) g.deleteProgram(p);
    for (const b of [pos, uv, idx]) g.deleteBuffer(b);
    g.deleteVertexArray(vao);
    g.deleteRenderbuffer(depth);
    for (const { tex, fb } of targets) {
      g.deleteTexture(tex);
      g.deleteFramebuffer(fb);
    }
    g.getExtension("WEBGL_lose_context")?.loseContext();
  }
  return { render, destroy, mode: "WebGL 2" };
}
// A projected wire study for clients that decline a graphics context.
function fallback(canvas: HTMLCanvasElement) {
  const c = canvas.getContext("2d")!;
  const cols = 88,
    rows = 40,
    data = new Float32Array((cols + 1) * (rows + 1) * 3);
  function layer({ id, color, time, center = 0.5 }: Frame, alpha: number) {
    const a = decode(id),
      t = rhythm(a[4], time),
      cam = lens(a[2], t),
      L = light(a[5], t);
    const { cos, sin } = Math;
    const { width: w, height: h } = canvas,
      size = Math.min(w, h) * 0.42 * cam[3];
    shape(a, t, cols, rows, data);
    c.globalAlpha = alpha;
    c.fillStyle = "#0b0b10";
    c.fillRect(0, 0, w, h);
    c.lineWidth = Math.max(1, size / 320);
    for (let j = 0; j <= rows; j++) {
      c.beginPath();
      for (let i = 0; i <= cols; i++) {
        const k = (j * (cols + 1) + i) * 3,
          X = data[k],
          Y = data[k + 1],
          Z = data[k + 2];
        const y = Y * cos(cam[0]) - Z * sin(cam[0]),
          z = Y * sin(cam[0]) + Z * cos(cam[0]);
        const x = X * cos(cam[1]) - z * sin(cam[1]),
          f = (size * 4.6) / (4.6 - X * sin(cam[1]) - z * cos(cam[1]));
        c.lineTo(
          center * w + f * (x * cos(cam[2]) - y * sin(cam[2])),
          h / 2 - f * (x * sin(cam[2]) + y * cos(cam[2])),
        );
      }
      c.strokeStyle = j % 6 ? "#" + colors[color] : "#fff";
      c.globalAlpha = alpha * (0.55 + 0.4 * sin(j * 0.13 + L[0] + 2 * L[1] + 3 * L[2]));
      c.stroke();
    }
    c.globalAlpha = 1;
  }
  return {
    mode: "Wireframe",
    render(a: Frame, b?: Frame, _cut = 0, p = 0) {
      layer(a, 1);
      if (b) layer(b, ease(p));
    },
    destroy() {},
  };
}
