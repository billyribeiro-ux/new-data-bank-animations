import * as T from "three";
import { RoundedBoxGeometry } from "three/addons/geometries/RoundedBoxGeometry.js";
import type { Site } from "./catalog";
export const { PI, sin, cos, sqrt } = Math,
  tau = PI * 2;
export type Motion = (u: number, t: number, open: number, progress: number) => void;
export function kit(site: Site, realtime = false) {
  const root = new T.Group(),
    updates: Motion[] = [];
  const material = (color: string, metalness = 0.32, roughness = 0.32) =>
    new T.MeshStandardMaterial({ color, metalness, roughness, side: T.DoubleSide });
  const paint = material(site.color, 0.45, 0.23),
    carbon = material("#15171c", 0.3, 0.39),
    milk = material("#f0e7d4", 0.14, 0.4),
    steel = material("#babdc4", 0.95, 0.2),
    rubber = material("#18181a", 0, 0.72),
    gold = material("#dba159", 0.82, 0.26),
    glass = material(site.dark ? "#94ccee" : "#243745", 0.73, 0.095);
  const light = new T.MeshBasicMaterial({
    color: site.dark ? "#fff1c6" : "#fff8eb",
    side: T.DoubleSide,
  });
  const materials = { paint, carbon, milk, steel, rubber, gold, glass, light };
  const cache = new Map<string, T.BufferGeometry>();
  function geom(key: string, create: () => T.BufferGeometry) {
    if (!cache.has(key)) cache.set(key, create());
    return cache.get(key)!;
  }
  function group(x = 0, y = 0, z = 0, parent: T.Object3D = root) {
    const g = new T.Group();
    parent.add(g);
    g.position.set(x, y, z);
    return g;
  }
  function mesh(
    geometry: T.BufferGeometry,
    mat: T.Material,
    x = 0,
    y = 0,
    z = 0,
    parent: T.Object3D = root,
  ) {
    const m = new T.Mesh(geometry, mat);
    m.position.set(x, y, z);
    parent.add(m);
    return m;
  }
  function box(
    w: number,
    h: number,
    d: number,
    mat: T.Material,
    x = 0,
    y = 0,
    z = 0,
    parent: T.Object3D = root,
    r = 0.04,
  ) {
    const radius = Math.min(r, w * 0.42, h * 0.42, d * 0.42);
    return mesh(
      geom([w, h, d, radius].join("-"), () =>
        radius > 0 ? new RoundedBoxGeometry(w, h, d, 2, radius) : new T.BoxGeometry(w, h, d),
      ),
      mat,
      x,
      y,
      z,
      parent,
    );
  }
  function ball(
    w: number,
    h: number,
    d: number,
    mat: T.Material,
    x = 0,
    y = 0,
    z = 0,
    parent: T.Object3D = root,
  ) {
    const m = mesh(
      geom("sphere", () => new T.SphereGeometry(1, 36, 20)),
      mat,
      x,
      y,
      z,
      parent,
    );
    m.scale.set(w, h, d);
    return m;
  }
  function drum(
    radius: number,
    h: number,
    mat: T.Material,
    x = 0,
    y = 0,
    z = 0,
    parent: T.Object3D = root,
    bottom = radius,
    n = 52,
  ) {
    return mesh(
      geom("d" + [radius, h, bottom, n], () => new T.CylinderGeometry(radius, bottom, h, n)),
      mat,
      x,
      y,
      z,
      parent,
    );
  }
  function ring(
    radius: number,
    tube: number,
    mat: T.Material,
    x = 0,
    y = 0,
    z = 0,
    parent: T.Object3D = root,
  ) {
    return mesh(
      geom(
        "r" + [radius, tube],
        () =>
          new T.TorusGeometry(
            radius,
            tube,
            realtime && tube < 0.03 ? 6 : 12,
            realtime && tube < 0.03 ? 48 : 72,
          ),
      ),
      mat,
      x,
      y,
      z,
      parent,
    );
  }
  function rod(a: number[], b: number[], r: number, mat: T.Material, parent: T.Object3D = root) {
    const first = new T.Vector3().fromArray(a),
      last = new T.Vector3().fromArray(b),
      mid = first.clone().lerp(last, 0.5);
    const m = drum(r, first.distanceTo(last), mat, mid.x, mid.y, mid.z, parent, r, 12);
    m.quaternion.setFromUnitVectors(new T.Vector3(0, 1, 0), last.sub(first).normalize());
    return m;
  }
  function tube(
    points: number[][],
    r: number,
    mat: T.Material,
    parent: T.Object3D = root,
    closed = false,
  ) {
    const curve = new T.CatmullRomCurve3(
      points.map((p) => new T.Vector3().fromArray(p)),
      closed,
    );
    return mesh(
      new T.TubeGeometry(curve, Math.max(32, points.length * 3), r, 9, closed),
      mat,
      0,
      0,
      0,
      parent,
    );
  }
  function decal(
    text: string,
    w: number,
    h: number,
    x: number,
    y: number,
    z: number,
    parent: T.Object3D = root,
    color = "#fff8eb",
  ) {
    const c = document.createElement("canvas");
    c.width = 768;
    c.height = 192;
    const ctx = c.getContext("2d")!;
    ctx.font = "italic 900 158px Arial";
    ctx.textAlign = "center";
    ctx.fillStyle = color;
    ctx.fillText(text, 384, 153, 742);
    const map = new T.CanvasTexture(c);
    map.colorSpace = T.SRGBColorSpace;
    return mesh(
      new T.PlaneGeometry(w, h),
      new T.MeshBasicMaterial({ map, transparent: true, depthWrite: false, side: T.DoubleSide }),
      x,
      y,
      z,
      parent,
    );
  }
  function each(n: number, fn: (i: number, a: number, f: number) => void) {
    for (let i = 0; i < n; i++) fn(i, (tau * i) / n, i / Math.max(1, n - 1));
  }
  function move(fn: Motion) {
    updates.push(fn);
  }
  function lift(g: T.Object3D, axis: "x" | "y" | "z", distance: number, explode = 0) {
    const start = g.position[axis];
    move((u, t, e) => (g.position[axis] = start + distance * (u - 0.5) + e * explode));
  }
  return {
    site,
    realtime,
    root,
    updates,
    materials,
    ...materials,
    material,
    group,
    mesh,
    box,
    ball,
    drum,
    ring,
    rod,
    tube,
    decal,
    each,
    move,
    lift,
  };
}
export type Kit = ReturnType<typeof kit>;
