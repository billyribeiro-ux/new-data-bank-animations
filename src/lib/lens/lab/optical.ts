// Optical studies. Coordinates are normalized scroll and elapsed seconds.
type Paint = (p: number, t: number) => void;
type Engine = { draw: Paint; dispose: () => void };
const tau = 2 * Math.PI;
const { sin, cos } = Math;
function size(canvas: HTMLCanvasElement) {
  const density = Math.min(
    devicePixelRatio || 1,
    1.5,
    1640 / Math.max(canvas.clientWidth, canvas.clientHeight, 1),
  );
  return [
    Math.max(1, Math.round(density * canvas.clientWidth)),
    Math.max(1, Math.round(density * canvas.clientHeight)),
  ];
}
function paper(canvas: HTMLCanvasElement, frames: HTMLCanvasElement[] = []): Engine {
  const c = canvas.getContext("2d")!;
  return {
    draw(p, t) {
      const [w, h] = size(canvas);
      if (canvas.width !== w || canvas.height !== h) {
        canvas.width = w;
        canvas.height = h;
      }
      const r = Math.min(0.67 * w, 0.8 * h),
        a = p * tau + 0.08 * t;
      c.setTransform(1, 0, 0, 1, 0, 0);
      c.fillStyle = "#101117";
      c.fillRect(0, 0, w, h);
      c.translate(w * (0.55 + 0.1 * sin(a)), h * (0.49 + 0.08 * cos(a)));
      const fog = c.createRadialGradient(0, 0, 0, 0, 0, r * 1.1);
      fog.addColorStop(0, "#1d072d");
      fog.addColorStop(0.36, "#2d144c");
      fog.addColorStop(0.63, "#331940");
      fog.addColorStop(1, "#101117");
      c.fillStyle = fog;
      c.fillRect(-w, -h, 2 * w, 2 * h);
      c.globalCompositeOperation = "screen";
      if (frames.length) {
        // Sample separate moments within each rotating iris. Reversal never requires a new seek.
        const index = Math.round(p * (frames.length - 1));
        for (let i = 10; i >= 0; i--) {
          const radius = (i + 1) * 0.075 * r;
          c.save();
          c.beginPath();
          c.arc(0, 0, radius, 0, tau);
          c.arc(0, 0, Math.max(0.032 * r, radius - 0.071 * r), 0, tau, true);
          c.clip();
          c.rotate((i % 2 ? 1 : -1) * (0.18 * i + a * 0.61) + 0.24 * sin(a * 2 + i));
          c.globalAlpha = 0.73;
          const frame = frames[(index + i * 5) % frames.length];
          const d = Math.max(0.36 * r, 1.67 * radius);
          c.drawImage(frame, -d, -d * 0.56, d * 2, d * 1.12);
          c.rotate(Math.PI);
          c.drawImage(frame, -d, -d * 0.56, d * 2, d * 1.12);
          c.restore();
          c.strokeStyle = "rgba(255,224,164,.39)";
          c.lineWidth = 1;
          c.beginPath();
          c.arc(0, 0, radius, 0, tau);
          c.stroke();
        }
      } else {
        for (let i = 0; i < 162; i++) {
          const u = i / 162;
          c.save();
          c.rotate(a + u * tau);
          c.translate(0.34 * r, 0);
          c.rotate(0.7 * sin(a + u * tau * 3) + u * 3);
          c.strokeStyle = "hsla(" + (235 + 134 * u + 45 * p) + ",96%,73%,.36)";
          c.lineWidth = 1.2;
          c.beginPath();
          c.ellipse(0, 0, r * (0.21 + 0.1 * cos(a * 2 + u * 8)), r * 0.16, 0, 0, tau);
          c.stroke();
          c.restore();
        }
      }
      c.rotate(-a);
      for (let j = 0; j < 180; j++) {
        c.rotate(tau / 180);
        c.fillStyle = j % 5 ? "#b994c5" : "#ffd7a0";
        c.fillRect(0, r * 0.72, 1.5, (j % 5 ? 0.008 : 0.023) * r);
      }
      c.globalCompositeOperation = "source-over";
    },
    dispose() {
      for (const f of frames) f.width = f.height = 1;
      frames.length = 0;
    },
  };
}
async function codec(canvas: HTMLCanvasElement): Promise<Engine> {
  if (!("VideoDecoder" in window)) throw Error("VideoDecoder unavailable");
  // The locally generated reel has one AVC track, one contiguous chunk and
  // fixed 12-frame GOPs. Check the sample table before reading this specific layout.
  const response = await fetch("/lens/reels/24.mp4");
  if (!response.ok) throw Error("Reel unavailable");
  const bytes = new Uint8Array(await response.arrayBuffer()),
    v = new DataView(bytes.buffer);
  function box(tag: string) {
    const code = new DataView(new TextEncoder().encode(tag).buffer).getUint32(0);
    for (let i = 4; i + 4 < bytes.length; i++) if (v.getUint32(i) === code) return i;
    throw Error("Missing " + tag);
  }
  const avcc = box("avcC"),
    sizes = box("stsz"),
    chunk = box("stco"),
    count = v.getUint32(sizes + 12);
  let at = v.getUint32(chunk + 12);
  if (
    v.getUint32(chunk + 8) !== 1 ||
    at !== box("mdat") + 4 ||
    count !== 192 ||
    v.getUint32(sizes + 8) !== 0
  )
    throw Error("Unexpected reel layout");
  const config: VideoDecoderConfig = {
    codec: "avc1.64001e",
    codedWidth: 720,
    codedHeight: 404,
    description: bytes.slice(avcc + 4, avcc + v.getUint32(avcc - 4) - 4),
  };
  const frames: HTMLCanvasElement[] = [];
  let fault: DOMException | undefined;
  const decoder = new VideoDecoder({
    error: (e) => {
      fault = e;
    },
    output(frame) {
      try {
        const thumb = document.createElement("canvas");
        thumb.width = 360;
        thumb.height = 202;
        thumb.getContext("2d")!.drawImage(frame, 0, 0, 360, 202);
        frames.push(thumb);
      } finally {
        frame.close();
      }
    },
  });
  try {
    decoder.configure(config);
    for (let i = 0; i < count; i++) {
      const len = v.getUint32(sizes + 16 + i * 4);
      if (at + len > bytes.length) throw Error("Invalid sample");
      decoder.decode(
        new EncodedVideoChunk({
          type: i % 12 ? "delta" : "key",
          timestamp: Math.round((i * 1e6) / 24),
          data: bytes.subarray(at, at + len),
        }),
      );
      at += len;
      if (i % 12 === 11) await decoder.flush();
    }
    if (fault || frames.length !== count) throw fault || Error("Incomplete decode");
  } finally {
    if (decoder.state !== "closed") decoder.close();
  }
  canvas.dataset.frames = String(frames.length);
  return paper(canvas, frames);
}
async function glass(canvas: HTMLCanvasElement): Promise<Engine> {
  const glOptions = { alpha: false, depth: false };
  if (!canvas.getContext("webgl2", glOptions) && !canvas.getContext("webgl", glOptions))
    throw Error("No WebGL");
  const { Renderer, Program, Mesh, Triangle } = await import("ogl");
  const renderer = new Renderer({ canvas, dpr: 1, depth: false, alpha: false });
  canvas.style.width = "100%";
  canvas.style.height = "100%";
  const { gl } = renderer;
  const uniforms = { res: { value: [1, 1] }, travel: { value: 0 }, clock: { value: 0 } };
  const geometry = new Triangle(gl);
  const program = new Program(gl, {
    uniforms,
    vertex: `attribute vec2 position;
 void main(){gl_Position=vec4(position,0.,1.);}`,
    fragment: `precision highp float;
 uniform vec2 res;
 uniform float travel,clock;
 mat2 rot(float a){return mat2(cos(a),sin(a),-sin(a),cos(a));}
 float flower(vec2 q,float a){
   float d=length(q),h=atan(q.y,q.x);
   return d-.32-.067*cos(7.*h+2.*a+3.*d)-.083*sin(3.*h-a)+.018*sin(h*14.+a);
 }
 void main(){
   float a=travel*6.283185+.12*clock;
   vec2 q=(gl_FragCoord.xy-.5*res)/min(res.x,res.y);
   q-=vec2(.15*sin(a+.7),.05*cos(a));
   q=rot(a*.62)*q/(1.+.32*travel);
   float radius=length(q);
   vec3 col=vec3(.027,.027,.052)+vec3(.015,.095,.105)*max(0.,1.-radius*1.2);
   for(int i=0;i<6;i++){
     float z=float(i)*.2;
     vec2 v=rot(z*.33+.08*sin(a*2.+z))*q*(1.+z*.61);
     float sd=flower(v,a+.52*z);
     vec2 grad=vec2(flower(v+vec2(.002,0.),a+.52*z)-sd,flower(v+vec2(0.,.002),a+.52*z)-sd)/.002;
     vec3 normal=normalize(vec3(grad*sd*23.,.6));
     vec3 reflected=reflect(vec3(0.,0.,-1.),normal);
     float env=reflected.y+.39*reflected.x+sin(a+z)*.25;
     float spec=pow(max(0.,1.-abs(env-.36)),18.)+pow(max(0.,1.-abs(env+.71)),24.);
     vec3 coat=.53+.47*cos(5.7*(reflected.z*.62+z*.19+radius)+vec3(.12,2.18,3.8));
     vec3 metal=coat*(.34+.34*reflected.y)+vec3(.98,.83,.68)*spec;
     metal+=vec3(.7,1.,.94)*pow(max(0.,1.-abs(sd)*14.),12.);
     col+=vec3(.045,.026,.095)*exp(-13.*abs(sd));
     col=mix(col,metal,(1.-smoothstep(.041,.045,abs(sd)))*.94);
   }
   col+=.025*(fract(sin(dot(gl_FragCoord.xy,vec2(41.393,17.291)))*34267.)-.5);
   gl_FragColor=vec4(col,1.);
 }`,
  });
  const mesh = new Mesh(gl, { geometry, program });
  return {
    draw(p, t) {
      const [w, h] = size(canvas);
      if (gl.canvas.width !== w || gl.canvas.height !== h) {
        renderer.setSize(w, h);
        canvas.style.width = "100%";
        canvas.style.height = "100%";
      }
      uniforms.res.value = [w, h];
      uniforms.travel.value = p;
      uniforms.clock.value = t;
      renderer.render({ scene: mesh });
    },
    dispose() {
      geometry.remove();
      program.remove();
      gl.getExtension("WEBGL_lose_context")?.loseContext();
    },
  };
}
async function gpu(canvas: HTMLCanvasElement, lost: () => void): Promise<Engine> {
  const adapter = await navigator.gpu?.requestAdapter();
  if (!adapter) throw Error("No adapter");
  const device = await adapter.requestDevice();
  let dead = false;
  try {
    const ctx = canvas.getContext("webgpu");
    if (!ctx) throw Error("No surface");
    const format = navigator.gpu.getPreferredCanvasFormat();
    ctx.configure({ device, format, alphaMode: "opaque" });
    const shader = device.createShaderModule({
      code: `
 @group(0) @binding(0) var<uniform> args:vec4f;
 @vertex fn vs(@builtin(vertex_index) k:u32)->@builtin(position) vec4f{
 let corners=array<vec2f,3>(vec2f(-1.,-1.),vec2f(3.,-1.),vec2f(-1.,3.));
 return vec4f(corners[k],0.,1.);
 }
 @fragment fn fs(@builtin(position) px:vec4f)->@location(0) vec4f{
 let q=(px.xy-args.xy*.5)/min(args.x,args.y);
 let a=args.z*6.283185+.085*args.w;
 var col=vec3f(.026,.03,.057);
 for(var k=0;k<27;k++){
   let depth=f32(k)/27.;
   let turn=a*.42+depth*1.6+.4*cos(2.*depth+a);
   let basis=vec2f(cos(turn),sin(turn));
   let origin=vec2f(.14*sin(a+3.*depth),.1*cos(a-2.*depth));
   let v=q-origin;
   let xy=vec2f(dot(v,basis),dot(v,vec2f(-basis.y,basis.x)));
   let extent=.61-depth*.55;
   let offset=abs(xy)-vec2f(extent,extent*.71)+vec2f(.06);
   let sd=length(max(offset,vec2f(0.)))+min(max(offset.x,offset.y),0.)-.06;
   let irradiance=.5+.5*sin(8.*depth+a*2.+xy.x*3.);
   let pigment=mix(vec3f(.96,.19,.062),vec3f(.21,.32,.93),smoothstep(.1,.95,depth));
   let warm=vec3f(1.,.88,.62);
   let light=mix(pigment,warm,pow(irradiance,8.)*.7);
   let bevel=1.-smoothstep(.0005,.003,abs(sd));
   col*=1.-.34*exp(-max(sd,0.)*87.);
   col=mix(col,light*(.32+irradiance*.68)+warm*bevel*.58,1.-smoothstep(-.001,.001,sd));
   col+=light*.05*exp(-29.*abs(sd));
 }
 return vec4f(col,1.);
 }`,
    });
    const pipeline = await device.createRenderPipelineAsync({
      layout: "auto",
      vertex: { module: shader, entryPoint: "vs" },
      fragment: { module: shader, entryPoint: "fs", targets: [{ format }] },
    });
    const data = device.createBuffer({
      size: 16,
      usage: GPUBufferUsage.COPY_DST | GPUBufferUsage.UNIFORM,
    });
    const group = device.createBindGroup({
      layout: pipeline.getBindGroupLayout(0),
      entries: [{ binding: 0, resource: { buffer: data } }],
    });
    void device.lost.then(() => {
      if (!dead) lost();
    });
    return {
      draw(p, t) {
        const [w, h] = size(canvas);
        if (canvas.width !== w || canvas.height !== h) {
          canvas.width = w;
          canvas.height = h;
        }
        device.queue.writeBuffer(data, 0, new Float32Array([w, h, p, t]));
        const commands = device.createCommandEncoder(),
          pass = commands.beginRenderPass({
            colorAttachments: [
              {
                view: ctx.getCurrentTexture().createView(),
                loadOp: "clear",
                storeOp: "store",
                clearValue: [0, 0, 0, 1],
              },
            ],
          });
        pass.setPipeline(pipeline);
        pass.setBindGroup(0, group);
        pass.draw(3);
        pass.end();
        device.queue.submit([commands.finish()]);
      },
      dispose() {
        dead = true;
        data.destroy();
        ctx.unconfigure();
        device.destroy();
      },
    };
  } catch (error) {
    dead = true;
    device.destroy();
    throw error;
  }
}
export async function optical(mode: string, host: HTMLDivElement): Promise<Engine> {
  let canvas = document.createElement("canvas"),
    engine: Engine;
  let stop = false,
    p = 0,
    t = 0;
  function attach() {
    canvas.style.cssText = "position:absolute;inset:0;width:100%;height:100%;display:block";
    host.append(canvas);
  }
  function fallback() {
    if (stop || canvas.dataset.paper) return;
    engine?.dispose();
    canvas.remove();
    canvas = document.createElement("canvas");
    canvas.dataset.paper = "true";
    attach();
    host.dataset.fallback = "true";
    engine = paper(canvas);
    engine.draw(p, t);
  }
  delete host.dataset.fallback;
  attach();
  try {
    engine = await (mode === "ogl"
      ? glass(canvas)
      : mode === "webgpu"
        ? gpu(canvas, fallback)
        : codec(canvas));
  } catch {
    fallback();
  }
  return {
    draw(x, time) {
      if (stop) return;
      p = x;
      t = time;
      try {
        engine.draw(p, t);
      } catch {
        fallback();
      }
    },
    dispose() {
      stop = true;
      engine.dispose();
      canvas.remove();
    },
  };
}
