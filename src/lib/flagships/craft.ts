import * as T from "three";
import { PI, cos, sin, type Kit } from "./kit";
export function fabric(k: Kit) {
  const {
      site,
      root,
      move,
      mesh,
      paint,
      milk,
      steel,
      glass,
      carbon,
      gold,
      box,
      ball,
      group,
      each,
      lift,
      ring,
      drum,
      tube,
    } = k,
    v = site.variant;
  if ([0, 1, 2, 5, 8].includes(v)) {
    // A suspended textile with fixed selvedge, gravity, wind and distance constraints.
    const nx = 36,
      ny = 42,
      w = 3.4,
      h = 3.9;
    const sheet = new T.PlaneGeometry(w, h, nx, ny),
      pos = sheet.attributes.position;
    const nodes = Array.from({ length: pos.count }, (_, i) =>
      new T.Vector3().fromBufferAttribute(pos, i),
    );
    const before = nodes.map((p) => p.clone()),
      rest = nodes.map((p) => p.clone());
    const links: [number, number, number][] = [];
    nodes.forEach((p, i) => {
      if (i % (nx + 1)) links.push([i - 1, i, w / nx]);
      if (i > nx) links.push([i - nx - 1, i, h / ny]);
    });
    const textile = new T.MeshPhysicalMaterial({
      color: site.color,
      side: T.DoubleSide,
      roughness: 0.44,
      sheen: 1,
      sheenRoughness: 0.45,
      sheenColor: 0xffc9bd,
      metalness: 0.11,
      transparent: v === 5,
      opacity: v === 5 ? 0.73 : 1,
    });
    paint.addEventListener("dispose", () => textile.dispose());
    const a = mesh(sheet, textile);
    a.rotation.z = v === 1 ? -0.48 : -0.13;
    if (v === 5) {
      const g = mesh(sheet, steel, 0, 0, -0.65);
      move((u, t, e) => (g.rotation.z = 0.48 * u + e * 0.45));
    }
    if (v === 8 || v === 1) {
      const wire = mesh(sheet, milk, 0, 0, 0.012);
      wire.material = milk.clone();
      (wire.material as T.MeshStandardMaterial).wireframe = true;
    }
    let last = -1;
    const diff = new T.Vector3();
    move((u, t, e) => {
      textile.color.copy(paint.color);
      for (
        let j = 0;
        j < (last < 0 ? 22 : Math.min(4, Math.round(Math.abs(t - last) * 60) + 1));
        j++
      ) {
        for (const [i, p] of nodes.entries()) {
          const b = before[i],
            r = rest[i],
            f = i % (nx + 1);
          if (i <= nx) {
            p.x = r.x * (v === 8 ? 0.52 + u * 0.42 : 0.76);
            p.y = r.y - 0.13 * cos((f * PI) / 9);
            p.z = 0.19 * cos((f * PI) / 5);
            continue;
          }
          const z = p.z;
          diff.subVectors(p, b).multiplyScalar(0.966);
          b.copy(p);
          p.add(diff);
          p.y -= 0.0031;
          p.z += (0.002 + u * 0.007) * sin(2 * t + r.x * 2 + r.y * 0.7) - z * 0.009;
        }
        for (let m = 0; m < 4; m++)
          for (const [i, l, len] of links) {
            const x = nodes[i],
              y = nodes[l];
            diff.subVectors(y, x);
            diff.multiplyScalar((1 - len / (diff.length() || 1)) * (i <= nx ? 1 : 0.5));
            if (i > nx) x.add(diff);
            y.sub(diff);
          }
      }
      last = t;
      for (const [i, p] of nodes.entries()) {
        const pleat = sin(((i % (nx + 1)) * PI) / 2) * (0.035 + (v === 2 ? u * 0.28 : 0));
        pos.setXYZ(
          i,
          p.x + (v === 1 ? u * rest[i].y * 0.45 : 0),
          p.y,
          p.z + pleat + e * 0.44 * rest[i].x,
        );
      }
      pos.needsUpdate = true;
      sheet.computeVertexNormals();
    });
    return;
  }
  if (v === 3 || v === 6) {
    each(25, (i, a, f) => {
      const link =
        v === 3 ? ring(0.16, 0.047, gold) : ball(0.07 + 0.12 * sin(f * PI), 0.12, 0.14, milk);
      link.rotation.x = i % 2 ? 1.26 : 0.18;
      move((u, t, e) =>
        link.position.set(
          (f - 0.5) * (v === 3 ? 4.5 + 1.7 * u : 5),
          Math.pow(2 * f - 1, 2) * (v === 6 ? 1 + 2 * u : 1.7) - 1,
          0.15 * sin(a + t) + e * (i % 2 ? 0.35 : -0.35),
        ),
      );
    });
  }
  if (v === 4) {
    box(3.2, 2.12, 0.94, paint, 0, -0.45, 0, root, 0.25);
    box(0.5, 0.36, 0.08, gold, 0, 0.09, 0.48);
    for (const z of [-0.31, 0.31]) {
      const g = group(0, 0.48, z);
      tube(
        [
          [-0.79, 0, 0],
          [-0.61, 1.27, 0],
          [0, 1.59, 0],
          [0.61, 1.27, 0],
          [0.79, 0, 0],
        ],
        0.085,
        carbon,
        g,
      );
      move((u) => (g.scale.y = 0.52 + u * 0.62));
    }
  }
  if (v === 7) {
    for (const s of [-1, 1]) {
      const g = group(s * 1.09);
      ring(0.87, 0.105, paint, 0, 0, 0, g);
      ball(0.84, 0.84, 0.086, glass, 0, 0, 0, g);
      box(0.09, 0.11, 2.5, gold, 0.85 * s, 0, -1.18, g);
      lift(g, "x", s * 0.4, s * 0.57);
    }
    box(0.9, 0.11, 0.11, gold);
  }
  if (v === 9) {
    for (const y of [-1, 1]) box(1.45, 1.35, 0.35, carbon, 0, 1.83 * y, 0);
    drum(1.38, 0.39, steel).rotation.x = PI / 2;
    ring(1.24, 0.13, gold, 0, 0, 0.24);
    drum(1.18, 0.12, paint, 0, 0, 0.21).rotation.x = PI / 2;
    const g = group(0, 0, 0.31);
    each(
      60,
      (i, a) =>
        (box(
          0.026,
          i % 5 ? 0.063 : 0.22,
          0.03,
          milk,
          sin(a) * 1.06,
          cos(a) * 1.06,
          0,
          g,
        ).rotation.z = -a),
    );
    box(0.13, 0.25, 0.04, gold, 0, 1.02, 0.04, g);
    const hand = group(0, 0, 0.39);
    box(0.048, 1.19, 0.04, gold, 0, 0.38, 0, hand);
    box(0.69, 0.067, 0.05, milk, -0.28, 0, 0.35);
    move((u, t) => {
      g.rotation.z = u * PI;
      hand.rotation.z = -t * 0.25;
    });
  }
}
export function buildings(k: Kit) {
  const {
      site,
      root,
      group,
      box,
      drum,
      ring,
      rod,
      tube,
      each,
      move,
      lift,
      steel,
      paint,
      carbon,
      milk,
      glass,
      gold,
    } = k,
    v = site.variant;
  if (v === 0 || v === 3 || v === 4 || v === 7) {
    box(5, 0.18, 3.35, carbon, 0, -1, 0);
    const floors = v === 3 ? 4 : 2;
    each(floors, (i) => {
      const g = group(0, i * 0.98 - 0.87, 0);
      g.rotation.y = v === 0 ? i * 0.35 : 0;
      box(4.4, 0.18, 2.58, milk, 0, 0, 0, g, 0.012);
      box(2.67, 0.91, 1.82, glass, 0.36, 0.48, 0, g);
      for (const s of [-1, 1]) {
        box(0.15, 0.95, 2.15, i % 2 ? milk : paint, s * 1.73, 0.48, 0, g);
        each(11, (n) => box(0.045, 0.92, 0.04, carbon, -1.09 + n * 0.27, 0.48, 0.94 * s, g, 0));
      }
      each(10, (n) => box(0.06, 0.97, 0.08, gold, -1.8 + n * 0.086, 0.49, 1.02, g, 0));
      move((u, t, e) => {
        g.position.y = i * (0.98 + e * 0.64) - 0.87;
        g.position.x = v === 3 ? (i % 2 ? 1 : -1) * u * 0.89 : 0;
      });
    });
    const top = group(0, 0.98 * floors - 0.87, 0);
    for (const s of [-1, 1]) {
      const wing = box(2.48, 0.18, 2.82, milk, 1.21 * s, 0, 0, top, 0.014);
      if (v === 4) move((u) => (wing.rotation.z = -s * u * 0.63));
    }
    if (v === 7)
      for (const s of [-1, 1])
        lift(box(0.88, 1.92, 3.07, paint, 2.1 * s, 0, 0.32), "x", s * 1.36, s * 0.5);
    lift(top, "y", v === 0 ? 1.64 : 0.1, 1.43);
    if (!v) each(7, (i) => box(0.51, 0.075, 2.37, milk, -2.56 + i * 0.114, -1.21 + i * 0.057, 0));
  }
  if (v === 1) {
    drum(0.16, 5, steel);
    each(39, (i, a, f) => {
      const g = group();
      g.rotation.y = 2 * a;
      box(1.73, 0.088, 0.49, i % 9 ? milk : paint, 0.92, 0, 0, g);
      rod([1.63, 0, 0], [1.63, 0.67, 0], 0.018, carbon, g);
      lift(g, "y", (f - 0.5) * 2);
      move((u, t, e) => (g.position.y = (f - 0.5) * (3 + u * 1.8 + e)));
    });
  }
  if (v === 2) {
    each(4, (i, a, f) => {
      const g = group(0, 0, (f - 0.5) * 3.6);
      const pts = Array.from({ length: 25 }, (_, j) => [
        cos((j * PI) / 24) * 1.31,
        sin((j * PI) / 24) * 1.31,
        0,
      ]);
      tube(pts, 0.213, i % 2 ? paint : milk, g);
      for (const s of [-1, 1]) box(0.43, 1.9, 0.42, milk, 1.31 * s, -0.95, 0, g);
      move((u, t, e) => {
        g.scale.x = 0.62 + 0.65 * u;
        g.position.z = (f - 0.5) * (3.6 + e * 2);
      });
    });
  }
  if (v === 5) {
    box(6, 0.12, 1.18, carbon, 0, -0.45, 0);
    for (const z of [-0.49, 0.49]) {
      for (const x of [-1.87, 1.87]) box(0.13, 2.78, 0.13, paint, x, 0.18, z);
      each(23, (i, a, f) => {
        const cable = box(0.021, 1, 0.021, steel, (f - 0.5) * 5.88, 0, z);
        move((u) => {
          const h = 0.23 + Math.pow(Math.abs(f - 0.5) * 2.96, 2) * (1.4 + u * 0.93);
          cable.scale.y = Math.min(2, h);
          cable.position.y = cable.scale.y / 2 - 0.42;
        });
      });
    }
  }
  if (v === 6) {
    box(4.8, 3, 0.26, glass);
    each(24, (i, a, f) => {
      const fin = box(0.059, 3.21, 0.49, i % 4 ? milk : paint, (f - 0.5) * 4.74, 0, 0.37);
      move((u, t, e) => (fin.rotation.y = u * 1.5 + sin(t + i * 0.13) * 0.12 + e * 0.7));
    });
  }
  if (v === 8) {
    drum(2, 0.23, milk, 0, -1, 0);
    each(
      32,
      (i, a) => (box(0.13, 2.26, 0.16, milk, 1.76 * cos(a), 0.14, 1.76 * sin(a)).rotation.y = -a),
    );
    const roof = ring(1.48, 0.55, paint, 0, 1.49);
    roof.rotation.x = PI / 2;
    move((u, t, e) => {
      roof.scale.setScalar(0.76 + 0.41 * u);
      roof.position.y = 1.49 + e;
    });
  }
  if (v === 9)
    each(19, (i, a, f) => {
      const terrace = drum(
        2.3 - 1.44 * f,
        0.14,
        i % 5 ? milk : paint,
        sin(a) * 0.27,
        0,
        cos(a) * 0.19,
        root,
        2.3 - 1.44 * f,
        9,
      );
      terrace.rotation.y = a * 0.19;
      move((u, t, e) => (terrace.position.y = (f - 0.5) * (2.1 + u * 1.35 + e)));
    });
}
