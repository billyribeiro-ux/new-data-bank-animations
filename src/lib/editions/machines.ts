import * as T from "three";
import { RoomEnvironment } from "three/addons/environments/RoomEnvironment.js";
import { RoundedBoxGeometry } from "three/addons/geometries/RoundedBoxGeometry.js";
import type { Renderer, Sample } from "./catalog";

const { sin, cos, PI } = Math,
  turn = PI * 2;
type Motor = (time: number, setting: number, phase: number) => void;

export function volume(canvas: HTMLCanvasElement): Renderer {
  const gpu = new T.WebGLRenderer({ canvas, antialias: true, preserveDrawingBuffer: true });
  const camera = new T.PerspectiveCamera(36, 1, 0.1, 40),
    scene = new T.Scene();
  camera.position.z = 8;
  gpu.toneMapping = T.ACESFilmicToneMapping;
  gpu.toneMappingExposure = 1.15;
  const room = new RoomEnvironment(),
    pm = new T.PMREMGenerator(gpu),
    env = pm.fromScene(room, 0.04);
  scene.environment = env.texture;
  scene.environmentIntensity = 0.81;
  pm.dispose();
  room.dispose();
  function lamp(x: number, y: number, z: number, color: number, power: number) {
    const l = new T.DirectionalLight(color, power);
    l.position.set(x, y, z);
    scene.add(l);
  }
  lamp(-3, 6, 4, 0xffead7, 2.75);
  lamp(4, 2, -4, 0xcadfff, 4.6);
  lamp(-3, -2, -3, 0xffbea3, 1.3);
  const materials = Array.from(
    { length: 7 },
    (_, i) =>
      new T.MeshStandardMaterial({
        metalness: i > 4 ? 0.94 : i === 3 ? 0.7 : 0.27,
        roughness: i === 6 ? 0.16 : i === 4 ? 0.52 : 0.28,
      }),
  );
  const bg = document.createElement("canvas");
  bg.width = bg.height = 768;
  const ctx = bg.getContext("2d")!,
    texture = new T.CanvasTexture(bg);
  texture.colorSpace = T.SRGBColorSpace;
  scene.background = texture;
  let bgKey = "";
  function studio(colors: string[], x: number, y: number, a: number) {
    const key = [colors[2], x, y, a].join();
    if (key === bgKey) return;
    bgKey = key;
    const w = 768;
    ctx.setTransform(1 / a, 0, 0, 1, x * w, y * w);
    const fill = ctx.createRadialGradient(0, -110, 10, 0, -100, 850);
    fill.addColorStop(0, colors[1]);
    fill.addColorStop(0.38, colors[3]);
    fill.addColorStop(0.95, colors[4]);
    ctx.fillStyle = fill;
    ctx.fillRect(-w * a, -w, w * a * 2, 2 * w);
    ctx.save();
    ctx.translate(0, 278);
    ctx.scale(1, 0.145);
    const shadow = ctx.createRadialGradient(0, 0, 0, 0, 0, 255);
    shadow.addColorStop(0, "#040414b0");
    shadow.addColorStop(1, "#08071e00");
    ctx.fillStyle = shadow;
    ctx.fillRect(-260, -260, 520, 520);
    ctx.restore();
    texture.needsUpdate = true;
  }
  const root = new T.Group();
  scene.add(root);
  const geometry = new Map<string, T.BufferGeometry>();
  const motors: Motor[] = [];
  let subject = -1;
  function clear() {
    root.clear();
    motors.length = 0;
    for (const g of geometry.values()) g.dispose();
    geometry.clear();
  }
  function group(parent: T.Object3D, x = 0, y = 0, z = 0) {
    const node = new T.Group();
    parent.add(node);
    node.position.set(x, y, z);
    return node;
  }
  function part(
    parent: T.Object3D,
    color: number,
    key: string,
    shape: () => T.BufferGeometry,
    x: number,
    y: number,
    z: number,
  ) {
    let geo = geometry.get(key);
    if (!geo) {
      geo = shape();
      geometry.set(key, geo);
    }
    const m = new T.Mesh(geo, materials[color]);
    m.position.set(x, y, z);
    parent.add(m);
    return m;
  }
  function orb(p: T.Object3D, c: number, r: number, x = 0, y = 0, z = 0) {
    const m = part(p, c, "sphere", () => new T.SphereGeometry(1, 36, 24), x, y, z);
    m.scale.setScalar(r);
    return m;
  }
  function box(p: T.Object3D, c: number, w: number, h: number, d: number, x = 0, y = 0, z = 0) {
    return part(
      p,
      c,
      "box" + [w, h, d],
      () => new RoundedBoxGeometry(w, h, d, 2, Math.min(0.052, w * 0.22, h * 0.22, d * 0.22)),
      x,
      y,
      z,
    );
  }
  function rod(p: T.Object3D, c: number, r: number, h: number, x = 0, y = 0, z = 0) {
    const m = part(p, c, "rod", () => new T.CylinderGeometry(1, 1, 1, 48), x, y, z);
    m.scale.set(r, h, r);
    return m;
  }
  function ring(p: T.Object3D, c: number, r: number, d: number, x = 0, y = 0, z = 0) {
    return part(p, c, "ring" + [r, d], () => new T.TorusGeometry(r, d, 12, 96), x, y, z);
  }
  function radial(p: T.Object3D, n: number, add: (q: T.Group, i: number) => void) {
    for (let i = 0; i < n; i++) {
      const q = group(p);
      q.rotation.z = (i * turn) / n;
      add(q, i);
    }
  }
  function make(k: number) {
    clear();
    subject = k;
    if (k === 0) {
      let center = root;
      for (let i = 0; i < 3; i++) {
        const r = 1.7 - i * 0.39,
          axis = group(center);
        ring(axis, [5, 2, 0][i], r, 0.107);
        ring(axis, 6, r - 0.12, 0.026);
        for (const s of [-1, 1]) {
          rod(axis, 6, 0.105, 0.33, 0, s * (r - 0.19));
          orb(axis, 2, 0.123, 0, s * r);
        }
        radial(axis, 32, (q, j) => box(q, 4, j % 4 ? 0.015 : 0.04, 0.096, 0.035, 0, r, 0.099));
        motors.push((t, v) => {
          axis.rotation.y =
            (i === 0 ? -0.54 : 1.23) + v * (i + 1) * 0.61 + sin(t * 0.55 + i) * 0.49;
          axis.rotation.x = i === 1 ? 1.35 : 0.3;
        });
        center = axis;
      }
      orb(center, 6, 0.6);
      ring(center, 2, 0.64, 0.024);
    } else if (k === 1) {
      rod(root, 5, 0.27, 3.4);
      rod(root, 4, 1.22, 0.16, 0, -1.72);
      for (let i = 0; i < 13; i++) {
        const floor = group(root, 0, (i - 6) * 0.25);
        box(floor, i % 4 === 0 ? 2 : 0, 1.94, 0.115, 1.52);
        box(floor, 3, 1.7, 0.136, 1.27, 0, -0.126);
        for (const x of [-0.67, -0.34, 0, 0.34, 0.67]) box(floor, 5, 0.022, 0.14, 1.32, x, -0.125);
        motors.push((t, v) => {
          floor.rotation.y = (i - 6) * (0.02 + 0.29 * v) + t * 0.15;
        });
      }
    } else if (k === 2 || k === 5) {
      const blades = group(root),
        iris = k === 2;
      ring(root, 5, 1.69, 0.155);
      ring(root, 4, 1.52, 0.052, 0, 0, 0.1);
      ring(root, 6, 1.78, 0.025, 0, 0, 0.14);
      ring(root, 2, 1.68, 0.15, 0, 0, -0.27);
      radial(root, 48, (q, j) => box(q, 4, 0.018, j % 4 ? 0.058 : 0.14, 0.015, 0, 1.69, 0.154));
      if (iris) {
        rod(root, 4, 1.6, 0.14, 0, 0, -0.32).rotation.x = PI / 2;
        orb(root, 1, 0.62, 0, 0, -0.29).scale.z = 0.21;
      } else {
        rod(root, 4, 0.5, 0.68).rotation.x = PI / 2;
        orb(root, 6, 0.422, 0, 0, 0.26);
        ring(root, 2, 0.412, 0.032, 0, 0, 0.38);
      }
      radial(blades, iris ? 12 : 16, (q, i) => {
        if (iris) {
          const pivot = group(q, 0, 1.49);
          const leaf = box(pivot, i % 2 ? 2 : 3, 0.69, 1.57, 0.052, 0.18, -0.74);
          leaf.rotation.x = 0.104;
          box(pivot, 5, 0.026, 1.46, 0.066, -0.151, -0.74).rotation.x = 0.104;
          orb(pivot, 6, 0.08, 0, 0, 0.061);
          motors.push((t, v) => {
            pivot.rotation.z = 0.03 + v * 0.91 + 0.052 * sin(t * 1.5);
          });
        } else {
          const pivot = group(q, 0, 0.9);
          box(pivot, i % 4 ? 1 : 2, 0.48, 1.2, 0.071);
          box(pivot, 5, 0.034, 1.12, 0.09, -0.195);
          motors.push((_, v) => {
            pivot.rotation.y = 0.23 + v * 1.15;
            pivot.rotation.z = 0.29;
          });
        }
      });
      motors.push((t) => {
        blades.rotation.z = t * (iris ? 0.09 : 0.61);
      });
    } else if (k === 3) {
      box(root, 4, 3.3, 0.22, 1.38, 0, -1.25);
      box(root, 5, 3.18, 0.06, 1.28, 0, -1.11);
      for (const s of [-1, 1]) {
        for (const side of [-1, 1]) rod(root, 5, 0.066, 2.37, side * 1.42, 0.07, s * 0.51);
        box(root, 2, 3.04, 0.16, 0.17, 0, 1.24, s * 0.51);
      }
      for (let i = -2; i <= 2; i++) {
        const p = group(root, i * 0.54, 1.24);
        for (const side of [-1, 1])
          rod(p, 0, 0.011, 1.82, 0, -0.87, 0.25 * side).rotation.x = -side * 0.28;
        orb(p, i === 0 ? 2 : 6, 0.27, 0, -1.74);
        if (Math.abs(i) === 2)
          motors.push((t, v) => {
            const side = i / 2;
            p.rotation.z = side * Math.max(0, side * cos(t * 2.4)) * (0.15 + 0.67 * v);
          });
      }
    } else if (k === 4) {
      orb(root, 5, 0.48);
      ring(root, 6, 0.51, 0.054).rotation.x = PI / 2;
      for (let layer = 0; layer < 2; layer++) {
        const crown = group(root);
        crown.rotation.x = PI / 2;
        radial(crown, 12, (q, i) => {
          const pivot = group(q, 0, 0.28 + layer * 0.12, -layer * 0.22);
          const leaf = orb(pivot, layer ? (i % 2 ? 2 : 3) : i % 2 ? 1 : 0, 1, 0, 0.71);
          leaf.scale.set(0.315, layer ? 0.79 : 0.69, 0.092);
          box(pivot, 5, 0.018, 1.12, 0.04, 0, 0.66, -0.081);
          motors.push((t, v) => {
            pivot.rotation.x = -1.34 + v * 1.12 + layer * 0.45 + 0.092 * sin(t + i * 0.5);
          });
        });
        motors.push((t) => {
          crown.rotation.z = t * 0.18 + layer * 0.26;
        });
      }
    } else if (k === 6) {
      for (let i = -10; i <= 10; i++) {
        const rung = group(root, 0, i * 0.161);
        rod(rung, 5, 0.034, 1.7).rotation.z = PI / 2;
        for (const s of [-1, 1]) {
          orb(rung, s === 1 ? 2 : 0, 0.154, s * 0.85);
          orb(rung, 6, 0.068, s * 0.65);
        }
        motors.push((t, v) => {
          rung.rotation.y = i * (0.124 + 0.32 * v) + 0.52 * t;
        });
      }
      root.rotation.z = 0.29;
    } else if (k === 7) {
      for (let i = -1; i <= 1; i++) {
        const layer = group(root);
        for (let j = -1; j <= 1; j++)
          for (let l = -1; l <= 1; l++) {
            const piece = group(layer);
            box(piece, [0, 2, 3][(i + j + l + 6) % 3], 0.733, 0.733, 0.733);
            for (const side of [-1, 1]) {
              rod(piece, 5, 0.167, 0.025, 0, 0, side * 0.37).rotation.x = PI / 2;
              ring(piece, 4, 0.15, 0.015, 0, 0, side * 0.384);
            }
            motors.push((_, v) =>
              piece.position.set(j * (0.75 + 0.39 * v), 0, l * (0.75 + 0.39 * v)),
            );
          }
        motors.push((t, v) => {
          layer.position.y = i * (0.75 + 0.39 * v);
          layer.rotation.y = 0.39 * t + i * sin(t) * v * 0.48;
        });
      }
    } else if (k === 8) {
      box(root, 4, 3.5, 0.17, 1.29, 0, -1.44);
      for (let j = -1; j <= 1; j++)
        for (let i = -8; i <= 8; i++) {
          const p = group(root, i * 0.19, 0, j * 0.39);
          rod(p, 5, 0.034, 1.67);
          orb(p, [0, 2, 1][j + 1], 0.12, 0, 0.86);
          rod(p, 6, 0.061, 0.18, 0, 0.72);
          rod(root, 3, 0.07, 1.41, i * 0.19, -0.72, j * 0.39);
          motors.push((t, v) => {
            p.position.y = (0.15 + 0.63 * v) * sin(t * 1.77 + i * 0.47 + j * 0.68) - 0.32;
          });
        }
    } else if (k === 9) {
      box(root, 3, 3.56, 0.2, 2.05, 0, -1.23);
      box(root, 6, 3.44, 0.06, 1.95, 0, -1.105);
      for (let i = -8; i <= 8; i++) {
        const rib = group(root, i * 0.186, -1.08);
        rod(rib, 5, 0.075, 0.59);
        for (const s of [-1, 1]) {
          const p = group(rib, 0, 0.56);
          box(p, i % 3 === 0 ? 2 : 0, 0.14, 1.91, 0.11, 0, 0.92);
          box(p, 5, 0.146, 0.055, 0.125, 0, 1.77);
          motors.push((t, v) => {
            p.rotation.x =
              s * (0.06 + v * (0.47 + 0.64 * cos(i * 0.21)) + 0.043 * sin(i * 0.35 + t));
          });
        }
      }
    } else if (k === 10) {
      orb(root, 5, 0.57);
      for (let i = 0; i < 4; i++) {
        const track = group(root);
        track.rotation.x = 0.83 + i * 0.26;
        track.rotation.y = i * 0.45;
        ring(track, 6, 0.82 + i * 0.314, 0.015);
        const moon = orb(track, [2, 0, 3, 1][i], 0.134 + i * 0.033, 0, 0.82 + i * 0.314);
        if (i === 2) ring(moon, 5, 0.293, 0.028).rotation.x = 0.78;
        motors.push((t, v) => {
          track.scale.setScalar(0.8 + 0.41 * v);
          track.rotation.z = (t + 2) * (1.22 - 0.24 * i) + i * 1.1;
        });
      }
    } else {
      rod(root, 4, 0.99, 0.27, 0, -1.64);
      rod(root, 5, 0.89, 0.098, 0, -1.46);
      rod(root, 2, 0.55, 0.34, 0, -1.29);
      let link = group(root, 0, -1.08);
      for (let i = 0; i < 3; i++) {
        const joint = link,
          h = 1.25 - i * 0.19;
        rod(joint, 4, 0.315, 0.65).rotation.x = PI / 2;
        rod(joint, 5, 0.239, 0.69).rotation.x = PI / 2;
        rod(joint, 6, 0.125, 0.713).rotation.x = PI / 2;
        box(joint, i === 1 ? 0 : 2, 0.4, h, 0.48, 0, h / 2);
        for (const s of [-1, 1]) box(joint, 3, 0.06, h * 0.64, 0.08, s * 0.216, h / 2);
        motors.push((t, v) => {
          joint.rotation.z = [0.68, -0.87 - 1.14 * v, 0.34 + v * 1.64][i] + 0.12 * sin(t + i);
        });
        link = group(joint, 0, h);
      }
      orb(link, 1, 0.268);
      ring(link, 5, 0.31, 0.047).rotation.x = 1.1;
    }
  }
  let palette = -1;
  function draw(w: number, h: number, s: Sample) {
    const { world, position: p, entry: e, pan, tilt, time, level } = s;
    if (canvas.width !== w || canvas.height !== h) gpu.setSize(w, h, false);
    if (world !== subject) {
      root.rotation.set(0, 0, 0);
      make(world);
    }
    const colors = e.palette.colors;
    if (palette !== e.ink) {
      palette = e.ink;
      [...colors, "#f3bc76", "#c4d0df"].forEach((color, i) => materials[i].color.set(color));
    }
    const a = w / h,
      card = s.card,
      mobile = a < 1;
    const x = card ? 0.5 : mobile ? 0.5 : 0.7,
      y = card ? 0.48 : mobile ? 0.34 : 0.48;
    studio(colors, x, y, a);
    camera.aspect = a;
    camera.updateProjectionMatrix();
    camera.projectionMatrix.elements[8] = 1 - 2 * x;
    camera.projectionMatrix.elements[9] = 2 * y - 1;
    camera.projectionMatrixInverse.copy(camera.projectionMatrix).invert();
    const phase = time + e.seed * 3.4,
      face = world === 2 || world === 5;
    root.rotation.y =
      (face ? -0.22 : -0.47) +
      sin(phase * 0.34) * 0.22 +
      pan * 0.44 +
      p * (face ? 0.35 : 0.92) +
      e.seed * 0.26;
    root.rotation.x = (world === 4 ? 0.89 : face ? 0.09 : 0.32) + tilt * 0.3 + sin(p * 1.52) * 0.28;
    root.scale.setScalar(
      (card ? 1 : mobile ? Math.min(0.61, a * 0.98) : Math.min(a * 0.62, 1)) *
        (1 + 0.1 * sin(p * 2.05)),
    );
    for (const motor of motors) motor(phase, level, p);
    gpu.render(scene, camera);
  }
  return {
    draw,
    dispose() {
      clear();
      materials.forEach((m) => m.dispose());
      texture.dispose();
      env.dispose();
      gpu.dispose();
      gpu.forceContextLoss();
    },
  };
}
