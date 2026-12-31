import * as T from "three";
import { RoomEnvironment } from "three/addons/environments/RoomEnvironment.js";
import { RoundedBoxGeometry } from "three/addons/geometries/RoundedBoxGeometry.js";
import type { Art, Frame, Site } from "./catalog";
const { PI, cos, sin } = Math,
  tau = PI * 2,
  q = PI / 2;
type Part = T.Mesh<T.BufferGeometry, T.MeshStandardMaterial>;
export function model(canvas: HTMLCanvasElement): Art {
  const gpu = new T.WebGLRenderer({
    canvas,
    alpha: true,
    antialias: true,
    preserveDrawingBuffer: true,
  });
  const camera = new T.PerspectiveCamera(32, 1, 0.1, 100),
    scene = new T.Scene(),
    pivot = new T.Group(),
    root = new T.Group();
  scene.add(pivot);
  pivot.add(root);
  camera.position.z = 9;
  gpu.toneMapping = T.ACESFilmicToneMapping;
  const room = new RoomEnvironment(),
    pm = new T.PMREMGenerator(gpu),
    env = pm.fromScene(room, 0.04);
  scene.environment = env.texture;
  scene.environmentIntensity = 0.78;
  pm.dispose();
  room.dispose();
  function light(x: number, y: number, z: number, color: number, power: number) {
    const l = new T.DirectionalLight(color, power);
    l.position.set(x, y, z);
    scene.add(l);
  }
  light(-3, 6, 5, 0xffefe7, 2.45);
  light(4, 2, -4, 0xcadaff, 4.7);
  light(-3, -2, -3, 0xffbea3, 1.6);
  const mat = Array.from(
    { length: 9 },
    (_, i) =>
      new T.MeshStandardMaterial({
        metalness: [0.23, 0.42, 0.26, 0.92, 0.95, 0.5, 0.34, 0.28, 0.4][i],
        roughness: i === 3 || i === 4 ? 0.19 : 0.34,
      }),
  );
  const parts: Part[] = [],
    motors: ((t: number) => void)[] = [];
  let current = -1,
    incline = 0.29;
  function clear() {
    parts.forEach((o) => o.geometry.dispose());
    root.clear();
    parts.length = motors.length = 0;
  }
  function add(g: T.BufferGeometry, c: number, x: number, y: number, z: number) {
    const obj = new T.Mesh(g, mat[c]);
    obj.position.set(x, y, z);
    root.add(obj);
    parts.push(obj);
    return obj;
  }
  function box(c: number, w: number, h: number, d: number, x = 0, y = 0, z = 0, angle = 0) {
    const o = add(
      new RoundedBoxGeometry(w, h, d, 2, Math.min(0.09, w * 0.17, h * 0.17, d * 0.17)),
      c,
      x,
      y,
      z,
    );
    o.rotation.z = angle;
    return o;
  }
  function cyl(c: number, r: number, h: number, y = 0, x = 0, z = 0, top = r) {
    return add(new T.CylinderGeometry(top, r, h, 48), c, x, y, z);
  }
  function face(c: number, r: number, d: number, x = 0, y = 0, z = 0) {
    const o = cyl(c, r, d, y, x, z);
    o.rotation.x = q;
    return o;
  }
  function ring(c: number, r: number, d: number, x = 0, y = 0, z = 0, flat = false) {
    const o = add(new T.TorusGeometry(r, d, 10, 64), c, x, y, z);
    if (flat) o.rotation.x = q;
    return o;
  }
  function ball(c: number, r: number, x = 0, y = 0, z = 0, h = r, d = r) {
    const o = add(new T.SphereGeometry(1, 26, 20), c, x, y, z);
    o.scale.set(r, h, d);
    return o;
  }
  function beam(c: number, r: number, ...points: number[]) {
    const path: T.Vector3[] = [];
    for (let n = 0; n < points.length; n += 3) path.push(new T.Vector3(...points.slice(n, n + 3)));
    const line = new T.CatmullRomCurve3(path);
    return add(new T.TubeGeometry(line, 32, r, 10, false), c, 0, 0, 0);
  }
  function spin(o: Part, axis: "x" | "y" | "z", speed = 1) {
    const start = o.rotation[axis];
    motors.push((t) => {
      o.rotation[axis] = start + t * speed;
    });
  }
  const both = (fn: (s: number) => void) => {
    fn(-1);
    fn(1);
  };
  function row(n: number, gap: number, fn: (x: number, i: number) => void) {
    for (let i = 0; i < n; i++) fn((i - (n - 1) / 2) * gap, i);
  }
  function grid(n: number, m: number, gap: number, fn: (x: number, z: number, i: number) => void) {
    row(n, gap, (x, i) => row(m, gap, (z, j) => fn(x, z, i + j * n)));
  }
  function base() {
    cyl(1, 1, 0.2, -1.5);
    cyl(3, 0.105, 2.4, -0.24);
  }
  function feet() {
    both((x) => both((z) => cyl(4, 0.09, 1, -0.9, x * 1.21, z * 0.61)));
  }
  function wheels(n = 2) {
    both((s) =>
      row(n, 2.35 / (n - 1), (x) => {
        face(1, 0.41, 0.31, x, -0.63, s * 0.79);
        face(3, 0.225, 0.33, x, -0.63, s * 0.79);
      }),
    );
  }
  function buttons(n: number, x: number, y: number, z: number) {
    row(n, 0.35, (u, i) => face(i ? 3 : 2, 0.115, 0.16, x + u, y, z));
  }
  function build(site: Site) {
    clear();
    current = site.id;
    const j = site.i % 10;
    [
      "#fff4db",
      "#131726",
      site.colors[4],
      "#d5e1ef",
      "#ffc36a",
      site.colors[3],
      "#f0371b",
      "#1e927a",
      "#8a4129",
    ].forEach((v, i) => mat[i].color.set(v));
    incline = 0.3;
    switch (site.i) {
      case 0:
        box(1, 3.6, 2.3, 1.08);
        box(3, 3.62, 0.55, 1.11, 0, 0.88);
        box(1, 0.64, 0.38, 0.11, -1, 0.88, 0.57);
        face(3, 0.98, 0.6, 0.21, -0.16, 0.76);
        face(1, 0.87, 0.89, 0.21, -0.16, 0.96);
        ring(4, 0.71, 0.04, 0.21, -0.16, 1.42);
        ball(5, 0.58, 0.21, -0.16, 1.32, 0.58, 0.18);
        cyl(6, 0.18, 0.15, 1.21, 1.25);
        break;
      case 1:
        box(0, 2.6, 3, 1.93);
        box(1, 2.12, 1.67, 0.16, 0, 0.39, 0.99);
        box(7, 1.74, 1.32, 0.19, 0, 0.38, 1);
        box(1, 1.22, 0.08, 0.1, 0.43, -0.9, 1);
        box(0, 3, 0.27, 1.17, 0, -1.36, 2);
        grid(10, 3, 0.24, (x, z) => box(x > 1 ? 2 : 1, 0.21, 0.09, 0.21, x, -1.2, z + 2));
        break;
      case 2:
        box(3, 1.89, 3.77, 0.27);
        box(5, 1.8, 3.69, 0.28);
        box(1, 0.96, 1, 0.12, -0.35, 1.21, 0.16);
        both((s) => face(3, 0.198, 0.13, -0.5, 1.22 + s * 0.23, 0.25));
        face(1, 0.16, 0.15, -0.14, 1.17, 0.23);
        box(4, 0.72, 0.07, 0.04, 0, -1.65, 0.16);
        break;
      case 3:
        incline = 0.93;
        box(1, 4, 0.32, 2.06);
        grid(11, 5, 0.334, (x, z, i) => {
          if (i < 47 || i > 51)
            box(i % 11 === 0 ? 6 : i < 11 ? 5 : 0, 0.302, 0.24, 0.302, x, 0.23, z);
        });
        box(2, 1.64, 0.23, 0.3, 0, 0.23, 0.67);
        break;
      case 4:
        box(0, 2.19, 3.43, 0.49);
        box(1, 1.91, 1.61, 0.11, 0, 0.69, 0.25);
        box(7, 1.52, 1.2, 0.11, 0, 0.69, 0.28);
        both((s) => face(6, 0.17, 0.16, 0.58 + s * 0.18, -0.53 + s * 0.1, 0.27));
        box(1, 0.68, 0.21, 0.15, -0.55, -0.49, 0.27);
        box(1, 0.21, 0.68, 0.15, -0.55, -0.49, 0.27);
        buttons(2, 0, -1.23, 0.29);
        break;
      case 5:
        box(4, 1.21, 1.44, 1.23);
        box(3, 4.81, 0.11, 0.11);
        both((s) => grid(4, 3, 0.398, (x, y) => box(5, 0.37, 0.37, 0.1, s * 1.72 + x, y, 0)));
        cyl(3, 0.63, 0.31, 0.81, 0, 0, 0.124);
        cyl(3, 0.037, 0.59, 1);
        ball(6, 0.12, 0, 1.33);
        break;
      case 6:
        box(6, 3.4, 1.72, 1.17);
        box(1, 2.87, 1.12, 0.09, 0, 0, 0.61);
        row(4, 0.62, (x) => {
          ring(0, 0.24, 0.038, x, 0.22, 0.68);
          ring(0, 0.24, 0.038, x, -0.22, 0.68);
        });
        cyl(4, 0.27, 0.16, 0.89, 1);
        break;
      case 7:
        base();
        face(1, 0.75, 1.38, 0, 0.81);
        const hood = cyl(3, 0.74, 0.52, 0.81, 0, 0.83, 1.06);
        hood.rotation.x = q;
        face(0, 0.98, 0.18, 0, 0.81, 1.12);
        break;
      case 8:
        row(7, 0.45, (y, i) => {
          box(i === 6 ? 5 : 1, 2.21, 0.4, 1.58, 0, y);
          row(8, 0.179, (x) => box(3, 0.07, 0.22, 0.09, x - 0.24, y, 0.8));
          face(i % 2 ? 7 : 6, 0.075, 0.1, 0.83, y, 0.8);
        });
        break;
      case 9:
        wheels(3);
        box(4, 3, 0.93, 1.7);
        cyl(3, 0.09, 1.21, 1);
        box(0, 1.04, 0.45, 0.48, 0, 1.59);
        buttons(2, 0, 1.59, 0.26);
        beam(3, 0.066, 1, 0, 0, 1.9, 0.75, 0, 2.6, 0.3, 0);
        break;
      case 10:
        incline = 0.91;
        box(8, 4, 0.45, 3.12);
        cyl(1, 1.39, 0.2, 0.32, -0.33);
        cyl(6, 0.43, 0.22, 0.35, -0.33);
        cyl(3, 0.08, 0.28, 0.4, -0.33);
        cyl(3, 0.26, 0.34, 0.39, 1.47, -0.97);
        beam(3, 0.036, 1.47, 0.57, -0.97, 1.29, 0.59, 0.34, 0.74, 0.52, 0.77);
        break;
      case 11:
        box(8, 2, 3.5, 1.82);
        box(1, 1.92, 3.42, 0.15, 0, 0, 0.89);
        for (const [y, r] of [
          [0.92, 0.43],
          [-0.58, 0.78],
        ]) {
          face(3, r, 0.18, 0, y, 1);
          face(1, r * 0.88, 0.19, 0, y, 1.04);
          ball(2, r * 0.37, 0, y, 1.09);
        }
        break;
      case 12:
        base();
        ball(3, 0.7, 0, 0.83, 0, 1.08);
        row(8, 0.154, (y) => box(1, 0.89, 0.064, 0.38, 0, 0.86 + y, 0.37));
        face(6, 0.14, 0.14, 0, 0.12, 0.47);
        break;
      case 13:
        box(1, 3.81, 2.51, 0.51);
        box(0, 3.61, 1.56, 0.06, 0, 0.21, 0.26);
        both((s) => {
          face(5, 0.49, 0.09, s * 0.86, 0.14, 0.31);
          ring(3, 0.32, 0.11, s * 0.86, 0.14, 0.4);
        });
        box(6, 2.72, 0.29, 0.17, 0, -0.96, 0.28);
        break;
      case 14:
        box(2, 3.52, 2.31, 1);
        face(1, 0.86, 0.2, -0.67, 0, 0.51);
        row(9, 0.14, (y) => box(3, 1.39, 0.05, 0.19, -0.67, y, 0.56));
        buttons(2, 1, -0.39, 0.59);
        box(1, 1, 0.36, 0.2, 1, 0.49, 0.49);
        box(3, 0.04, 1.92, 0.04, 0.75, 1.64, 0, 0.53);
        break;
      case 15:
      case 17:
        incline = 0.87;
        box(j === 5 ? 1 : 0, 3.62, 0.42, 2.91);
        if (j === 5)
          row(8, 0.4, (x, i) => {
            box(3, 0.03, 0.05, 1.39, x, 0.22, 0.44);
            box(i % 2 ? 2 : 6, 0.29, 0.2, 0.26, x, 0.3, 0.32 + sin(i) * 0.5);
            cyl(4, 0.126, 0.2, 0.27, x, -0.83);
          });
        else
          grid(6, 4, 0.51, (x, z, i) =>
            box([1, 6, 2, 5][Math.floor(i / 6)], 0.46, 0.18, 0.46, x, 0.24, z),
          );
        break;
      case 16:
        ring(3, 1.49, 0.14, 0, 0.39);
        both((s) => {
          ball(1, 0.53, 1.29 * s, -0.64, 0, 0.93, 0.81);
          box(2, 0.24, 1.34, 0.72, 1.74 * s, -0.56);
        });
        break;
      case 18:
        box(3, 3.66, 2.81, 0.75);
        both((s) => {
          face(1, 0.83, 0.31, s * 0.88, 0.47, 0.5);
          face(4, 0.22, 0.37, s * 0.88, 0.47, 0.51);
          for (let u = 0; u < 3; u++)
            spin(box(0, 1.5, 0.084, 0.1, 0.88 * s, 0.47, 0.7, (u * PI) / 3), "z", 0.51);
        });
        buttons(5, 0, -0.86, 0.47);
        break;
      case 19:
        box(1, 3.43, 2.69, 1.47);
        box(8, 3, 1.84, 0.1, 0, -0.25, 0.74);
        buttons(8, 0, 0.96, 0.79);
        box(2, 1.66, 0.17, 0.36, 0, 1.39);
        break;
      case 20:
        cyl(6, 1.46, 1.21);
        both((s) => cyl(3, 1.54, 0.12, s * 0.63));
        cyl(0, 1.38, 0.14, 0.65);
        row(14, tau / 14, (u) => cyl(3, 0.061, 1.26, 0, 1.47 * sin(u), 1.47 * cos(u)));
        both((s) => (box(4, 0.077, 0.08, 3.39, 0.44 * s, 0.81, 0).rotation.y = s * 0.42));
        break;
      case 21:
        cyl(4, 1.35, 1.96, 0, 0, 0, 0.61);
        ball(4, 0.61, 0, 0.94);
        ring(4, 1.32, 0.19, 0, -0.93, 0, true);
        ball(1, 0.29, 0, -1.24);
        ring(4, 0.28, 0.08, 0, 1.64);
        break;
      case 22:
        incline = 0.75;
        box(1, 4, 0.49, 1.79);
        row(12, 0.31, (x, i) => {
          box(0, 0.29, 0.24, 1.43, x, 0.25, 0.13);
          if (![2, 6].includes(i % 7)) box(1, 0.19, 0.25, 0.84, x + 0.15, 0.46, -0.25);
        });
        break;
      case 23:
        box(8, 3.38, 0.53, 1, 0, -1.36);
        row(9, 0.35, (x, i) => {
          cyl(3, 0.153, 1 + i * 0.27, -0.61 + i * 0.135, x);
          box(1, 0.16, 0.11, 0.09, x, -0.36, 0.113);
        });
        break;
      case 24:
        cyl(8, 1.33, 3, 0, 0, 0, 0.42).rotation.y = PI / 4;
        box(0, 0.45, 2, 0.05, 0, 0.14, 1).rotation.x = -0.34;
        box(1, 0.08, 2.57, 0.1, -0.28, 0.21, 1.21, 0.28);
        box(4, 0.43, 0.41, 0.16, -0.44, 0.71, 1.2, 0.28);
        break;
      case 25:
        cyl(8, 1, 0.18, 1.64);
        row(7, tau / 7, (u, i) => {
          const x = 0.84 * cos(u),
            z = 0.84 * sin(u);
          cyl(4, 0.014, 0.88, 1.21, x, z);
          cyl(i % 2 ? 3 : 4, 0.131, 1.32 + 0.23 * i, 0.16 - 0.115 * i, x, z);
        });
        cyl(1, 0.031, 3);
        ball(6, 0.26, 0, -1.35);
        break;
      case 26:
        base();
        cyl(4, 1.81, 0.24, 0.91, 0, 0, 0.41);
        ball(4, 0.32, 0, 1.01, 0, 0.17);
        cyl(1, 0.09, 0.34, 1.2);
        break;
      case 27:
        incline = 0.72;
        row(9, 0.412, (x, i) => {
          box([5, 6, 2][i % 3], 0.36, 0.28, 2.5 - i * 0.145, x);
          both((s) => cyl(1, 0.044, 0.05, 0.15, x, s * (0.98 - i * 0.06)));
        });
        both((s) => box(8, 3.63, 0.24, 0.22, 0, -0.26, 0.52 * s));
        break;
      case 28:
        cyl(6, 0.26, 2.24, 0, 0, 0, 1.33).rotation.z = -q;
        ring(0, 1.33, 0.09, 1.12).rotation.y = q;
        box(1, 0.37, 1.15, 0.41, -0.66, -0.89, 0, -0.26);
        break;
      case 29:
        both((s) => {
          cyl(8, 0.51, 1.92, 0, s * 0.78, 0, 0.78);
          cyl(0, 0.8, 0.17, 1, s * 0.78);
          ring(3, 0.78, 0.049, s * 0.78, 0.81, 0, true);
        });
        break;
      case 30:
        ball(0, 2.49, 0, 0, 0, 0.381, 0.4);
        box(5, 1.6, 0.12, 4.26, -0.32, 0, 0).rotation.y = -0.12;
        box(6, 0.72, 0.97, 0.09, -1.84, 0.52, 0, -0.44);
        ball(1, 0.52, 1, 0.29, 0, 0.27, 0.28);
        break;
      case 31:
        box(5, 4.2, 0.91, 1.47);
        box(6, 4.02, 0.23, 1.38, 0, -0.53);
        grid(4, 2, 0.66, (x, z, i) =>
          both((s) =>
            box([6, 2, 7, 1, 4][(i + (s + 1)) % 5], 0.62, 0.49, 0.62, x + 0.48, 1 + s * 0.26, z),
          ),
        );
        box(0, 0.8, 1.58, 1, -1.44, 0.97);
        break;
      case 32:
        wheels(4);
        box(1, 4, 0.28, 1.42, 0, -0.32);
        box(6, 1.12, 1.46, 1.45, 1.54, 0.53);
        box(1, 1.16, 0.62, 1.5, 1.54, 0.74);
        box(0, 2.83, 1.99, 1.42, -0.6, 0.86);
        break;
      case 33:
        wheels();
        box(2, 3.97, 0.94, 1.65);
        box(1, 2.3, 0.7, 1.49, 0, 0.72);
        box(2, 2.27, 0.15, 1.5, 0, 1.09);
        box(0, 0.76, 0.26, 0.38, 0, 1.28);
        break;
      case 34:
        ball(6, 1.35, 0, 0, 0, 0.89, 0.81);
        ball(1, 0.69, 0.75, 0.08, 0, 0.69, 0.74);
        box(3, 2.17, 0.23, 0.19, -1.86, 0.22, 0, -0.25);
        cyl(3, 0.08, 0.52, 0.92);
        both((s) => {
          spin(box(1, 4.7, 0.04, 0.16, 0, 1.16), "y");
          box(1, 2.47, 0.14, 0.13, 0, -0.96, s * 0.59);
          box(3, 0.15, 0.67, 0.12, 0, -0.67, s * 0.56);
        });
        break;
      case 35:
        both((s) => box(1, 2.74, 0.76, 0.56, -0.65, -0.62, s * 0.65));
        box(2, 2.12, 1.02, 1.41, -0.75, 0.08);
        box(1, 1, 1.16, 1.23, -0.82, 0.94);
        box(2, 0.34, 2.22, 0.34, 0.35, 0.97, 0, -0.49);
        box(2, 0.35, 2.45, 0.38, 1.62, 0.9, 0, 0.72);
        box(1, 0.93, 0.71, 1.14, 2.31, -0.22);
        break;
      case 36:
        box(1, 1.2, 0.31, 1.2, -0.6, -1.74);
        box(2, 0.39, 3.4, 0.39, -0.6);
        box(2, 4, 0.36, 0.36, 0, 1.42);
        box(1, 0.69, 0.81, 0.69, -1.51, 0.86);
        cyl(1, 0.032, 1.79, 0.43, 1.62);
        ring(3, 0.24, 0.05, 1.62, -0.55);
        break;
      case 37:
        box(0, 4.2, 1.41, 1.58);
        ball(0, 0.91, 2.02, 0, 0, 0.7, 0.78);
        box(5, 4.14, 0.28, 1.6, 0, -0.39);
        row(7, 0.51, (x) => box(1, 0.38, 0.48, 1.61, x, 0.26));
        box(1, 5, 0.26, 1.1, 0, -0.78);
        break;
      case 38:
        box(4, 1.81, 1.39, 1.68);
        cyl(1, 0.47, 1.47, 0.37);
        cyl(3, 0.046, 1.43, 1.21);
        ball(3, 0.33, 0, 1.91);
        both((s) =>
          both((d) => {
            beam(3, 0.054, 0.6 * s, 0, 0.6 * d, 1.43 * s, -1.36, d * 1.43);
            cyl(1, 0.31, 0.17, -1.39, 1.43 * s, d * 1.43);
          }),
        );
        break;
      case 39:
        both((s) =>
          both((d) => {
            box(1, 2, 0.16, 0.17, s * 0.63, 0, d * 0.63).rotation.y = -s * d * 0.785;
            ring(3, 0.89, 0.052, s * 1.28, 0, d * 1.28, true);
            spin(box(2, 1.63, 0.09, 0.18, s * 1.28, 0.06, d * 1.28), "y", s * 3);
          }),
        );
        box(1, 1.13, 0.56, 1.14);
        face(4, 0.31, 0.24, 0, 0, 0.6);
        incline = 0.68;
        break;
      case 40:
        row(5, 0.68, (y, l) => {
          box(0, 2.4, 0.3, 1.83, 0.42 * sin(l * 2), y);
          box(1, 1.92, 0.41, 1.43, 0.3 * sin(l * 2), y - 0.34);
        });
        break;
      case 41:
        box(1, 4.61, 0.17, 0.91, 0, -0.76);
        both((s) =>
          both((z) => {
            box(6, 0.16, 2.66, 0.16, s * 1.36, 0.12, z * 0.51);
            beam(3, 0.038, 0, -0.26, z * 0.51, 1.36 * s, 1.29, z * 0.51, 2.29 * s, -0.66, z * 0.51);
          }),
        );
        break;
      case 42:
        cyl(0, 0.67, 3.69, 0, 0, 0, 0.14);
        row(4, 0.39, (y) => cyl(6, 0.63, 0.15, 0.63 + y));
        cyl(3, 0.047, 1.02, 2.19);
        ball(6, 0.106, 0, 2.74);
        break;
      case 43:
        both((s) => box(0, 3.64, 0.39, 2.51, 0, 1.28 * s));
        grid(4, 3, 0.89, (x, z) => cyl(4, 0.21, 2.21, 0, x, z));
        break;
      case 44:
        row(4, 0.79, (y, l) => {
          box(6, 1.68 - l * 0.22, 0.71, 1.68 - l * 0.22, 0, y);
          add(new T.CylinderGeometry(0.65, 2.14 - l * 0.32, 0.42, 4), 1, 0, y + 0.41, 0);
        });
        cyl(4, 0.095, 0.59, 2);
        break;
      case 45:
        ring(3, 1.72, 0.08);
        both((s) => box(1, 0.14, 2.38, 0.17, s * 0.53, -0.97, 0.17, 0.5 * s));
        row(14, tau / 14, (u) => {
          box(4, 0.03, 3.38, 0.04, 0, 0, 0, u);
          box(2, 0.39, 0.36, 0.37, 1.72 * cos(u), 1.72 * sin(u));
        });
        break;
      case 46:
        box(8, 3.33, 2.24, 2.64);
        box(1, 3.41, 0.32, 2.83, 0, 1.14);
        box(2, 0.92, 1.94, 0.19, -0.89, -0.14, 1.32);
        box(5, 1.36, 1.2, 0.11, 0.67, 0.17, 1.34);
        break;
      case 47:
        incline = 0.78;
        cyl(7, 1.65, 0.08);
        row(6, 0.16, (y, l) => ring(l === 5 ? 2 : 0, 1.35 + 0.12 * l, 0.132, 0, y, 0, true));
        break;
      case 48:
        box(0, 4.24, 0.48, 0.64, 0, 0.87);
        row(3, 1.35, (x) => {
          ring(0, 0.68, 0.145, x, 0.11);
          both((s) => box(0, 0.31, 1.09, 0.34, x + s * 0.67, -0.47));
        });
        break;
      case 49:
        cyl(0, 0.26, 3.13, -0.57, 0, 0, 0.14);
        face(6, 0.23, 0.61, 0, 1);
        row(3, tau / 3, (u) => {
          const blade = box(0, 0.205, 1.68, 0.09, 0, 1, 0.37);
          blade.geometry.translate(0, 0.82, 0);
          blade.rotation.z = u;
          spin(blade, "z", 0.6);
        });
        break;
      case 50:
        feet();
        box(2, 3, 0.69, 2.28, 0, -0.44);
        box(5, 3, 2.07, 0.59, 0, 0.46, -0.92);
        both((s) => box(2, 0.49, 0.98, 2.1, 1.33 * s, 0.03));
        break;
      case 51:
        base();
        beam(3, 0.072, 0, 0.56, 0, -0.68, 1.3, 0, 0.67, 1.34, 0);
        cyl(2, 0.79, 0.84, 1.13, 0.84, 0, 0.33);
        ball(0, 0.31, 0.84, 0.71);
        break;
      case 52:
        both((s) => box(8, 0.15, 3.51, 1.14, 1.54 * s));
        row(4, 1.08, (y) => box(8, 3, 0.11, 1.1, 0, y));
        grid(9, 3, 0.27, (x, z, i) =>
          box(i % 6, 0.22, 0.63 + 0.21 * sin(i), 0.84, x, z * 4 - 0.06),
        );
        break;
      case 53:
        row(3, 0.74, (y, i) => {
          cyl(i + 2, 1.34, 0.27, y + 0.49);
          both((s) => both((d) => cyl(1, 0.077, 1.12, y - 0.15, 0.62 * s, 0.62 * d)));
        });
        break;
      case 54:
        cyl(0, 2, 0.29);
        both((s) => cyl(4, 0.49, 1.05, -0.65, s));
        box(6, 1.42, 0.2, 1, 0, 0.25);
        box(1, 1.34, 0.16, 1, 0.06, 0.43);
        break;
      case 55:
        box(0, 0.91, 0.43, 1, -1, -1.41);
        beam(3, 0.052, -1, -1.2, 0, -1, 1.22, 0, 0.18, 1.91, 0, 1.02, 1.41, 0);
        ball(2, 0.64, 1.02, 1.03, 0, 0.54);
        cyl(0, 0.68, 0.18, 0.92, 1.02);
        break;
      case 56:
        feet();
        box(8, 4.45, 0.27, 2, 0, -0.48);
        box(2, 4.24, 0.58, 1.94, 0, -0.08);
        cyl(0, 0.4, 1.85, 0.54, -1.66).rotation.x = q;
        break;
      case 57:
        feet();
        box(8, 3.91, 0.19, 1.94);
        box(2, 1.38, 0.61, 1.77, 0.92, -0.31);
        face(4, 0.105, 0.21, 0.97, -0.31, 0.94);
        box(0, 1, 0.19, 1.26, -0.9, 0.18);
        break;
      case 58:
        base();
        ring(1, 1.36, 0.069, 0, 0.53);
        face(4, 0.28, 0.51, 0, 0.53);
        row(5, tau / 5, (u) => {
          const blade = ball(2, 0.32, 0, 0.53, 0, 0.59, 0.12);
          blade.geometry.translate(0, 1.1, 0);
          blade.rotation.z = u;
          spin(blade, "z", 1.7);
        });
        break;
      case 59:
        grid(3, 4, 0.78, (x, y, i) => box([2, 5, 0, 4][i % 4], 0.73, 0.74, 0.17, x, y));
        row(4, 0.78, (x) => box(1, 0.07, 3.2, 0.25, x));
        row(5, 0.78, (y) => box(1, 2.4, 0.07, 0.25, 0, y));
        box(0, 2.91, 0.24, 0.84, 0, -1.74);
        break;
      case 60:
        ball(5, 1.29, 0, -0.26, 0, 1.43);
        cyl(2, 0.79, 1, 0.94, 0, 0, 0.53);
        ring(4, 0.54, 0.073, 0, 1.47, 0, true);
        cyl(1, 0.49, 0.04, 1.47);
        break;
      case 61:
        ball(2, 1.28, 0, -0.34, 0, 1.08);
        ring(1, 1, 0.137, 0, 0.71);
        cyl(3, 0.67, 0.2, 0.65);
        ball(1, 0.22, 0, 0.91);
        cyl(3, 0.37, 1.72, 0.21, 1.26, 0, 0.19).rotation.z = -0.91;
        break;
      case 62:
        box(1, 2.7, 0.31, 2.29, 0, -1.29);
        box(2, 2.71, 2.63, 0.9, 0, 0, -0.57);
        box(3, 2.7, 1.29, 2, 0, 0.74);
        face(1, 0.4, 0.26, 0, 0.81, 1.08);
        cyl(0, 0.44, 0.65, -0.78, 0, 0.53);
        box(8, 1.4, 0.14, 0.21, 0.52, -0.09, 0.62);
        break;
      case 63:
        cyl(3, 1.49, 1.72, -0.51, 0, 0, 0.38);
        cyl(5, 0.38, 1.11, 0.79);
        ball(4, 0.45, 0, 1.57);
        ring(4, 1.47, 0.04, 0, -1.32, 0, true);
        break;
      case 64:
        cyl(8, 0.77, 2.29, -0.51, 0, 0, 0.33);
        ball(8, 0.79, 0, 0.99);
        cyl(3, 0.27, 0.16, 1.78);
        cyl(4, 0.75, 0.13, -1.31);
        break;
      case 65:
        cyl(2, 1.41, 1.59);
        cyl(3, 1.49, 0.12, 0.81);
        ball(2, 1.47, 0, 0.91, 0, 0.31);
        ball(1, 0.24, 0, 1.26);
        both((s) => ring(1, 0.41, 0.1, 1.55 * s, 0.4, 0, true));
        break;
      case 66:
        row(6, 0.54, (y, i) => cyl([5, 0, 1, 3, 2, 0][i], 1, 0.52, y));
        box(3, 0.29, 0.23, 0.78, 0, -0.97, 1.21);
        break;
      case 67:
        cyl(6, 1, 1.31, -1.07, 0, 0, 0.79);
        face(1, 0.24, 0.44, 0, -1.13, 0.81);
        cyl(3, 0.73, 2, 0.61, 0, 0, 1.06);
        cyl(1, 1.12, 0.22, 1.72);
        ring(3, 0.63, 0.13, 0.94, 0.61);
        break;
      case 68:
        cyl(1, 0.26, 3.15);
        cyl(4, 0.261, 0.11, 1);
        cyl(4, 0.24, 0.93, 2, 0, 0, 0.01);
        box(4, 0.1, 0.89, 0.1, 0.28, -0.83);
        root.rotation.z = -0.68;
        break;
      case 69:
        cyl(1, 1.01, 1.58, -0.48, 0, 0, 1.62);
        ring(3, 1.54, 0.129, 0, 0.31, 0, true);
        cyl(8, 0.31, 2.71, 1, 0.63).rotation.z = -0.55;
        break;
      case 70:
        ring(4, 1.23, 0.29);
        box(4, 1.63, 0.42, 1.19, 0, 1.31);
        box(1, 1.28, 0.21, 0.98, 0, 1.55);
        break;
      case 71:
        add(new T.OctahedronGeometry(1.79, 0), 2, 0, -0.13, 0);
        cyl(4, 1, 0.25, -1.77);
        ring(3, 1.73, 0.049, 0, -0.13, 0, true);
        break;
      case 72:
        both((s) => {
          ring(4, 0.89, 0.084, 1.01 * s);
          face(5, 0.83, 0.059, s * 1.01);
          box(1, 0.09, 0.13, 2.45, s * 1.85, 0, -1.2);
        });
        box(4, 0.44, 0.12, 0.09);
        break;
      case 73:
        cyl(0, 1.99, 0.16, -0.49);
        cyl(2, 1.21, 1.32, 0.17, 0, 0, 0.91);
        cyl(1, 1.2, 0.34, -0.21, 0, 0, 1.11);
        break;
      case 74:
        box(8, 3.33, 2.29, 1.22);
        box(2, 3.32, 1.13, 0.22, 0, 0.59, 0.62);
        box(4, 0.42, 0.55, 0.26, 0, 0.04, 0.79);
        ring(8, 0.79, 0.13, 0, 1.22);
        break;
      case 75:
        box(0, 3.69, 0.47, 1.64, 0, -0.48);
        ball(2, 1.79, 0, -0.09, 0, 0.52, 0.79);
        box(5, 1.24, 0.74, 1.46, -1, 0.22);
        row(5, 0.198, (x) => box(0, 0.123, 0.08, 1.24, x, 0.43 - x * 0.39));
        break;
      case 76:
        box(1, 1.47, 4.11, 0.46);
        face(3, 1.23, 0.73);
        face(5, 1.11, 0.86);
        row(12, tau / 12, (u) => box(0, 0.05, 0.19, 0.059, -0.93 * sin(u), 0.93 * cos(u), 0.45, u));
        spin(box(6, 0.064, 1.68, 0.061, 0, 0, 0.52), "z", -0.42);
        break;
      case 77:
        box(3, 2.39, 2.74, 1.51);
        box(2, 2, 1.87, 0.15, 0, -0.17, 0.78);
        cyl(4, 0.36, 0.49, 1.41);
        box(1, 1.34, 0.78, 0.88, 0, 1.95);
        break;
      case 78:
        box(8, 3.73, 2.42, 1.98);
        both((s) => box(4, 0.29, 2.47, 2.04, 1.09 * s));
        box(1, 3.82, 0.08, 2, 0.0, 0.35);
        box(4, 0.48, 0.54, 0.21, 0, 0.16, 1);
        break;
      case 79:
        both((s) => cyl(8, 1.18, 0.26, 1.37 * s));
        row(26, 0.094, (y, i) => ring(i % 4 ? 2 : 5, 0.97, 0.059, 0, y, 0, true));
        break;
      case 80:
        cyl(1, 1.15, 0.39, -1.36);
        cyl(0, 0.97, 2, -0.22, 0, 0, 0.56);
        cyl(0, 0.97, 0.42, 0.91);
        row(
          8,
          PI / 4,
          (u) => (box(0, 0.39, 0.51, 0.34, 0.77 * sin(u), 1.29, 0.77 * cos(u)).rotation.y = u),
        );
        break;
      case 81:
        box(0, 2.61, 2.61, 2.61);
        grid(2, 2, 1.39, (x, y) => face(1, 0.21, 0.09, x, y, 1.3));
        cyl(6, 0.32, 0.12, 1.27);
        both((s) =>
          grid(2, 3, 0.73, (z, y) => (face(1, 0.19, 0.09, 1.31 * s, y, z).rotation.y = q)),
        );
        break;
      case 82:
        row(3, 0.83, (z, i) =>
          row(i + 1, 0.9, (x) => {
            ball(0, 0.41, x, 0, z, 1);
            ball(0, 0.245, x, 0.83, z, 0.55);
            cyl(6, 0.23, 0.13, 0.65, x, z);
          }),
        );
        ball(1, 0.69, 0.91, -0.4, 1.93);
        break;
      case 83:
        incline = 0.91;
        box(5, 3, 0.41, 4.33);
        both((s) => {
          box(1, 0.13, 0.35, 4.3, 1.47 * s, 0.34);
          box(2, 1.22, 0.26, 0.26, s * 0.75, 0.39, 1.44, 0.38 * s);
          cyl(6, 0.39, 0.19, 0.34, 0.73 * s, -1);
        });
        ball(3, 0.19, 0, 0.44);
        break;
      case 84:
        cyl(8, 1.57, 0.23, -1.52);
        cyl(8, 0.14, 3.41);
        row(6, 0.48, (y, i) => ring(i, 0.99 - 0.124 * i, 0.27, 0, y, 0, true));
        ball(6, 0.31, 0, 1.71);
        break;
      case 85:
        both((s) => {
          box(2, 3.5, 0.62, 0.61, 0, s * 0.49);
          box(7, 0.62, 0.62, 3.5, 0.81 * s, 0, 0);
          box(8, 0.63, 3.52, 0.6, 0, 0, s * 0.71);
        });
        break;
      case 86:
        incline = 0.72;
        box(7, 4, 0.32, 2.41);
        row(6, 0.58, (x, i) => {
          box(3, 0.06, 0.08, 3.51, x, 0.62);
          row(3, 0.71, (z) => box(i % 2 ? 6 : 2, 0.27, 0.84, 0.21, x, 0.62, z));
        });
        break;
      case 87:
        row(4, 0.87, (y, i) =>
          row(4 - i, 0.79, (x) => {
            cyl(i % 2 ? 6 : 3, 0.37, 0.83, y, x);
            cyl(0, 0.38, 0.24, y, x);
          }),
        );
        ball(2, 0.48, 0.45, -1.18, 1);
        break;
      case 88:
        incline = 0.89;
        box(7, 4, 0.2, 3.54);
        both((s) => {
          ring(1, 1.42 + 0.22 * s, 0.19, 0, 0.16, 0, true);
          box(s === 1 ? 6 : 2, 0.71, 0.32, 0.33, 0, 0.43, s * 1.45);
        });
        break;
      case 89:
        box(2, 4.71, 0.21, 0.93, 0, 0, 0, 0.31);
        cyl(1, 0.77, 0.91, -0.61, 0, 0, 0.14);
        both((s) => box(6, 0.83, 0.27, 0.96, 1.78 * s, 0.54 * s, 0, 0.31));
        break;
      case 90:
        box(1, 2, 0.32, 2, 0, -1.5);
        box(0, 0.44, 3, 0.41, -0.66);
        box(3, 1.99, 0.14, 1, 0, -0.39);
        cyl(1, 0.36, 1.73, 0.99, 0.19).rotation.z = -0.32;
        face(4, 0.36, 0.57, -0.61, 0.52);
        break;
      case 91:
        row(3, tau / 3, (u) => beam(3, 0.09, 0, 0.33, 0, 1.49 * cos(u), -1.82, 1.49 * sin(u)));
        cyl(0, 0.61, 3.63, 0.94).rotation.z = -0.96;
        ball(5, 0.59, 1.42, 1.94);
        break;
      case 92:
        ball(6, 0.54);
        row(3, tau / 3, (u) => {
          const o = ring(3, 1.72, 0.045);
          o.rotation.set(0.99, 0, u, "ZXY");
          ball(2, 0.23, 1.72 * cos(u), 1.72 * sin(u));
        });
        break;
      case 93:
        face(4, 1.66, 0.42);
        face(0, 1.49, 0.44);
        row(32, tau / 32, (u) => box(1, 0.03, 0.18, 0.14, 1.31 * sin(-u), 1.31 * cos(u), 0.23, u));
        box(6, 0.12, 2.23, 0.16, 0, 0, 0.33, -0.59);
        ring(4, 0.36, 0.072, 0, 1.92);
        break;
      case 94:
        base();
        row(3, tau / 3, (u) => {
          box(3, 1.83, 0.06, 0.06, 0.89 * cos(u), 0.55, 0.89 * sin(u)).rotation.y = -u;
          ball(2, 0.42, 1.75 * cos(u), 0.55, 1.75 * sin(u));
        });
        break;
      case 95:
        box(1, 3.6, 1.14, 2.7, 0, -0.59);
        grid(4, 3, 0.81, (x, z) => {
          cyl(7, 0.35, 1.93, 0, x, z);
          cyl(3, 0.168, 0.13, 1, x, z);
        });
        break;
      case 96:
        add(new T.CylinderGeometry(1.37, 1.37, 1.22, 3), 3, 0, 0, 0).rotation.x = q;
        box(0, 2, 0.1, 0.1, -1.69);
        row(6, 0.21, (u, i) => box([6, 4, 2, 7, 5, 8][i], 2.4, 0.089, 0.094, 1.5, u, 0, u * 0.54));
        break;
      case 97:
        ring(2, 1.46, 0.29, 0, 0, 0, true);
        row(18, tau / 18, (u) => {
          ring(4, 0.58, 0.095, 1.46 * cos(u), 0, 1.46 * sin(u)).rotation.y = q - u;
        });
        incline = 0.68;
        break;
      default:
        if (j === 8) {
          box(8, 4.1, 0.19, 1.13, 0, -1.49);
          box(8, 4, 0.13, 1, 0, -0.22);
          row(6, 0.61, (x, i) => {
            cyl(i + 2, 0.251, 2.12, -0.32, x);
            cyl(3, 0.251, 0.69, 1.06, x);
            cyl(1, 0.29, 0.22, 1.51, x);
          });
        } else {
          box(0, 2.48, 1.64, 1.64, 0, 1);
          box(1, 2.14, 1.12, 0.31, 0, 1, 0.79);
          box(5, 1.63, 1.38, 1.12, 0, -0.61);
          both((s) => {
            ball(2, 0.23, s * 0.51, 1, 0.98);
            ball(3, 0.39, 1.22 * s, -0.41);
            box(1, 0.64, 0.51, 1.06, 0.57 * s, -1.63);
          });
        }
    }
    const bounds = new T.Box3().setFromObject(root),
      centre = bounds.getCenter(new T.Vector3()),
      size = bounds.getSize(new T.Vector3());
    root.position.copy(centre).negate();
    pivot.scale.setScalar(3.6 / Math.max(size.x, size.y, size.z, size.length() * 0.72));
    for (const o of parts) o.userData.start = o.position.clone();
  }
  const looks = [
    null,
    new T.MeshBasicMaterial({ wireframe: true, color: "#344859" }),
    new T.MeshStandardMaterial({ metalness: 0.96, roughness: 0.22, color: "#ffbf78" }),
    new T.MeshStandardMaterial({ roughness: 0.17, color: "#fff8e3" }),
  ];
  function draw({ w, h, site, t, p, level, x, y, finish = 0 }: Frame) {
    if (w !== canvas.width || h !== canvas.height) gpu.setSize(w, h, false);
    if (site.id !== current) {
      pivot.rotation.set(0, 0, 0);
      pivot.scale.setScalar(1);
      root.position.set(0, 0, 0);
      root.rotation.set(0, 0, 0);
      pivot.updateMatrixWorld(true);
      incline = 0.27;
      build(site);
    }
    const u = t + p * 0.7,
      shift = (level - 0.5) * 0.46 + 0.062 * (1 - cos(p * 1.2));
    pivot.rotation.set(
      incline + 0.12 * sin(u * 0.44) + 0.55 * y + 0.21 * sin(p * 0.7),
      -0.49 + 0.19 * sin(0.55 * t) + 0.88 * x + p * 0.82 + 0.35 * level,
      0.035 * sin(u),
    );
    for (const o of parts) o.position.copy(o.userData.start).multiplyScalar(1 + shift);
    for (const motor of motors) motor(u);
    scene.overrideMaterial = looks[finish];
    gpu.render(scene, camera);
  }
  return {
    draw,
    dispose() {
      clear();
      looks.forEach((o) => o?.dispose());
      mat.forEach((m) => m.dispose());
      env.dispose();
      gpu.dispose();
      gpu.forceContextLoss();
    },
  };
}
