import * as T from "three";
import { PI, cos, sin, type Kit } from "./kit";
export function racing(k: Kit) {
  const {
    site,
    root,
    group,
    box,
    ball,
    drum,
    ring,
    rod,
    tube,
    decal,
    each,
    move,
    mesh,
    lift,
    paint,
    carbon,
    rubber,
    steel,
    milk,
    gold,
    glass,
    light,
  } = k;
  const v = site.variant;
  function wheel(
    x: number,
    y: number,
    z: number,
    r: number,
    width: number,
    side: number,
    parent: T.Group = root,
    thin = false,
  ) {
    const axle = group(x, y, z, parent),
      g = group(0, 0, 0, axle);
    if (thin) {
      ring(r * 0.96, r * 0.055, rubber, 0, 0, 0, g);
      ring(r * 0.89, 0.04, carbon, 0, 0, 0, g);
    } else {
      const points = [
        [0.58, -0.48],
        [0.78, -0.51],
        [0.9, -0.48],
        [0.98, -0.41],
        [1, -0.32],
        [1, 0.32],
        [0.98, 0.41],
        [0.9, 0.48],
        [0.78, 0.51],
        [0.58, 0.48],
        [0.58, -0.48],
      ];
      const shape = new T.LatheGeometry(
        points.map(([radius, a]) => new T.Vector2(radius * r, width * a)),
        64,
      );
      mesh(shape, rubber, 0, 0, 0, g).rotation.x = PI / 2;
      for (const f of [-1, 1]) {
        ring(r * 0.82, 0.012, paint, 0, 0, width * 0.505 * f, g);
        ring(r * 0.62, 0.021, steel, 0, 0, width * 0.48 * f, g);
      }
      for (const f of [-0.25, 0, 0.25]) ring(r, 0.007, carbon, 0, 0, width * f, g);
      drum(r * 0.59, width * 0.72, carbon, 0, 0, 0, g).rotation.x = PI / 2;
      drum(r * 0.44, width * 0.76, steel, 0, 0, 0, g).rotation.x = PI / 2;
    }
    // Reuse spoke and hub geometry on the live model. Keep full tessellation for stills.
    if (k.realtime) {
      const count = thin ? 18 : 10;
      const spokes = new T.InstancedMesh(
        new T.BoxGeometry(r * (thin ? 0.83 : 0.56), thin ? 0.012 : 0.055, thin ? 0.02 : 0.045),
        thin ? steel : carbon,
        count,
      );
      const bolts = thin
        ? null
        : new T.InstancedMesh(new T.SphereGeometry(0.022, 8, 5), gold, count);
      g.add(spokes);
      if (bolts) g.add(bolts);
      each(count, (i, a) => {
        const m = new T.Matrix4().makeRotationZ(a + 0.14);
        const d = r * (thin ? 0.46 : 0.31);
        spokes.setMatrixAt(i, m.setPosition(d * cos(a), d * sin(a), width * 0.45 * side));
        bolts?.setMatrixAt(
          i,
          m.setPosition(r * 0.22 * cos(a), r * 0.22 * sin(a), (width * 0.45 + 0.03) * side),
        );
      });
    } else
      each(thin ? 18 : 10, (i, a) => {
        const t = group(0, 0, width * 0.45 * side, g);
        t.rotation.z = a;
        box(
          r * (thin ? 0.83 : 0.56),
          thin ? 0.012 : 0.055,
          thin ? 0.02 : 0.045,
          thin ? steel : carbon,
          r * (thin ? 0.46 : 0.31),
          0,
          0,
          t,
        ).rotation.z = 0.14;
        if (!thin) ball(0.022, 0.022, 0.022, gold, r * 0.22, 0, 0.03 * side, t);
      });
    drum(r * 0.14, width + 0.04, paint, 0, 0, 0, g).rotation.x = PI / 2;
    move((u, t, e, p) => {
      g.rotation.z = t * 0.33 + p * 2.3;
      axle.position.z = z + e * 0.53 * side;
    });
    return axle;
  }
  if ([0, 1, 2, 9].includes(v)) {
    const rally = v === 2,
      coupe = v === 1,
      climb = v === 9;
    const base = group(0, rally ? 0.32 : 0, 0);
    box(4.4, 0.11, 1.63, carbon, 0, -0.37, 0, base);
    for (const side of [-1, 1]) {
      const s = side;
      for (const front of [true, false]) {
        const x = front ? -1.64 : 1.56;
        const wheelset = wheel(
          x,
          -0.03,
          1.04 * s,
          rally ? 0.69 : front ? 0.55 : 0.6,
          front ? 0.4 : 0.54,
          s,
        );
        if (rally)
          move(
            (u, t) => (wheelset.position.y = (front ? 1 : -1) * 0.24 * sin(u * PI * 2 + t * 0.4)),
          );
        for (const m of [-1, 1])
          for (const y of [-0.17, 0.14])
            rod([x + m * 0.43, y, 0.25 * s], [x, y * 0.63, 0.96 * s], 0.031, carbon, base);
      }
      const pod = group(0.24, -0.08, 0.54 * s, base);
      box(1.68, 0.52, 0.58, paint, 0, 0, 0, pod, 0.21);
      ball(0.86, 0.206, 0.276, paint, 0.61, -0.035, 0, pod);
      box(0.03, 0.27, 0.36, carbon, -0.83, 0.02, 0, pod);
      const logo = decal(site.name.toUpperCase(), 0.95, 0.24, -0.08, 0.025, 0.298 * s, pod);
      if (s < 0) logo.rotation.y = PI;
      lift(pod, "z", 0, s * 0.45);
      box(1.96, 0.045, 0.09, milk, 0.29, -0.31, 0.77 * s, base);
      box(0.42, 0.055, 0.11, paint, -0.45, 0.57, s * 0.56, base);
      rod([-0.31, 0.16, s * 0.34], [-0.45, 0.57, s * 0.56], 0.02, carbon, base);
    }
    if (rally || coupe) {
      box(4.35, 0.72, 1.96, paint, 0, 0.02, 0, base, 0.28);
      box(2.42, rally ? 0.92 : 0.65, 1.71, glass, 0.17, 0.56, 0, base, 0.32);
      box(1.95, 0.11, 1.62, rally ? milk : paint, 0.24, rally ? 1 : 0.86, 0, base);
      for (const s of [-1, 1]) {
        box(0.85, 0.12, 0.12, light, -1.78, 0.25, s * 0.8, base);
        rod([-1.52, 0.25, 0.85 * s], [-0.62, rally ? 1 : 0.84, 0.78 * s], 0.052, paint, base);
        if (rally)
          for (let i = 0; i < 4; i++)
            ball(0.086, 0.086, 0.086, light, -2.18, 0.23, s * (0.14 + 0.19 * i), base);
      }
    } else {
      const body = group(0, 0, 0, base);
      const sections = [
        [-2.53, 0.1, -0.17, 0.09],
        [-2.26, 0.14, -0.15, 0.14],
        [-1.12, 0.29, 0.09, 0.23],
        [-0.68, 0.41, 0.14, 0.26],
        [0.16, 0.46, 0.16, 0.26],
        [0.63, 0.38, 0.32, 0.51],
        [1.58, 0.27, 0.14, 0.31],
        [2.13, 0.14, 0.09, 0.22],
      ];
      const pts: number[] = [],
        idx: number[] = [];
      sections.forEach(([x, w, h, r], i) =>
        each(32, (j, a) => {
          pts.push(x, h + sin(a) * r, cos(a) * w);
          const n = i * 32 + j,
            next = i * 32 + ((j + 1) % 32);
          if (i) idx.push(n - 32, n, next, next, next - 32, n - 32);
        }),
      );
      const bodyGeo = new T.BufferGeometry();
      bodyGeo.setAttribute("position", new T.Float32BufferAttribute(pts, 3));
      bodyGeo.setIndex(idx);
      bodyGeo.computeVertexNormals();
      mesh(bodyGeo, paint, 0, 0, 0, body);
      ball(0.52, 0.14, 0.32, carbon, -0.18, 0.36, 0, body);
      ball(0.195, 0.208, 0.195, milk, -0.05, 0.5, 0, body);
      ball(0.145, 0.078, 0.206, glass, -0.144, 0.53, 0, body);
      tube(
        [
          [0.26, 0.52, -0.34],
          [-0.25, 0.76, -0.32],
          [-0.67, 0.7, 0],
          [-0.25, 0.76, 0.32],
          [0.26, 0.52, 0.34],
        ],
        0.037,
        carbon,
        body,
      );
      rod([-0.67, 0.7, 0], [-0.67, 0.23, 0], 0.032, carbon, body);
      ball(0.12, 0.12, 0.16, carbon, 0.52, 0.715, 0, body);
      decal("01", 0.39, 0.21, -1.27, 0.307, 0, body).rotation.set(-PI / 2, 0, PI / 2);
      lift(body, "y", 0, 0.7);
    }
    const front = group(-2.34, -0.33, 0, base);
    for (let i = 0; i < 3; i++) {
      const blade = box(0.36, 0.045, 2.32, i === 0 ? carbon : paint, i * 0.11, i * 0.081, 0, front);
      blade.rotation.z = 0.12;
    }
    for (const s of [-1, 1]) box(0.58, 0.25, 0.04, carbon, 0.09, 0.07, 1.16 * s, front);

    const wing = group(2.05, rally ? 1.1 : 0.74, 0, base);
    for (const s of [-1, 1]) {
      box(0.54, 0.45, 0.05, paint, 0, 0, 0.96 * s, wing);
      rod([1.72, 0.04, 0.22 * s], [2.04, 0.69, 0.22 * s], 0.043, carbon, base);
    }
    box(0.52, 0.081, 1.93, carbon, 0, 0, 0, wing);
    box(0.24, 0.07, 1.91, paint, 0.21, 0.16, 0, wing);
    decal(site.name.toUpperCase(), 1.28, 0.29, 0, 0.053, 0, wing).rotation.set(-PI / 2, 0, PI / 2);
    move((u, t, e) => {
      wing.rotation.z = 0.04 + u * 0.5;
      wing.position.y = (rally ? 1.1 : 0.74) + e * 0.67 + (coupe ? u * 0.37 : 0);
      front.rotation.z = 0.06 + u * 0.16;
      front.position.x = -2.34 - e * 0.44 - (climb ? u * 0.8 : 0);
    });
  } else if (v === 3 || v === 4) {
    const bike = v === 4;
    wheel(1.53, -0.31, 0, 1, 0.35, 1, root, bike);
    const front = wheel(-1.53, -0.31, 0, 1, 0.35, 1, root, bike);
    const fork = rod([-1.53, -0.31, 0], [-0.8, 1.14, 0], 0.092, steel);
    move((u) => {
      front.position.x = -1.53 + 0.41 * (u - 0.5);
      fork.rotation.z = -0.445 + 0.22 * (u - 0.5);
      fork.position.x = -1.165 + 0.205 * (u - 0.5);
    });
    for (const q of [
      [
        [1.53, -0.31, 0],
        [0.4, 1, 0],
      ],
      [
        [1.53, -0.31, 0],
        [0.18, -0.4, 0],
      ],
      [
        [0.18, -0.4, 0],
        [0.47, 1.34, 0],
      ],
      [
        [0.18, -0.4, 0],
        [-0.85, 0.93, 0],
      ],
      [
        [-0.85, 0.93, 0],
        [0.4, 1, 0],
      ],
    ])
      rod(q[0], q[1], bike ? 0.066 : 0.12, paint);
    ball(0.41, 0.084, 0.17, carbon, 0.53, 1.4, 0);
    rod([-0.8, 1.17, -0.46], [-0.8, 1.17, 0.46], 0.05, carbon);
    if (bike) {
      const crank = group(0.18, -0.4, 0.21);
      ring(0.26, 0.04, steel, 0, 0, 0, crank);
      box(0.69, 0.05, 0.09, carbon, 0, 0, 0, crank);
      move((u, t) => (crank.rotation.z = t * 0.65 + u * 2 * PI));
    } else {
      box(1, 0.79, 0.61, carbon, 0, 0.32, 0);
      ball(0.81, 0.33, 0.39, paint, -0.13, 0.92, 0);
      ball(0.14, 0.18, 0.19, light, -1.1, 1, 0);
    }
  } else if (v === 5 || v === 7 || v === 8) {
    const n = v === 5 ? 9 : v === 7 ? 12 : 28;
    const rotor = group();
    ring(1.7, 0.12, steel, 0, 0, 0, rotor);
    drum(0.51, 0.82, paint, 0, 0, 0, rotor).rotation.x = PI / 2;
    each(n, (i, a) => {
      const g = group(0, 0, 0, rotor);
      g.rotation.z = a;
      const blade = box(1.26, v === 5 ? 0.41 : 0.17, 0.45, i % 3 ? steel : paint, 1, 0, 0, g);
      if (v === 5) {
        each(7, (l) => box(0.06, 0.51, 0.56, carbon, 1.32 + l * 0.08, 0, 0, g));
        move((u, t) => (blade.position.x = 0.83 + sin(t * 2 + a) * u * 0.37));
      } else
        move((u, t, e) => {
          blade.rotation[v === 7 ? "z" : "x"] = u * 1.37;
          blade.position.z = e * (i % 2 ? 0.5 : -0.5);
        });
    });
    move((u, t) => (rotor.rotation.z = t * (v === 8 ? 0.48 : 0.12)));
  } else {
    each(40, (i, a) => {
      const g = group(1.9 * cos(a), 0.15 * sin(3 * a), 1.24 * sin(a));
      g.rotation.y = -a;
      const road = box(0.82, 0.09, 0.39, carbon, 0, 0, 0, g, 0);
      box(0.08, 0.1, 0.39, i % 2 ? milk : paint, 0.34, 0, 0, road, 0);
      move((u) => (road.rotation.z = u * sin(a) * 0.9));
    });
  }
}
