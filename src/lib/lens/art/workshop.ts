import * as T from "three";
import { RoundedBoxGeometry } from "three/addons/geometries/RoundedBoxGeometry.js";
import { mergeGeometries } from "three/addons/utils/BufferGeometryUtils.js";
import { finishIds, vertexShader, fragmentShader } from "./finish";
import type { Site, Frame } from "./camera";

export const tau = 2 * Math.PI,
  q = tau / 4;
export const { sin, cos, PI, abs } = Math;
export const zAxis = new T.Vector3(0, 0, 1);
export type Pose = Frame & { u: number; beat: number; spin: number };
type Motor = (f: Pose) => void;
type MeshColor = number | T.Material;
export function random(seed: number) {
  let x = (seed + 1) * 10783;
  return () => {
    x = (Math.imul(1664525, x) + 1013904223) | 0;
    return (x >>> 0) / 4294967296;
  };
}
export const rgb = (c: string) => new T.Color(c).convertLinearToSRGB();
export function workshop(scene: T.Scene, site: Site) {
  const { variant: v, colors } = site;
  const rand = random(site.id);
  const root = new T.Group();
  scene.add(root);
  const paints: T.Material[] = [],
    maps: T.Texture[] = [],
    motors: Motor[] = [];
  const time = { value: 0 };
  const indices = finishIds(site);
  const [dark, light, key, alt, third] = colors.map(rgb);
  const pigments = [
    dark,
    light,
    key,
    alt,
    third,
    new T.Color(0.61, 0.63, 0.65),
    new T.Color(0.09, 0.087, 0.096),
    new T.Color(0.4, 0.46, 0.54),
    key,
    light,
    third,
  ];
  for (let i = 0; i < pigments.length; i++) {
    const paint = new T.ShaderMaterial({
      side: T.DoubleSide,
      vertexShader,
      fragmentShader,
      uniforms: {
        t: time,
        base: { value: pigments[i] },
        key: { value: key },
        alt: { value: alt },
        sheen: { value: [0.03, 0.18, 0.42, 0.3, 0.23, 0.82, 0.08, 0.96, 2, 2, 2][i] },
        ...Object.fromEntries(indices.map((x, j) => ["mode" + j, { value: x }])),
      },
    });
    paints.push(paint);
  }
  function cluster(parent: T.Group = root, x = 0, y = 0, z = 0) {
    const g = new T.Group();
    g.position.set(x, y, z);
    parent.add(g);
    return g;
  }
  function part(
    parent: T.Group,
    geo: T.BufferGeometry,
    color: MeshColor,
    x = 0,
    y = 0,
    z = 0,
    rx = 0,
    ry = 0,
    rz = 0,
  ) {
    const obj = new T.Mesh(geo, typeof color === "number" ? paints[color] : color);
    obj.position.set(x, y, z);
    obj.rotation.set(rx, ry, rz);
    parent.add(obj);
    return obj;
  }
  function ball(g: T.Group, r: number, col: MeshColor, x = 0, y = 0, z = 0) {
    const n = r < 0.12 ? 10 : r < 0.45 ? 22 : 52;
    return part(g, new T.SphereGeometry(r, n, n / 2), col, x, y, z);
  }
  function ring(
    g: T.Group,
    r: number,
    d: number,
    col: MeshColor,
    x = 0,
    y = 0,
    z = 0,
    rx = 0,
    ry = 0,
    rz = 0,
    angle = tau,
  ) {
    return part(
      g,
      new T.TorusGeometry(
        r,
        d,
        d < 0.05 ? 6 : 14,
        Math.max(12, Math.round(((r < 0.25 ? 32 : 96) * angle) / tau)),
        angle,
      ),
      col,
      x,
      y,
      z,
      rx,
      ry,
      rz,
    );
  }
  function box(
    g: T.Group,
    w: number,
    h: number,
    d: number,
    col: MeshColor,
    x = 0,
    y = 0,
    z = 0,
    rx = 0,
    ry = 0,
    rz = 0,
    r = 0,
  ) {
    return part(
      g,
      r ? new RoundedBoxGeometry(w, h, d, 2, r) : new T.BoxGeometry(w, h, d),
      col,
      x,
      y,
      z,
      rx,
      ry,
      rz,
    );
  }
  function drum(
    g: T.Group,
    r: number,
    d: number,
    col: MeshColor,
    x = 0,
    y = 0,
    z = 0,
    rx = q,
    ry = 0,
    rz = 0,
    sides = 0,
    top = r,
  ) {
    return part(
      g,
      new T.CylinderGeometry(top, r, d, sides || (r < 0.1 ? 12 : r < 0.4 ? 32 : 80)),
      col,
      x,
      y,
      z,
      rx,
      ry,
      rz,
    );
  }
  function cable(g: T.Group, points: number[][], r: number, col: MeshColor) {
    const path = new T.CatmullRomCurve3(points.map(([x, y, z]) => new T.Vector3(x, y, z)));
    return part(g, new T.TubeGeometry(path, Math.min(100, points.length * 4), r, 6, false), col);
  }
  function dial(
    g: T.Group,
    n: number,
    r: number,
    width: number,
    len: number,
    col: number,
    z = 0,
    offset = 0,
  ) {
    for (let i = 0; i < n; i++) {
      const a = offset + (tau * i) / n;
      box(g, width, len, width, col, r * sin(a), r * cos(a), z, 0, 0, -a);
    }
  }
  function bitmap(w: number, h: number, generate: (ctx: CanvasRenderingContext2D) => void) {
    const cv = document.createElement("canvas");
    cv.width = w;
    cv.height = h;
    const c = cv.getContext("2d")!;
    generate(c);
    const map = new T.CanvasTexture(cv);
    map.colorSpace = T.SRGBColorSpace;
    maps.push(map);
    const m = new T.MeshBasicMaterial({
      map,
      side: T.DoubleSide,
      alphaTest: 0.08,
      transparent: true,
    });
    paints.push(m);
    return { c, m, map };
  }
  function label(
    g: T.Group,
    text: string,
    size: number,
    col: number,
    x: number,
    y: number,
    z: number,
  ) {
    const { m } = bitmap(768, 128, (c) => {
      c.textAlign = "center";
      c.textBaseline = "middle";
      c.font = "bold 92px monospace";
      c.fillStyle = colors[col];
      c.fillText(text, 384, 68, 754);
    });
    return part(g, new T.PlaneGeometry(size * 6, size), m, x, y, z);
  }
  function motor(fn: Motor) {
    motors.push(fn);
  }
  // Objects animated together share draw calls. Moving child groups remain independent.
  function bake(g: T.Group) {
    const batches = new Map<T.Material, T.Mesh<T.BufferGeometry, T.Material>[]>();
    for (const child of g.children) {
      if (child instanceof T.Group) bake(child);
      if (
        !(child instanceof T.Mesh) ||
        !paints.includes(child.material) ||
        child.material.transparent
      )
        continue;
      if (!batches.has(child.material)) batches.set(child.material, []);
      batches.get(child.material)!.push(child);
    }
    for (const [mat, list] of batches) {
      if (list.length < 2) continue;
      const indexed = list.every((o) => o.geometry.index);
      const geometries = list.map((o) => {
        o.updateMatrix();
        const geo = o.geometry.applyMatrix4(o.matrix);
        if (!indexed && geo.index) {
          const tmp = geo.toNonIndexed();
          geo.dispose();
          return tmp;
        }
        return geo;
      });
      const mesh = mergeGeometries(geometries);
      for (const geo of geometries) geo.dispose();
      g.remove(...list);
      g.add(new T.Mesh(mesh, mat));
    }
  }
  function render(f: Frame) {
    const t = f.quiet ? 0 : f.t,
      u = f.p * 0.67 + t * 0.41 + v * 0.32;
    time.value = u;
    const pose = {
      ...f,
      t,
      u,
      beat: 0.5 + 0.5 * sin(f.p * 1.17 + t * 0.4),
      spin: f.p * 0.49 + t * 0.18,
    };
    for (const move of motors) move(pose);
  }
  function dispose() {
    for (const map of maps) map.dispose();
    for (const paint of paints) paint.dispose();
    scene.traverse((child) => {
      if (child instanceof T.Mesh || child instanceof T.Points || child instanceof T.Line) {
        child.geometry.dispose();
        if (!paints.includes(child.material)) child.material.dispose();
      }
    });
    scene.clear();
  }
  return {
    root,
    site,
    rand,
    colors,
    v,
    part,
    ball,
    ring,
    box,
    drum,
    cable,
    dial,
    bitmap,
    label,
    cluster,
    motor,
    bake,
    render,
    dispose,
  };
}
export type Kit = ReturnType<typeof workshop>;
