import { decode } from "./motion";
import { inks } from "./collection";
import { vertex, fragment } from "./silk";
export type Frame = {
  id: number;
  ink: number;
  variant: number;
  time: number;
  scale: number;
  zoom: number;
  pitch: number;
};
const rgb = (s: string) => [1, 3, 5].map((i) => Number.parseInt(s.slice(i, i + 2), 16) / 255);
export function pose({ id, time }: Frame) {
  const [form, pattern, force, view, light, rib, pace] = decode(id);
  const t = time + (0.68 * Math.sin(time * (pace + 1) + 0.4 * pace)) / (pace + 1);
  const a = light * 0.62831853 + 0.48 * Math.sin(t);
  return {
    form,
    pattern,
    force,
    view,
    rib,
    t,
    lamp: [Math.cos(a), Math.sin(a), 0.28 + 0.36 * Math.cos(t + 0.73 * light)],
  };
}
export function renderer(canvas: HTMLCanvasElement) {
  const gl = canvas.getContext("webgl2", {
    alpha: true,
    antialias: true,
    preserveDrawingBuffer: true,
  });
  if (!gl) {
    const ctx = canvas.getContext("2d")!;
    return {
      draw(f: Frame) {
        const { form, pattern, t, view, force } = pose(f),
          [base, pale, dark] = inks[f.ink].colors;
        const w = canvas.width,
          h = canvas.height,
          r = Math.min(w, h) * 0.29 * f.zoom;
        ctx.clearRect(0, 0, w, h);
        ctx.save();
        ctx.translate(w / 2, h / 2);
        ctx.rotate(0.29 * Math.sin(t + view) + f.pitch);
        for (let i = 0; i < 130; i++) {
          const u = i / 130,
            a = u * Math.PI * (1 + (form % 6)) + t;
          const g = ctx.createLinearGradient(-r, 0, r, 0);
          g.addColorStop(0, dark);
          g.addColorStop(0.43 + 0.4 * Math.cos(a), i % (pattern + 3) === 0 ? pale : base);
          g.addColorStop(1, dark);
          ctx.fillStyle = g;
          ctx.beginPath();
          ctx.ellipse(
            0.29 * r * Math.sin(a + force),
            r * (u * 2 - 1),
            r * (0.66 + 0.32 * Math.sin(a)),
            0.24 * r,
            a * 0.32,
            0,
            Math.PI * 2,
          );
          ctx.fill();
        }
        ctx.restore();
      },
      destroy() {},
    };
  }
  const program = gl.createProgram()!;
  for (const [type, code] of [
    [gl.VERTEX_SHADER, vertex],
    [gl.FRAGMENT_SHADER, fragment],
  ] as const) {
    const sh = gl.createShader(type)!;
    gl.shaderSource(sh, code);
    gl.compileShader(sh);
    if (!gl.getShaderParameter(sh, gl.COMPILE_STATUS))
      throw Error(gl.getShaderInfoLog(sh) ?? "Shader");
    gl.attachShader(program, sh);
    gl.deleteShader(sh);
  }
  gl.linkProgram(program);
  if (!gl.getProgramParameter(program, gl.LINK_STATUS))
    throw Error(gl.getProgramInfoLog(program) ?? "Link");
  gl.useProgram(program);
  const w = 192,
    h = 88,
    uv = [],
    tri = [];
  for (let i = 0; i <= w; i++)
    for (let j = 0; j <= h; j++) {
      uv.push(i / w, j / h);
      const k = i * (h + 1) + j,
        b = k + h + 1;
      if (i < w && j < h) tri.push(k, b, k + 1, k + 1, b, b + 1);
    }
  const pos = gl.getAttribLocation(program, "uv");
  const v = gl.createBuffer(),
    e = gl.createBuffer();
  gl.bindBuffer(gl.ARRAY_BUFFER, v);
  gl.bufferData(gl.ARRAY_BUFFER, new Float32Array(uv), gl.STATIC_DRAW);
  gl.enableVertexAttribArray(pos);
  gl.vertexAttribPointer(pos, 2, gl.FLOAT, false, 0, 0);
  gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, e);
  gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, new Uint16Array(tri), gl.STATIC_DRAW);
  gl.enable(gl.DEPTH_TEST);
  const lookup = new Map<string, WebGLUniformLocation>();
  function u(n: string) {
    if (!lookup.has(n)) lookup.set(n, gl!.getUniformLocation(program, n)!);
    return lookup.get(n)!;
  }
  return {
    draw(f: Frame) {
      const p = pose(f);
      gl.viewport(0, 0, canvas.width, canvas.height);
      gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT);
      for (const [key, value] of Object.entries({
        time: p.t,
        aspect: canvas.width / canvas.height,
        zoom: f.zoom,
        pitch: f.pitch,
        variant: f.variant,
        repeatSize: 20 / f.scale,
      }))
        gl.uniform1f(u(key), value);
      for (const [key, value] of Object.entries({
        form: p.form,
        printMode: p.pattern,
        force: p.force,
        view: p.view,
        rib: p.rib,
      }))
        gl.uniform1i(u(key), value);
      gl.uniform3fv(u("lamp"), p.lamp);
      inks[f.ink].colors.forEach((s, i) =>
        gl.uniform3fv(u(["base", "highlight", "dark"][i]), rgb(s)),
      );
      gl.drawElements(gl.TRIANGLES, tri.length, gl.UNSIGNED_SHORT, 0);
    },
    destroy() {
      gl.deleteBuffer(v);
      gl.deleteBuffer(e);
      gl.deleteProgram(program);
      gl.getExtension("WEBGL_lose_context")?.loseContext();
    },
  };
}
