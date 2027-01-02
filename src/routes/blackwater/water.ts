/// <reference types="@webgpu/types" />
// A damped height field with transported pigment. Each compute step reads
// only the previous surface. The fragment pass refracts the plate by its slope.
const library = `
struct Input { pointer:vec2f, strength:f32, t:f32, crop:vec2f, settle:f32, phase:f32 }
@group(0) @binding(0) var<uniform> u:Input;
@group(0) @binding(1) var<storage,read> field:array<vec4f>;
fn at(i:vec2i)->vec4f{
 let q=clamp(i,vec2i(0),vec2i(255));
 return field[q.y*256+q.x];
}
fn slope(i:vec2i)->vec2f{
 return vec2f(at(i+vec2i(1,0)).x-at(i-vec2i(1,0)).x,at(i+vec2i(0,1)).x-at(i-vec2i(0,1)).x);
}
`;
const compute =
  library +
  `
@group(0) @binding(2) var<storage,read_write> dest:array<vec4f>;
@compute @workgroup_size(8,8)
fn main(@builtin(global_invocation_id) id:vec3u){
 let i=vec2i(id.xy);let s=at(i);
 let avg=(at(i+vec2i(1,0))+at(i-vec2i(1,0))+at(i+vec2i(0,1))+at(i-vec2i(0,1)))*0.25;
 let d=vec2f(i)/256.-u.pointer;
 let force=u.strength*exp(-dot(d,d)*540.);
 let v=(s.y+(avg.x-s.x)*1.33+force*.13)*.965;
 let flow=slope(i);
 let back=vec2i(round(vec2f(i)-clamp(flow*20.,vec2f(-3.),vec2f(3.))));
 let pigment=mix(at(back).z,avg.z,.26)*.975+force*.09;
 dest[id.y*256u+id.x]=vec4f((s.x+v)*.996,v,min(1.,pigment),0.);
}`;
const display =
  library +
  `
@group(0) @binding(2) var plate:texture_2d<f32>;
@group(0) @binding(3) var smp:sampler;
struct Vertex { @builtin(position) pos:vec4f, @location(0) uv:vec2f }
@vertex fn vertex(@builtin(vertex_index) id:u32)->Vertex{
 let uv=vec2f(f32((id<<1u)&2u),f32(id&2u));
 return Vertex(vec4f(uv*vec2f(2.,-2.)+vec2f(-1.,1.),0.,1.),uv);
}
@fragment fn fragment(v:Vertex)->@location(0) vec4f{
 let i=vec2i(v.uv*255.);
 let p=(v.uv-.5)*u.crop+.5;
 let n=slope(i);
 let drift=vec2f(sin(9.*p.y+u.t*.49+cos(8.*p.x)),cos(6.*p.x+u.t*.33+sin(9.*p.y)));
 let w=1.-u.settle;
 let col=textureSample(plate,smp,p+w*(drift*.018+n*.12)).rgb;
 return vec4f(col+vec3f(1.,.53,.23)*w*(at(i).z*.62+abs(n.x+n.y)*.27),1.);
}`;
type Paint = { draw: (u: Float32Array) => void; dispose: () => void };
async function gpu(canvas: HTMLCanvasElement, img: HTMLImageElement): Promise<Paint> {
  const adapter = await navigator.gpu?.requestAdapter();
  if (!adapter) throw Error("WebGPU unavailable");
  const d = await adapter.requestDevice();
  const ctx = canvas.getContext("webgpu")!;
  const format = navigator.gpu.getPreferredCanvasFormat();
  ctx.configure({ device: d, format, alphaMode: "opaque" });
  const texture = d.createTexture({
    size: [img.width, img.height],
    format: "rgba8unorm",
    usage:
      GPUTextureUsage.COPY_DST |
      GPUTextureUsage.RENDER_ATTACHMENT |
      GPUTextureUsage.TEXTURE_BINDING,
  });
  d.queue.copyExternalImageToTexture({ source: img }, { texture }, [img.width, img.height]);
  const settings = d.createBuffer({
    size: 32,
    usage: GPUBufferUsage.UNIFORM | GPUBufferUsage.COPY_DST,
  });
  const buffers = [0, 1].map(() =>
    d.createBuffer({ size: 256 * 256 * 16, usage: GPUBufferUsage.STORAGE }),
  );
  const sim = await d.createComputePipelineAsync({
    layout: "auto",
    compute: { module: d.createShaderModule({ code: compute }), entryPoint: "main" },
  });
  const module = d.createShaderModule({ code: display });
  const render = await d.createRenderPipelineAsync({
    layout: "auto",
    vertex: { module, entryPoint: "vertex" },
    fragment: { module, entryPoint: "fragment", targets: [{ format }] },
  });
  const groups = buffers.map((buffer, i) => {
    const common = [
      { binding: 0, resource: { buffer: settings } },
      { binding: 1, resource: { buffer } },
    ];
    return [
      d.createBindGroup({
        layout: sim.getBindGroupLayout(0),
        entries: [...common, { binding: 2, resource: { buffer: buffers[1 - i] } }],
      }),
      d.createBindGroup({
        layout: render.getBindGroupLayout(0),
        entries: [
          ...common,
          { binding: 2, resource: texture.createView() },
          { binding: 3, resource: d.createSampler({ minFilter: "linear", magFilter: "linear" }) },
        ],
      }),
    ];
  });
  let flip = 0;
  void d.lost.then(() => (canvas.style.opacity = "0"));
  return {
    draw(u) {
      d.queue.writeBuffer(settings, 0, u.buffer as ArrayBuffer);
      const command = d.createCommandEncoder(),
        step = command.beginComputePass();
      step.setPipeline(sim);
      step.setBindGroup(0, groups[flip][0]);
      step.dispatchWorkgroups(32, 32);
      step.end();
      flip = 1 - flip;
      const pass = command.beginRenderPass({
        colorAttachments: [
          {
            view: ctx.getCurrentTexture().createView(),
            loadOp: "clear",
            storeOp: "store",
            clearValue: [0, 0, 0, 1],
          },
        ],
      });
      pass.setPipeline(render);
      pass.setBindGroup(0, groups[flip][1]);
      pass.draw(3);
      pass.end();
      d.queue.submit([command.finish()]);
    },
    dispose() {
      d.destroy();
    },
  };
}
function fallback(canvas: HTMLCanvasElement, img: HTMLImageElement): Paint {
  const gl = canvas.getContext("webgl2")!;
  const p = gl.createProgram()!;
  for (const [type, src] of [
    [
      gl.VERTEX_SHADER,
      `out vec2 uv;void main(){uv=vec2((gl_VertexID<<1)&2,gl_VertexID&2);gl_Position=vec4(uv*vec2(2,-2)+vec2(-1,1),0,1);}`,
    ],
    [
      gl.FRAGMENT_SHADER,
      `in vec2 uv;out vec4 color;uniform sampler2D plate;uniform vec4 a,b;
 void main(){vec2 d=uv-a.xy;float r=length(d);vec2 q=(uv-.5)*b.xy+.5;
 q+=(1.-b.z)*(.014*vec2(sin(uv.y*10.+a.w*.6),cos(uv.x*8.+a.w*.42))+d*cos(r*45.-a.w*4.)*exp(-r*6.)*a.z);
 color=texture(plate,clamp(q,.001,.999));}`,
    ],
  ] as const) {
    const shader = gl.createShader(type)!;
    gl.shaderSource(shader, "#version 300 es\nprecision highp float;\n" + src);
    gl.compileShader(shader);
    gl.attachShader(p, shader);
    gl.deleteShader(shader);
  }
  gl.linkProgram(p);
  if (!gl.getProgramParameter(p, gl.LINK_STATUS)) throw Error("Shader unavailable");
  gl.useProgram(p);
  const tex = gl.createTexture();
  gl.bindTexture(gl.TEXTURE_2D, tex);
  gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, img);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
  const a = gl.getUniformLocation(p, "a"),
    b = gl.getUniformLocation(p, "b");
  return {
    draw(u) {
      gl.viewport(0, 0, canvas.width, canvas.height);
      gl.uniform4fv(a, u, 0, 4);
      gl.uniform4fv(b, u, 4, 4);
      gl.drawArrays(gl.TRIANGLES, 0, 3);
    },
    dispose() {
      gl.deleteTexture(tex);
      gl.deleteProgram(p);
    },
  };
}
export function surface(host: HTMLElement) {
  let stopped = false,
    engine: Paint | undefined,
    raf = 0,
    last = 0,
    time = 0;
  const data = new Float32Array([0.72, 0.5, 0, 0, 1, 1, 0, 0]);
  const img = new Image();
  img.src = "/blackwater/copper.webp";
  let canvas = document.createElement("canvas");
  function resize() {
    const w = host.clientWidth,
      h = host.clientHeight,
      s = Math.min(1.5, 1730 / w, 1500 / h);
    canvas.width = Math.round(w * s);
    canvas.height = Math.round(h * s);
    const r = ((w / h) * img.height) / img.width;
    data[4] = Math.min(1, r);
    data[5] = Math.min(1, 1 / r);
  }
  const observer = new ResizeObserver(resize);
  void (async () => {
    await img.decode();
    try {
      engine = await gpu(canvas, img);
      canvas.dataset.engine = "wgsl";
    } catch {
      canvas = document.createElement("canvas");
      engine = fallback(canvas, img);
      canvas.dataset.engine = "glsl";
    }
    if (stopped) {
      engine.dispose();
      return;
    }
    resize();
    host.append(canvas);
    observer.observe(host);
  })().catch(() => {
    host.dataset.engine = "still";
  });
  return {
    touch(x: number, y: number) {
      data[0] = x;
      data[1] = y;
      data[2] = 1;
    },
    show(visible: boolean, settle: number) {
      data[6] = settle;
      if (!visible) {
        cancelAnimationFrame(raf);
        raf = 0;
        return;
      }
      function animate(now: number) {
        raf = requestAnimationFrame(animate);
        if (!engine || now - last < 21) return;
        time += Math.min(0.05, (now - last) / 1000);
        last = now;
        data[3] = time;
        engine.draw(data);
        data[2] *= 0.89;
      }
      if (!raf) raf = requestAnimationFrame(animate);
    },
    dispose() {
      stopped = true;
      observer.disconnect();
      cancelAnimationFrame(raf);
      engine?.dispose();
      canvas.remove();
    },
  };
}
