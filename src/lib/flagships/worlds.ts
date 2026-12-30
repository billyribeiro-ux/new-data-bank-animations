import * as T from "three";
import { type Kit, cos, sin, PI } from "./kit";
export function beauty(k: Kit) {
  const {
      site,
      root,
      group,
      paint,
      steel,
      glass,
      milk,
      carbon,
      gold,
      box,
      ball,
      drum,
      ring,
      each,
      lift,
      decal,
      move,
    } = k,
    v = site.variant;
  const jar = v === 1 || v === 6;
  if ([0, 1, 3, 4, 5, 8].includes(v)) {
    const bottle = group();
    if (v === 0) {
      box(2.41, 2.88, 1.05, paint, 0, -0.32, 0, bottle, 0.32);
      box(1.83, 1.62, 0.086, milk, 0, -0.32, 0.51, bottle);
      decal("ESSENCE", 1.53, 0.3, 0, -0.21, 0.57, bottle, "#211b17");
      decal("N° 07", 0.57, 0.15, 0, -0.68, 0.57, bottle, "#211b17");
    } else {
      const r = jar ? 1.67 : v === 3 ? 0.69 : 1;
      drum(r, jar ? 1.51 : 2.72, paint, 0, jar ? -0.52 : -0.38, 0, bottle, v === 8 ? 0.61 : r);
      ring(r * 0.97, 0.073, steel, 0, jar ? 0.21 : 0.98, 0, bottle).rotation.x = PI / 2;
      decal(site.name, 1.12, 0.36, 0, -0.47, r + 0.03, bottle);
    }
    const top = group(0, 1.01);
    switch (v) {
      case 0:
        drum(0.41, 0.53, gold, 0, 1.29);
        drum(0.79, 0.78, carbon, 0, 0.87, 0, top);
        lift(top, "y", 1.32, 1.23);
        break;
      case 1:
        top.position.y = 0.61;
        drum(1.7, 0.61, steel, 0, 0, 0, top);
        decal(site.name, 1.47, 0.46, 0, 0.32, 0, top, "#111111").rotation.x = -PI / 2;
        move((u, t, e) => {
          top.rotation.y = 3 * u;
          top.position.y = 0.61 + u * 0.72 + e;
        });
        break;
      case 3:
        drum(0.55, 0.42, gold, 0, 1.1);
        drum(0.48, 1.39, carbon, 0, 0, 0, top);
        ball(0.49, 0.23, 0.49, carbon, 0, 0.73, 0, top).rotation.z = 0.32;
        lift(top, "y", 1.21, 0.7);
        break;
      case 4:
        drum(0.68, 0.6, gold, 0, 0.4, 0, top);
        ball(0.34, 0.63, 0.34, carbon, 0, 0.98, 0, top);
        drum(0.11, 1.01, glass, 0, -0.42, 0, top);
        ball(0.12, 0.18, 0.12, paint, 0, -1.06, 0, top);
        lift(top, "y", 2.34, 1.64);
        break;
      case 5:
        drum(0.54, 0.5, carbon, 0, 1.17);
        drum(0.14, 0.75, steel, 0, 0.68, 0, top);
        box(1.66, 0.22, 0.46, carbon, 0.59, 1.1, 0, top);
        lift(top, "y", -0.62, 0.43);
        break;
      case 8:
        drum(0.63, 0.48, carbon, 0, -1.74);
        box(1.98, 0.11, 0.18, steel, 0, 1.04);
        move((u, t, e) => {
          bottle.scale.z = 0.98 - 0.51 * u;
          bottle.position.y = e * 0.45;
        });
    }
  } else if (v === 2) {
    each(5, (i, a, f) => {
      const bar = box(3, 0.51, 1.74, [paint, milk, carbon][i % 3], 0, 0, 0, root, 0.21);
      bar.rotation.y = 0.21 * i;
      move((u, t, e) => (bar.position.y = (f - 0.5) * (2.55 + 2 * u + e)));
    });
  } else if (v === 6) {
    box(4, 0.32, 1.69, carbon);
    each(3, (i) => drum(0.55, 0.09, [gold, paint, milk][i], 1.23 * (i - 1), 0.16));
    const lid = group(0, 0.24, -0.8);
    box(4, 0.14, 1.62, steel, 0, 0, 0.8, lid);
    box(3.7, 0.17, 1.39, glass, 0, 0, 0.8, lid);
    move((u) => (lid.rotation.x = -u * 1.9 - 0.23));
  } else
    each(v === 7 ? 18 : 7, (i, a, f) => {
      const g = group();
      if (v === 7) {
        g.rotation.y = a;
        ball(0.33, 1.11, 0.14, i % 2 ? milk : paint, 0, 0, 1.1, g);
        move((u) => (g.children[0].rotation.x = u * 0.97));
        drum(0.39, 2.1, glass, 0, 0, 0, g);
        drum(0.4, 0.35, gold, 0, 1.22, 0, g);
      } else {
        g.position.x = (f - 0.5) * 4;
        drum(0.28, 2.3, i % 2 ? glass : paint, 0, 0, 0, g);
        drum(0.28, 0.44, gold, 0, 1.35, 0, g);
        move((u) => (g.position.y = u * sin(i * 2) * 1.12));
      }
    });
}
export function sport(k: Kit) {
  const {
      site,
      paint,
      carbon,
      steel,
      milk,
      gold,
      group,
      mesh,
      box,
      ring,
      drum,
      ball,
      tube,
      each,
      lift,
      move,
    } = k,
    v = site.variant;
  if (v === 0 || v === 5) {
    each(7, (i, a, f) => {
      const g = group();
      const lane = ring(1.02, 0.061, i % 2 ? milk : paint, 0, 0, 0, g);
      lane.scale.y = 0.64;
      move((u) => {
        const r = 1 + f * (v === 0 ? 0.17 + 0.98 * u : 0.91);
        g.scale.setScalar(r);
        g.rotation.x = 1.03 + (v === 5 ? u * f : 0.1);
        g.position.y = v === 5 ? u * f : 0.02 * i;
      });
    });
  } else if (v === 1) {
    const orb = group();
    ball(0.55, 0.55, 0.55, paint, 0, 0, 0, orb);
    each(4, (i, a) => (ring(0.555, 0.012, carbon, 0, 0, 0, orb).rotation.y = a * 0.5));
    ring(0.75, 0.058, paint, 1.28, 0.15).rotation.x = PI / 2;
    box(0.094, 1.67, 2.4, milk, 2, 0.62, 0);
    each(13, (i, a) =>
      tube(
        [
          [1.28 + 0.75 * cos(a), 0.15, 0.75 * sin(a)],
          [1.28 + 0.55 * cos(a + 0.34), -0.4, 0.55 * sin(a + 0.34)],
          [1.28 + 0.43 * cos(a), -0.98, 0.43 * sin(a)],
        ],
        0.015,
        milk,
      ),
    );
    move((u, t) => {
      const q = 0.5 + 0.5 * sin(t * 0.7);
      orb.position.set(-2.13 + q * 3.46, -0.74 + q + u * 3 * sin(q * PI), 0);
      orb.rotation.z = -q * 4;
    });
  } else if (v === 2) {
    const g = group(0, 0.45);
    ring(1.16, 0.12, paint, 0, 0, 0, g).scale.y = 1.24;
    each(15, (i, a, f) => {
      const x = 1.06 * (f * 2 - 1),
        h = Math.sqrt(1.16 ** 2 - x * x);
      box(2 * h, 0.011, 0.02, steel, 0, x * 1.24, 0, g);
      box(0.012, 2 * h * 1.24, 0.02, steel, x, 0, 0, g);
    });
    box(0.28, 1.73, 0.29, carbon, 0, -2.13, 0, g);
    ball(0.27, 0.27, 0.27, paint, 1.4, 1, 0.51);
    move((u) => (g.rotation.z = (u - 0.5) * 1.37));
  } else if (v === 3 || v === 9) {
    for (const s of v === 3 ? [0] : [-1, 1]) {
      const g = group();
      ball(2.5, 0.12, v === 3 ? 0.79 : 0.24, paint, 0, 0, 0, g);
      box(3.78, 0.035, 0.066, milk, 0, 0.107, 0, g);
      if (v === 9) {
        box(0.54, 0.2, 0.32, carbon, 0, 0.18, 0, g);
        move((u) => (g.position.z = s * (0.35 + u * 0.84)));
      } else {
        box(0.38, 0.48, 0.052, steel, 1.51, -0.27, 0, g);
        move((u, t) => (g.rotation.x = u * 2.1 + sin(t) * 0.15));
      }
      g.rotation.z = 0.24;
    }
  } else if (v === 4) {
    const wall = group();
    box(3.23, 4, 0.24, carbon, 0, 0, 0, wall);
    const shape = new T.DodecahedronGeometry(0.23);
    each(
      19,
      (i, a, f) =>
        (mesh(
          shape,
          i % 3 ? paint : gold,
          1.1 * cos(i * 4),
          (f - 0.5) * 3.63,
          0.23,
          wall,
        ).rotation.y = i),
    );
    move((u) => (wall.rotation.x = -0.86 * u));
  } else if (v === 6) {
    ball(0.58, 0.67, 0.58, paint, 0, -1.24);
    each(16, (i, a) => {
      const g = group(0, -0.92);
      g.rotation.y = a;
      const feather = ball(0.24, 1.48, 0.08, milk, 0, 1.41, 0.43, g);
      move((u) => {
        feather.rotation.x = u * 0.58;
        feather.position.z = 0.44 + 0.82 * u;
      });
    });
  } else if (v === 7) {
    ball(2.68, 0.32, 0.54, paint);
    for (const s of [-1, 1]) {
      const g = group(0, 0.2, 0.42 * s);
      box(0.078, 0.09, 2.29, steel, 0, 0, s * 0.72, g);
      box(0.32, 0.12, 0.8, carbon, 0, 0, s * 1.72, g);
      move((u, t) => (g.rotation.y = s * (u - 0.5) * 1.53 + sin(t) * 0.14));
    }
  } else {
    box(4.58, 0.14, 3.05, carbon);
    ring(0.54, 0.025, milk, 0, 0.08).rotation.x = PI / 2;
    each(11, (i) => {
      const g = group((i % 4) - 1.37, 0.27, Math.floor(i / 4) - 1);
      drum(0.175, 0.29, paint, 0, 0, 0, g);
      if (i > 3 && i < 8) lift(g, "x", 1.45, 0.43);
    });
  }
}
export function travel(k: Kit) {
  const {
      site,
      paint,
      steel,
      milk,
      carbon,
      gold,
      glass,
      group,
      box,
      ball,
      ring,
      drum,
      tube,
      each,
      move,
      lift,
    } = k,
    v = site.variant;
  function hut(g: T.Group) {
    box(0.88, 0.62, 0.92, milk, 0, 0.32, 0, g);
    box(0.5, 0.45, 0.05, glass, 0, 0.27, 0.46, g);
    for (const s of [-1, 1])
      box(0.68, 0.085, 1.1, paint, s * 0.25, 0.82, 0, g).rotation.z = -s * 0.67;
  }
  if (v === 3) {
    const g = group();
    ball(1.92, 0.34, 0.65, carbon, 0, -1.09, 0, g);
    box(0.059, 3.09, 0.053, steel, 0, 0.25, 0, g);
    const sail = drum(0.021, 2.54, paint, -0.53, 0.47, 0, g, 1, 3);
    sail.scale.z = 0.22;
    sail.rotation.z = -0.32;
    move((u) => (g.rotation.x = (u - 0.5) * 1.44));
  } else if (v === 4) {
    tube(
      [
        [-3, 1.2, 0],
        [0, 0.91, 0],
        [3, 1.62, 0],
      ],
      0.031,
      carbon,
    );
    const g = group();
    box(1.07, 1.24, 0.95, paint, 0, -0.23, 0, g, 0.21);
    box(1.13, 0.53, 1, glass, 0, -0.07, 0, g);
    box(0.11, 0.69, 0.09, steel, 0, 0.69, 0, g);
    move((u) => {
      g.position.x = (u - 0.5) * 5;
      g.position.y = 0.41 * (u - 0.5) + 1.93 * (u - 0.5) ** 2;
    });
  } else if (v === 7) {
    each(5, (i, a, f) => {
      const g = group();
      box(1.03, 0.69, 0.64, paint, 0, 0, 0, g);
      each(4, (n) => box(0.17, 0.22, 0.66, glass, n * 0.235 - 0.35, 0.09, 0, g));
      move((u) => {
        g.position.set(i * 1.13 - 2.2 + u * 1.5 - 0.75, 0.35 * sin(f * 4 + u), 0);
        g.rotation.z = 0.26 * cos(f * 4 + u);
      });
    });
  } else if (v === 8) {
    each(3, (i) => {
      const g = group((i - 1) * 1.31, i * 0.35 - 0.53);
      ring(0.92, 0.19, carbon, 0, 0, 0, g).rotation.x = PI / 2;
      lift(drum(0.83, 0.12, paint, 0, 0, 0, g), "y", 0.38);
      drum(0.93, 0.61, gold, 0, -0.41, 0, g);
    });
  } else if (v === 9) {
    drum(1.68, 0.38, carbon, 0, -0.88);
    each(18, (i, a) => {
      const g = group(0, -0.73);
      g.rotation.y = a;
      const roof = group(0, 0, 1.58, g);
      tube(
        [
          [0, 0, 0],
          [0, 1.11, -0.44],
          [0, 1.59, -1.58],
        ],
        0.089,
        i % 3 ? glass : paint,
        roof,
      );
      move((u) => (roof.rotation.x = u * 0.95));
    });
  } else {
    box(5.3, 0.16, 3, carbon, 0, -0.81);
    if (v === 0) lift(box(5.35, 0.18, 3.1, paint, 0, -0.62), "y", 0.86);
    each(v === 1 ? 37 : v === 2 ? 7 : 5, (i, a, f) => {
      const g = group((f - 0.5) * 4.4, -0.62, 0.61 * sin(i * 3));
      if (v === 1 && i !== 19) {
        g.position.z = 1.35 * cos(a * 13);
        drum(0.03, 0.63, gold, 0, 0.3, 0, g);
        drum(0.01, 1.38, paint, 0, 0.92, 0, g, 0.31, 6);
        move((u) => g.scale.setScalar(0.26 + u * (1 + 0.44 * sin(i * 6))));
      } else if (v === 2) {
        drum(0.014, 1, paint, 0, 0.51, 0, g, 0.59, 4);
        move((u) => (g.scale.y = 0.68 + u));
      } else {
        hut(g);
        if (v === 5) move((u) => (g.scale.y = 1 + u * 1.43 * (1 + cos(i * 19))));
        if (v === 6) move((u) => (g.position.z = sin(i * 1.65) * u * 1.51));
      }
    });
  }
}
export function food(k: Kit) {
  const {
      site,
      group,
      paint,
      gold,
      steel,
      glass,
      milk,
      carbon,
      drum,
      ring,
      ball,
      tube,
      each,
      move,
      box,
    } = k,
    v = site.variant;
  if (v === 0) {
    drum(0.96, 0.93, milk, 0, -1.1);
    ring(0.44, 0.104, milk, 1, -1.08);
    drum(1.1, 1, paint, 0, 0.03, 0, undefined, 0.43);
    const pot = group(0, 1.24);
    drum(0.61, 0.78, carbon, 0.84, 0, 0, pot);
    tube(
      [
        [0.81, -0.26, 0],
        [0.03, -0.21, 0],
        [-0.11, -0.34, 0],
      ],
      0.084,
      steel,
      pot,
    );
    const stream = drum(0.031, 1, gold, -0.11, 0.71);
    move((u) => {
      pot.position.y = 1.09 + u;
      stream.scale.y = 0.4 + u;
      stream.position.y = 0.49 + u * 0.5;
    });
  } else if (v === 1 || v === 8)
    each(6, (i, a, f) => {
      const g = group();
      drum(1.05, v === 1 ? 0.22 : 0.58, v === 1 ? paint : carbon, 0, 0, 0, g);
      drum(0.95, v === 1 ? 0.23 : 0.59, milk, 0, 0, 0, g);
      if (v === 1) {
        drum(0.87, 0.25, paint, 0, 0, 0, g);
        each(5, (j, t) => (box(0.047, 0.26, 1.78, milk, 0, 0, 0, g).rotation.y = t));
      } else {
        drum(0.48, 0.61, paint, 0, 0, 0, g);
        g.rotation.z = PI / 2;
      }
      move((u) => {
        const x = (f - 0.5) * (v === 1 ? 1.46 + 2 * u : 3.63 + 1.64 * u);
        g.position.set(v === 8 ? x : cos(i * 2) * 0.24, v === 8 ? 0 : x, sin(i) * 0.12);
      });
    });
  else if (v === 2) {
    drum(1, 3.31, paint);
    for (const s of [-1, 1]) drum(0.99, 0.16, steel, 0, s * 1.65);
    k.decal("MALT", 1.46, 0.54, 0, 0, 1.04);
    const tab = ring(0.26, 0.08, steel, 0, 1.81);
    move((u) => (tab.rotation.x = PI / 2 - u * 1.3));
  } else if (v === 3) {
    const bottle = group();
    drum(0.74, 2.66, paint, 0, -0.46, 0, bottle);
    drum(0.27, 1.1, glass, 0, 1.55, 0, bottle);
    ball(0.74, 0.55, 0.74, paint, 0, 0.81, 0, bottle);
    drum(0.31, 0.45, gold, 0, 2.05, 0, bottle);
    drum(0.76, 1.14, milk, 0, -0.58, 0, bottle);
    move((u) => (bottle.rotation.z = u * 1.31));
  } else if (v === 4) {
    ring(1.24, 0.72, gold).rotation.x = PI / 2;
    ring(1.24, 0.67, paint, 0, 0.21).rotation.x = PI / 2;
    const topping = group();
    each(81, (i, a) => {
      const r = 1.25 + 0.51 * cos(i * 5);
      box(
        0.066,
        0.071,
        0.19,
        i % 2 ? milk : carbon,
        r * cos(a),
        0.85 - 0.19 * cos(i * 5) ** 2,
        r * sin(a),
        topping,
      ).rotation.y = i;
    });
    move((u, t) => (topping.rotation.y = u * 3 + t * 0.05));
  } else if (v === 5)
    each(24, (i) => {
      const g = group();
      box(0.91, 0.34, 0.78, paint, 0, 0, 0, g);
      box(0.67, 0.091, 0.57, carbon, 0, 0.19, 0, g);
      move((u) => {
        const f = 1 + 0.34 * u;
        g.position.set(((i % 6) - 2.5) * f, 0, (Math.floor(i / 6) - 1.5) * 0.87 * f);
      });
    });
  else if (v === 6) {
    drum(1.6, 1.28, paint, 0, -0.71, 0, undefined, 0.86);
    drum(1.51, 0.063, gold, 0, -0.05);
    const chop = group();
    for (const s of [-1, 1])
      box(2.95, 0.064, 0.063, carbon, 1, 1.18, 0.13 * s, chop).rotation.z = 0.25;
    const strands = group();
    each(14, (i, a) =>
      tube(
        [
          [0.65 * cos(a), 0, 0.65 * sin(a)],
          [0.17 * sin(i), 0.37, 0.14 * cos(i)],
          [0.24 * cos(i), 0.76, 0.04],
          [0.13 * sin(i), 0.98, 0],
        ],
        0.032,
        milk,
        strands,
      ),
    );
    move((u) => {
      chop.position.y = u;
      strands.scale.y = 1 + u;
    });
  } else if (v === 7) {
    drum(0.098, 1.75, steel, 0, -0.79);
    drum(0.93, 0.067, glass, 0, -1.65);
    ring(1.08, 0.029, steel, 0, 1.81).rotation.x = PI / 2;
    const liquid = ball(1.08, 1, 1.08, paint, 0, 0.59);
    move((u) => {
      liquid.scale.y = 0.41 + 0.62 * u;
      liquid.position.y = 0.34 + 0.44 * u;
    });
  } else {
    const pot = group();
    ball(1.54, 1.13, 1.28, paint, 0, 0, 0, pot);
    ring(0.81, 0.15, carbon, 1.43, 0, 0, pot);
    tube(
      [
        [-1, 0, 0],
        [-1.74, 0.22, 0],
        [-2.21, 1.06, 0],
      ],
      0.24,
      milk,
      pot,
    );
    drum(0.74, 0.17, carbon, 0, 1.05, 0, pot);
    ball(0.21, 0.19, 0.21, gold, 0, 1.28, 0, pot);
    move((u) => (pot.rotation.z = 0.95 * u));
  }
}
export function culture(k: Kit) {
  const {
      site,
      group,
      box,
      ball,
      paint,
      steel,
      gold,
      carbon,
      milk,
      glass,
      ring,
      drum,
      each,
      move,
    } = k,
    v = site.variant;
  switch (v) {
    case 0:
      box(2.35, 0.58, 2, milk, 0, -1.49);
      each(3, (i, a) => {
        const m = ring(0.96, 0.19, [paint, gold, steel][i], 0.51 * cos(a), 0.21 + 0.63 * sin(a));
        m.rotation.x = a;
        move((u) => (m.rotation.y = a + u * 2));
      });
      break;
    case 1:
      each(19, (i, a, f) => {
        const p = box(0.2, 0.16, 2.9 - f * 1.77, i % 4 ? paint : gold, (f - 0.5) * 4.6);
        move((u, t) => (p.position.y = u * sin(t * 5 - a)));
      });
      break;
    case 2:
      each(2, (i) => {
        const g = group(i ? 1.26 : -1.26);
        ring(1.19, 0.09, steel, 0, 0, 0, g);
        const reel = drum(0.91, 0.19, carbon, 0, 0, 0, g);
        reel.rotation.x = PI / 2;
        each(6, (n, a) => (box(2.32, 0.076, 0.07, paint, 0, 0, 0.14, g).rotation.z = a / 2));
        move((u, t) => {
          reel.scale.setScalar(0.2 + 0.8 * (i ? u : 1 - u));
          g.rotation.z = t + u * 3;
        });
      });
      break;
    case 3:
      each(13, (i, a) => {
        const g = group();
        ball(0.14, 0.14, 0.14, gold, 0, 0.67, 0, g);
        drum(0.092, 0.91, i % 2 ? paint : milk, 0, 0, 0, g, 0.32);
        move((u, t) => {
          const r = 0.88 + u * 1.24;
          g.position.set(r * cos(a + t), 0.29 * sin(a * 3 + t), r * sin(a + t));
        });
      });
      break;
    case 4:
      each(15, (i, a, f) => {
        const page = group(0, -0.52);
        box(1.76, 0.04, 2.88, i % 4 ? milk : paint, 0.88, 0, 0, page);
        move((u) => (page.rotation.z = PI * f * (0.18 + 0.82 * u)));
      });
      break;
    case 5:
      box(5, 0.18, 2, carbon, 0, -1.55);
      for (const s of [-1, 1])
        each(16, (i, a, f) => {
          const curtain = ball(0.161, 1.93, 0.18, paint, 0, 0.35, 0.13 * cos(i * 2));
          move((u) => (curtain.position.x = s * (0.09 + f * 2.4 + u * (1 - f) * 1.64)));
        });
      break;
    case 6:
      ring(1.75, 0.28, carbon);
      each(14, (i, a) => {
        const g = group();
        g.rotation.z = a;
        const blade = box(1.59, 0.61, 0.06, i % 3 ? steel : paint, 0.92, 0, 0.01 * i, g);
        move((u) => (blade.rotation.z = 0.2 + u * 1.24));
      });
      break;
    case 7:
      drum(1.91, 0.12, carbon);
      drum(0.64, 0.14, paint);
      each(18, (i, a, f) => (ring(0.74 + 1.12 * f, 0.014, glass, 0, 0.071, 0).rotation.x = PI / 2));
      {
        const arm = group(1.95, 0.32, -1.23);
        box(0.09, 0.13, 2.58, steel, 0, 0, 1.26, arm);
        box(0.31, 0.34, 0.41, paint, 0, 0, 2.51, arm);
        move((u) => (arm.rotation.y = -0.41 - u * 0.42));
      }
      break;
    case 8:
      each(12, (i, a, f) => {
        const g = group(1.47 * cos(a), 0, 1.24 * sin(a));
        ball(0.37, 0.58, 0.37, i % 2 ? paint : gold, 0, 0, 0, g);
        drum(0.016, 3, steel, 0, 1.5, 0, g);
        move((u, t) => (g.position.y = sin(t + f * 14) * 0.16 - u * f * 2));
      });
      break;
    case 9:
      each(36, (i) => {
        const m = box(
          0.61,
          0.61,
          0.21,
          i % 2 ? paint : milk,
          (i % 6) * 0.71 - 1.76,
          Math.floor(i / 6) * 0.71 - 1.76,
        );
        move((u, t) => (m.rotation.y = sin(i * 5 + t * 0.32) * u * 2));
      });
      break;
  }
}
export function lab(k: Kit) {
  const { site, group, box, ball, paint, steel, milk, glass, mesh, ring, each, move } = k,
    v = site.variant;
  if (v === 0 || v === 4) {
    const geo = v === 0 ? new T.PlaneGeometry(4, 4, 84, 84) : new T.SphereGeometry(1.64, 80, 60);
    const m = mesh(geo, paint);
    if (!v) m.rotation.x = -1.04;
    const pos = geo.attributes.position,
      start = pos.array.slice();
    move((u, t) => {
      for (let i = 0; i < pos.count; i++) {
        const x = start[3 * i],
          y = start[3 * i + 1],
          z = start[3 * i + 2],
          r = Math.hypot(x, y);
        if (v === 0)
          pos.setZ(
            i,
            ((0.14 + u * 0.57) * cos(6 * r - 2.1 * t)) / (r + 0.81) + 0.17 * sin(t + x * 4),
          );
        else {
          const morph = (1.61 / Math.max(Math.abs(x), Math.abs(y), Math.abs(z)) - 1) * u;
          const s = 1 + morph + 0.07 * Math.sin(t + x * 4) * cos(z * 4);
          pos.setXYZ(i, x * s, y * s, z * s);
        }
      }
      pos.needsUpdate = true;
      geo.computeVertexNormals();
    });
  } else if (v === 1) {
    const knot = mesh(new T.TorusKnotGeometry(1.17, 0.26, 172, 18, 3, 5), paint);
    move((u, t) => {
      knot.scale.z = 0.34 + 1.24 * u;
      knot.rotation.x = t * 0.31;
    });
  } else if (v === 2 || v === 8) {
    const g = new T.IcosahedronGeometry(v === 2 ? 0.27 : 0.054);
    each(v === 2 ? 126 : 375, (i, a, f) => {
      const m = mesh(g, i % 4 ? paint : steel);
      move((u, t, e) => {
        const r = (v === 2 ? 1 + u * 1.34 : 0.33 + u) * sin(i * 116) + e;
        const q = t * 0.64 + i * 3;
        m.position.set(
          cos(q) * r,
          v === 2 ? 1.3 * cos(a * 94) * r : (((f + t * 0.14) % 1) - 0.5) * 4,
          sin(q) * r,
        );
        m.rotation.set(a, t * i * 0.03, i);
      });
    });
  } else if (v === 3)
    each(13, (i, a, f) => {
      const g = group((f - 0.5) * 4);
      box(0.113, 2.88, 1.28, i % 4 ? steel : paint, 0, 0, 0, g);
      move((u) => (g.rotation.y = u * 2 + sin(a) * 0.45));
    });
  else if (v === 5)
    each(35, (i, a, f) => {
      const m = mesh(new T.PlaneGeometry(4.7, 0.044, 56, 1), i % 3 ? paint : milk);
      const pos = m.geometry.attributes.position;
      move((u, t) => {
        for (let j = 0; j < pos.count; j++) {
          const x = pos.getX(j);
          pos.setY(j, cos(x * 2 + t + a) * u + (f - 0.5) * 1.74 + (j < 57 ? 0.025 : -0.025));
          pos.setZ(j, 0.41 * sin(a + x + t));
        }
        pos.needsUpdate = true;
      });
    });
  else if (v === 6) {
    ball(0.62, 0.62, 0.62, glass);
    each(5, (i, a) => {
      const rim = ring(1 + 0.26 * i, 0.082, i % 2 ? steel : paint);
      move((u, t) => rim.rotation.set(t * 0.31 + a, u * 3 + a, t * 0.5));
    });
  } else if (v === 7)
    each(20, (i, a, f) => {
      const g = group(0, 0, (f - 0.5) * 3.76);
      each(
        4,
        (n, b) =>
          (box(
            3.2,
            0.118,
            0.104,
            n % 2 ? steel : paint,
            1.57 * sin(b),
            1.57 * cos(b),
            0,
            g,
          ).rotation.z = -b),
      );
      move((u, t) => (g.rotation.z = t * 0.2 + f * u * 4));
    });
  else
    each(44, (i, a, f) => {
      const g = group();
      g.rotation.y = i * 2.4;
      const petal = ball(0.38, 1.36, 0.12, i % 3 ? paint : milk, 0, 0, 0, g);
      move((u, t) => {
        const q = 0.22 + u * f * 1.6 + 0.09 * sin(t + a);
        petal.rotation.x = q;
        petal.position.set(0, 0.82 * cos(q) - f, 0.92 * sin(q));
      });
    });
}
