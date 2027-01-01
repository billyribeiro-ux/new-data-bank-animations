import * as T from "three";
import { vertex, surface, fullscreen, finish } from "./solarShaders";

const tau = Math.PI * 2;
const { cos, sin } = Math;
const mix = T.MathUtils.lerp;
type Frame = {
  position: number;
  jump?: { from: number; to: number; fraction: number };
  time: number;
  angle: number;
  x: number;
  y: number;
  quiet: boolean;
};
const shots = [
  // frame height, distance, azimuth, elevation, roll, horizontal centre, vertical centre
  [6.65, 10.9, 0.02, -0.83, 0.4, 0.694, 0.31],
  [3.45, 5.9, -0.46, -0.22, 0.18, 0.3, 0.32],
  [1.83, 3.5, 0.68, -0.64, -0.18, 0.66, 0.32],
  [2.26, 4.95, -0.05, 0.12, 0.32, 0.32, 0.31],
  [3.2, 4.4, 0.32, -0.21, -0.52, 0.68, 0.3],
  [8.4, 16, 0.2, -0.41, 0.15, 0.5, 0.31],
];
export function solar(canvas: HTMLCanvasElement) {
  const gl = canvas.getContext("webgl2", {
    alpha: false,
    antialias: false,
    preserveDrawingBuffer: true,
  });
  if (!gl) return null;
  const renderer = new T.WebGLRenderer({
    canvas,
    context: gl,
    alpha: false,
    preserveDrawingBuffer: true,
  });
  const scene = new T.Scene(),
    root = new T.Group(),
    camera = new T.PerspectiveCamera(36, 1, 0.05, 80);
  scene.background = new T.Color(0.009, 0.023, 0.04);
  scene.add(root);
  const time = { value: 0 },
    core = { value: new T.Vector3() };
  function shader(name: string) {
    return new T.ShaderMaterial({
      vertexShader: vertex,
      fragmentShader: surface,
      defines: { [name]: 1 },
      uniforms: { time, core },
    });
  }
  const brass = shader("METAL");
  const sphere = new T.SphereGeometry(1, 80, 56);
  function planet(parent: T.Object3D, size: number, kind: string) {
    const mesh = new T.Mesh(sphere, shader(kind));
    mesh.scale.setScalar(size);
    parent.add(mesh);
    return mesh;
  }
  function ring(parent: T.Object3D, r: number, thickness = 0.012) {
    const mesh = new T.Mesh(new T.TorusGeometry(r, thickness, 8, 192), brass);
    parent.add(mesh);
    return mesh;
  }
  function divisions(parent: T.Object3D, r: number, total: number, len: number) {
    const marks = new T.InstancedMesh(
      new T.BoxGeometry(),
      new T.MeshBasicMaterial({ color: new T.Color(0.94, 0.69, 0.37) }),
      total,
    );
    const o = new T.Object3D();
    for (let i = 0; i < total; i++) {
      const a = (tau * i) / total,
        h = i % 10 === 0 ? len : i % 5 === 0 ? len * 0.6 : len * 0.29;
      o.rotation.z = a;
      o.position.set((r + h / 2) * cos(a), (r + h / 2) * sin(a), 0);
      o.scale.set(h, i % 5 === 0 ? 0.012 : 0.005, 0.006);
      o.updateMatrix();
      marks.setMatrixAt(i, o.matrix);
    }
    parent.add(marks);
  }
  let seed = 7;
  const rand = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
  const dust = new T.BufferGeometry();
  const stars = [],
    colors = [];
  for (let i = 0; i < 6700; i++) {
    stars.push((rand() - 0.5) * 42, (rand() - 0.5) * 28, 2 - rand() * 28);
    const a = 0.16 + rand() ** 4 * 0.8;
    colors.push(a, a * 0.89, a * 0.73);
  }
  dust.setAttribute("position", new T.Float32BufferAttribute(stars, 3));
  dust.setAttribute("color", new T.Float32BufferAttribute(colors, 3));
  const sky = new T.Points(
    dust,
    new T.PointsMaterial({ vertexColors: true, size: 0.026, transparent: true, opacity: 0.8 }),
  );
  scene.add(sky);

  const sun = planet(root, 1, "SUN");
  const dial = new T.Group();
  root.add(dial);
  for (const r of [1.22, 1.31, 1.88, 2.23, 3.33, 3.62, 4.12, 4.56, 4.63])
    ring(dial, r, r === 4.56 ? 0.041 : 0.009);
  divisions(dial, 1.22, 180, 0.08);
  divisions(dial, 3.62, 360, 0.32);
  divisions(dial, 4.13, 360, 0.12);
  const engrave = document.createElement("canvas");
  engrave.width = engrave.height = 2048;
  const c = engrave.getContext("2d")!;
  c.translate(1024, 1024);
  c.font = "42px Georgia";
  c.textAlign = "center";
  c.fillStyle = "#f6c786";
  for (const numeral of [
    "XII",
    "I",
    "II",
    "III",
    "IV",
    "V",
    "VI",
    "VII",
    "VIII",
    "IX",
    "X",
    "XI",
  ]) {
    c.fillText(numeral, 0, -930);
    c.rotate(tau / 24);
    c.fillText("✧", 0, -930);
    c.rotate(tau / 24);
  }
  const map = new T.CanvasTexture(engrave);
  const inscription = new T.Mesh(
    new T.PlaneGeometry(9.6, 9.6),
    new T.MeshBasicMaterial({ map, side: T.DoubleSide, alphaTest: 0.32 }),
  );
  dial.add(inscription);
  for (let i = 0; i < 3; i++) {
    const g = new T.Group();
    root.add(g);
    g.rotation.set(0.74 + i * 0.79, 0.5 + i * 0.47, i * 1.12);
    if (i === 2) g.rotation.set(2.99, 0.43, -0.71);
    const r = 3.88 + 0.85 * i;
    ring(g, r, 0.023);
    ring(g, r + 0.07, 0.008);
    if (i === 0) divisions(g, r - 0.13, 180, 0.13);
    const studs = new T.InstancedMesh(
      new T.SphereGeometry(1, 12, 8),
      new T.MeshBasicMaterial({ color: new T.Color(0.91, 0.64, 0.36) }),
      72,
    );
    const o = new T.Object3D();
    for (let j = 0; j < 72; j++) {
      const a = (tau * j) / 72;
      o.position.set(r * cos(a), r * sin(a), 0);
      o.scale.setScalar(j % 6 === 0 ? 0.067 : 0.021);
      o.updateMatrix();
      studs.setMatrixAt(j, o.matrix);
    }
    g.add(studs);
  }
  const orbit = (r: number, size: number, type: string) => {
    const group = new T.Group();
    root.add(group);
    ring(root, r, 0.016);
    const ball = planet(group, size, type);
    const rim = new T.Group();
    rim.rotation.x = 0.57;
    group.add(rim);
    ring(rim, size * 1.13, 0.009);
    return { group, ball, rim, r };
  };
  const mercury = orbit(1.63, 0.21, "STONE"),
    earth = orbit(2.74, 0.41, "TERRA"),
    saturn = orbit(3.47, 0.53, "RINGS");
  const moon = planet(earth.rim, 0.085, "STONE");
  ring(earth.rim, 0.695, 0.006);
  saturn.rim.rotation.set(1.32, 0.21, 0.05);
  for (let j = 0; j < 14; j++)
    ring(saturn.rim, 0.69 + j * 0.021 + (j > 8 ? 0.053 : 0), j % 4 ? 0.006 : 0.014);
  const targets = [sun, sun, mercury.ball, earth.ball, saturn.ball, sun];

  const target = new T.WebGLRenderTarget(1, 1, {
    depthTexture: new T.DepthTexture(1, 1),
    samples: 2,
  });
  const uniforms = {
    beauty: { value: target.texture },
    depthMap: { value: target.depthTexture },
    pixel: { value: new T.Vector2() },
    sun: { value: new T.Vector2() },
    radius: { value: 0 },
    focus: { value: 0 },
    sourceDepth: { value: 0 },
    iris: { value: 0 },
    clock: time,
  };
  const post = new T.Scene(),
    ortho = new T.OrthographicCamera(-1, 1, 1, -1, 0, 1);
  post.add(
    new T.Mesh(
      new T.PlaneGeometry(2, 2),
      new T.ShaderMaterial({ vertexShader: fullscreen, fragmentShader: finish, uniforms }),
    ),
  );
  const aim = new T.Vector3(),
    dest = new T.Vector3(),
    screen = new T.Vector3();
  let width = 0,
    height = 0;
  return {
    draw(f: Frame) {
      const w = canvas.clientWidth,
        h = canvas.clientHeight;
      if (!w || !h) return;
      if (w !== width || h !== height) {
        width = w;
        height = h;
        const dpr = Math.min(devicePixelRatio, 1.7, Math.sqrt(2200000 / (w * h)));
        renderer.setSize(Math.round(w * dpr), Math.round(h * dpr), false);
        target.setSize(canvas.width, canvas.height);
        uniforms.pixel.value.set(1 / canvas.width, 1 / canvas.height);
      }
      const a = f.jump?.from ?? Math.min(4, Math.floor(f.position)),
        b = f.jump?.to ?? a + 1;
      const t = T.MathUtils.smoothstep(f.jump?.fraction ?? f.position - a, 0.08, 0.92);
      const at = (index: number) => mix(shots[a][index], shots[b][index], t);
      time.value = f.time;
      const portrait = w / h < 0.91;
      const drag = f.angle;
      dial.rotation.z = f.time * 0.012 + drag;
      sky.rotation.z = f.time * 0.002 + drag * 0.04;
      sun.rotation.y = f.time * 0.067 + drag;
      [mercury, earth, saturn].forEach(({ group, ball, r }, i) => {
        const phase = [2.73, -1.16, 0.69][i] + f.time * [0.112, 0.036, 0.013][i] + drag;
        group.position.set(r * cos(phase), r * sin(phase), 0);
        ball.rotation.y = f.time * 0.13 + drag * 1.4;
      });
      moon.position.set(0.695 * cos(f.time * 0.39 + drag), 0.695 * sin(f.time * 0.39 + drag), 0);
      root.rotation.set(at(3) + f.y * 0.14, at(2) + f.x * 0.12, at(4), "ZXY");
      root.updateMatrixWorld();
      targets[a].getWorldPosition(aim);
      targets[b].getWorldPosition(dest);
      aim.lerp(dest, t);
      // Change focal length inversely with the dolly, preserving subject size.
      const pull = Math.sin(Math.PI * t);
      const distance = at(1) * (1 + 0.44 * pull);
      const span =
        at(0) * (portrait ? Math.max(1.48, (0.84 * h) / w) : Math.max(1, (1.32 * h) / w));
      camera.position.copy(aim);
      camera.position.z += distance;
      camera.fov = (2 * Math.atan(span / (2 * distance)) * 180) / Math.PI;
      const cx = portrait ? 0.5 : at(5),
        cy = portrait ? at(6) : 0.5 - 0.23 * mix(a === 5 ? 1 : 0, b === 5 ? 1 : 0, t);
      camera.setViewOffset(w, h, w * (0.5 - cx), h * (0.5 - cy), w, h);
      camera.updateMatrixWorld();
      core.value.set(0, 0, 0).applyMatrix4(camera.matrixWorldInverse);
      screen.copy(core.value).applyMatrix4(camera.projectionMatrix);
      uniforms.sun.value.set(0.5 + 0.5 * screen.x, 0.5 + 0.5 * screen.y);
      uniforms.sourceDepth.value = -core.value.z;
      uniforms.radius.value = distance / span / Math.max(0.2, -core.value.z);
      uniforms.focus.value =
        distance - mix(targets[a].scale.x, targets[b].scale.x, t) * 0.65 + pull * 0.8;
      uniforms.iris.value = f.quiet ? 1.9 : 2.3 + pull * 3.4;
      renderer.setRenderTarget(target);
      renderer.render(scene, camera);
      renderer.setRenderTarget(null);
      renderer.render(post, ortho);
    },
    destroy() {
      for (const graph of [scene, post])
        graph.traverse((o) => {
          if (o instanceof T.Mesh || o instanceof T.Points) {
            o.geometry.dispose();
            o.material.dispose();
            if (o instanceof T.InstancedMesh) o.dispose();
          }
        });
      map.dispose();
      target.dispose();
      renderer.dispose();
    },
  };
}
