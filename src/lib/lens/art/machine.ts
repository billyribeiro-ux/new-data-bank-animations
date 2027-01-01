import * as T from "three";
import { sin, cos, q, PI, tau, type Kit } from "./workshop";

export function orbit({ root, v, ring, ball, box, cluster, drum, motor, dial, rand }: Kit) {
  const world = cluster(root, 0, 0, -0.08);
  ball(world, 0.76 + (v % 3) * 0.055, 3);
  ring(world, 0.88, 0.009, 9, 0, 0, 0, 0, 0.1, 0, PI * 1.4);
  const inner = cluster(root);
  inner.rotation.x = q - 0.35;
  for (let i = 0; i < 13; i++)
    ring(inner, 1 + i * 0.025, i % 4 === 0 ? 0.018 : 0.004, i % 3 === 0 ? 8 : 7);
  const station = cluster(inner);
  for (let i = 0; i < 8 + (v % 5); i++) {
    const a = (i * tau) / (8 + (v % 5)),
      g = cluster(station, 1.23 * sin(a), 1.23 * cos(a));
    g.rotation.z = -a;
    box(g, 0.31, 0.105, 0.12, 6);
    for (let j = -2; j <= 2; j++) box(g, 0.016, 0.13, 0.145, 5, 0.046 * j);
    box(g, 0.08, 0.025, 0.135, i % 2 === 0 ? 8 : 9, 0, 0.069);
  }
  dial(station, 120, 1.35, 0.005, 0.062, 1);
  const satellite = cluster(root);
  satellite.rotation.z = 0.37;
  ring(satellite, 1.52, 0.009, 1, 0, 0, 0, 0.62);
  for (let i = 0; i < 15; i++) {
    const r = 0.025 + rand() * 0.042,
      a = (i * tau) / 15;
    ball(
      satellite,
      r,
      i % 3 === 0 ? 8 : 4,
      1.52 * sin(a),
      1.52 * cos(a) * cos(0.62),
      1.52 * cos(a) * sin(0.62),
    );
  }
  const moon = cluster(root);
  drum(moon, 0.21, 0.34, 5, 1.24, 0, 0.12, 0);
  ring(moon, 0.26, 0.028, 2, 1.24, 0, 0.12);
  for (const side of [-1, 1]) {
    box(moon, 0.04, 0.58, 0.04, 1, 1.24, 0.25 * side, 0.12);
    for (let i = 0; i < 6; i++)
      box(moon, 0.29, 0.063, 0.03, 3, 1.24, (0.27 + i * 0.073) * side, 0.12);
  }
  motor(({ spin, u }) => {
    root.rotation.z = 0.42 + 0.2 * sin(u * 0.5);
    inner.rotation.x = q - 0.28 - 0.16 * sin(u);
    station.rotation.z = spin * 0.81;
    world.rotation.y = spin;
    satellite.rotation.y = u * 0.37;
    moon.rotation.z = -spin * 0.65;
  });
}
export function gates({ root, v, ring, box, cluster, drum, motor }: Kit) {
  const frames: T.Group[] = [];
  for (let i = 0; i < 13; i++) {
    const g = cluster(root);
    frames.push(g);
    const n = 3 + (v % 6),
      r = 1.22 + (v % 3) * 0.08;
    if (v % 5 === 0) {
      ring(g, 1.45, 0.115, 7);
      ring(g, 1.47, 0.018, 8, 0, 0, 0.115);
      ring(g, 1.33, 0.018, 9, 0, 0, 0.041);
    } else
      for (let j = 0; j < n; j++) {
        const a = (j * tau) / n,
          x = sin(a),
          y = cos(a),
          w = 2 * r * Math.tan(PI / n);
        box(g, w + 0.15, 0.22, 0.24, 7, r * x, r * y, 0, 0, 0, -a);
        box(g, w, 0.032, 0.015, j % 3 === 0 ? 9 : 8, r * x, r * y, 0.127, 0, 0, -a);
        box(g, w, 0.012, 0.015, 1, (r - 0.08) * x, (r - 0.08) * y, 0.127, 0, 0, -a);
      }
  }
  drum(root, 2.5, 0.05, 8, 0, 0, -11);
  motor(({ p, t, u }) => {
    const track = (p * 1.2 + t * 0.19 + 20) % 1;
    root.rotation.x = 0.11 * cos(u);
    root.rotation.y = 0.15 * sin(u);
    frames.forEach((frame, i) => {
      frame.position.z = 1.4 + (track - i) * 0.88;
      frame.rotation.z = (track - i) * (0.1 + 0.13 * sin(u * 0.28)) + u * 0.08;
      frame.scale.setScalar(1 + Math.max(0, track - i) ** 3 * 12);
    });
  });
}
export function projector({
  root,
  v,
  drum,
  box,
  ring,
  cluster,
  motor,
  bitmap,
  part,
  site,
  colors,
  rand,
}: Kit) {
  const reels: T.Group[] = [];
  for (let i = 0; i < 2; i++) {
    const g = cluster(root, i === 0 ? -0.66 : 0.66, 0.54, 0);
    reels.push(g);
    drum(g, 0.6, 0.23, 6);
    for (const z of [-0.14, 0.14]) {
      drum(g, 0.65, 0.04, 5, 0, 0, z);
      ring(g, 0.62, 0.024, 7, 0, 0, z);
      for (let j = 0; j < 5 + (v % 4); j++) {
        const a = (tau * j) / (5 + (v % 4));
        drum(g, 0.136, 0.045, 0, 0.39 * cos(a), 0.39 * sin(a), z);
      }
    }
    drum(g, 0.165, 0.42, 2, 0, 0, 0, q, 0, 0, 6);
    drum(g, 0.08, 0.44, 7);
  }
  box(root, 2.45, 1.18, 0.66, 6, 0, -0.61, 0, 0, 0, 0, 0.09);
  box(root, 2.03, 1.05, 0.05, 5, -0.135, -0.61, 0.34);
  for (let i = 0; i < 8; i++) box(root, 0.15, 0.037, 0.07, 1, 1.02, -0.47 - 0.071 * i, 0.32);
  drum(root, 0.075, 0.11, 8, 1.02, -0.27, 0.36);
  const { m, map, c } = bitmap(640, 340, () => {});
  part(root, new T.PlaneGeometry(1.9, 0.94), m, -0.135, -0.61, 0.37);
  let last = -1;
  const stars = Array.from({ length: 84 }, () => [rand() * 640, rand() * 340]);
  motor(({ p, t, spin }) => {
    reels.forEach((g) => (g.rotation.z = spin * 4));
    root.rotation.y = 0.18 * sin(spin);
    root.rotation.z = 0.07;
    const frame = Math.floor(p * 62 + t * 16);
    if (last === frame) return;
    last = frame;
    c.fillStyle = colors[0];
    c.fillRect(0, 0, 640, 340);
    c.fillStyle = colors[1];
    for (const [x, y] of stars) c.fillRect(x, y, 1.5, 1.5);
    const a = frame * 0.023;
    c.fillStyle = colors[2];
    c.beginPath();
    c.arc(329 + sin(a) * 100, 146 + cos(a) * 36, 86, 0, tau);
    c.fill();
    for (let i = 0; i < 4; i++) {
      c.fillStyle = colors[[4, 3, 0, 4][i]];
      c.beginPath();
      c.moveTo(0, 340);
      for (let x = 0; x < 652; x += 6)
        c.lineTo(x, 180 + i * 44 + sin(x * 0.012 + a * (i + 1)) * 32 + cos(x * 0.014 + i) * 25);
      c.lineTo(640, 340);
      c.fill();
    }
    c.fillStyle = colors[1];
    c.font = "bold 18px monospace";
    c.fillText(site.name.toUpperCase(), 18, 30, 475);
    c.fillText(String(frame).padStart(6, "0"), 542, 30);
    map.needsUpdate = true;
  });
}
export function optical({ root, ring, drum, v, dial, motor, cluster, box, label, site }: Kit) {
  const parts: T.Group[] = [];
  const n = 8 + (v % 4);
  for (let i = 0; i < n; i++) {
    const g = cluster(root);
    parts.push(g);
    const r = 0.69 + 0.11 * sin(i * 0.94) + 0.1 * (i === n - 1 ? 1 : 0);
    if (i % 3 === 0) {
      drum(g, r, 0.19, 6);
      for (let j = 0; j < 72; j++) {
        const a = (j * tau) / 72;
        box(g, 0.023, 0.04, 0.18, 7, r * sin(a), r * cos(a), 0, 0, 0, -a);
      }
      dial(g, 36, r - 0.11, 0.009, 0.08, 1, 0.099);
    } else {
      ring(g, r - 0.033, 0.056, i % 2 === 0 ? 2 : 5);
      drum(g, r - 0.045, 0.052, i % 2 === 0 ? 7 : 6);
    }
    ring(g, r - 0.091, 0.018, i % 4 === 2 ? 8 : 5, 0, 0, 0.095);
    if (i === n - 1) {
      drum(g, r - 0.122, 0.09, 6, 0, 0, 0.093);
      for (let j = 0; j < 9; j++)
        ring(g, 0.18 + j * 0.032, 0.019, j % 2 === 0 ? 3 : 7, 0, 0, 0.145 + 0.006 * j);
      drum(g, 0.18, 0.09, 0, 0, 0, 0.12);
      label(g, site.name, 0.105, 1, 0, -0.57, 0.18);
    }
  }
  motor(({ p, u, spin }) => {
    const open = 0.18 + 0.167 * (0.55 + 0.45 * sin(p * 1.14 + u * 0.43));
    parts.forEach((g, i) => {
      g.position.z = (i - (n - 1) / 2) * open;
      g.rotation.z = spin * (i % 2 === 0 ? 0.23 : -0.21);
    });
    root.rotation.set(0.31 * sin(u) + 0.14, 0.86 + 0.19 * sin(u * 0.46), 0.12);
  });
}
export function wheel({ root, v, cluster, ring, drum, box, dial, motor, label, site }: Kit) {
  const tire = cluster(root);
  ring(tire, 1.095, 0.29, 6);
  for (let i = -3; i <= 3; i++) ring(tire, 1.346 - 0.009 * i * i, 0.041, 0, 0, 0, i * 0.068);
  for (let i = 0; i < 100; i++) {
    const a = (i * tau) / 100;
    box(tire, 0.03, 0.035, 0.4, 6, 1.376 * sin(a), 1.376 * cos(a), 0, 0, 0.31, -a);
  }
  for (const z of [-0.22, 0.22]) {
    ring(tire, 0.937, 0.064, 5, 0, 0, z);
    ring(tire, 1.093, 0.021, 8, 0, 0, z * 1.34);
    ring(tire, 1.204, 0.012, 1, 0, 0, z * 1.22);
  }
  drum(tire, 0.854, 0.14, 7);
  for (let i = 0; i < 60; i++) {
    const a = (i * tau) / 60;
    drum(tire, 0.019, 0.025, 0, 0.71 * sin(a), 0.71 * cos(a), 0.077);
  }
  const count = 5 + (v % 8);
  for (let j = 0; j < count; j++) {
    const a = (j * tau) / count;
    for (const s of [-1, 1]) {
      box(
        tire,
        0.078,
        0.8,
        0.13,
        v % 3 === 1 ? 2 : 5,
        0.52 * sin(a) + s * 0.081 * cos(a),
        0.52 * cos(a) - s * 0.081 * sin(a),
        0.183,
        0,
        0,
        -a + s * 0.19,
        0.015,
      );
    }
    drum(tire, 0.048, 0.09, 6, 0.233 * sin(a), 0.233 * cos(a), 0.287, q, 0, 0, 6);
  }
  drum(tire, 0.31, 0.39, 7, 0, 0, 0.084);
  drum(tire, 0.147, 0.15, 2, 0, 0, 0.25, q, 0, 0, 6);
  dial(tire, 72, 1.26, 0.006, 0.054, 9, 0.253);
  box(root, 0.33, 0.82, 0.142, 2, -0.708, 0, 0.14, 0, 0, 0, 0.054);
  label(root, site.name, 0.094, 1, 0, -1.118, 0.319);
  root.rotation.x = -0.14;
  motor(({ spin, u, velocity }) => {
    root.rotation.y = 0.38 * sin(u * 0.47) + 0.14;
    tire.rotation.z = spin * 2.82 + velocity * 0.18;
  });
}
export function structure({ root, v, rand, box, cluster, ring, motor, drum }: Kit) {
  const towers: T.Group[] = [];
  box(root, 2.25, 0.16, 1.56, 7, 0, -1.27, 0);
  for (let i = 0; i < 4; i++) {
    const g = cluster(root, (i - 1.5) * 0.53, -1.2, rand() * 0.86 - 0.38);
    towers.push(g);
    const n = 4 + Math.floor(rand() * 7);
    for (let j = 0; j < n; j++) {
      const h = 0.265 * j;
      box(g, 0.56, 0.203, 0.69, j % 5 === 0 ? 3 : 1, 0, h + 0.1, 0);
      box(g, 0.51, 0.059, 0.64, 6, 0, h + 0.232, 0);
      box(g, 0.42, 0.018, 0.01, 8, 0, h + 0.23, 0.323);
      for (let k = 0; k < 5; k++)
        box(g, 0.043, 0.123, 0.016, (j + k) % 7 === 0 ? 9 : 0, (k - 2) * 0.094, h + 0.111, 0.35);
    }
    drum(g, 0.018, 0.42, 2, 0.154, n * 0.265 + 0.18, 0.114, 0);
  }
  const fg = cluster(root, 0, -0.45, 0.79);
  for (let i = -1; i <= 1; i++) {
    ring(fg, 0.274, 0.075, 5, i * 0.661, 0, 0, 0, 0, 0, PI);
    for (const s of [-1, 1]) box(fg, 0.131, 0.738, 0.15, 5, i * 0.661 + s * 0.274, -0.369);
  }
  box(fg, 2.06, 0.08, 0.24, 2, 0, -0.78);
  motor(({ u, p }) => {
    root.rotation.set(0.2, 0.29 * sin(u * 0.39) + 0.19, 0);
    towers.forEach((g, i) => {
      g.scale.y = 0.94 + 0.12 * sin(i * 1.66 + u);
      g.position.z = 0.35 * cos(p * 0.41 + i + v * 0.58);
    });
  });
}
export function cells({ root, v, rand, ball, cable, motor, cluster, ring }: Kit) {
  const groups: T.Group[] = [];
  for (let i = 0; i < 3; i++) {
    const g = cluster(root);
    groups.push(g);
    const pts = [];
    for (let j = 0; j < 27; j++) {
      const u = 0.52 * j + (tau * i) / 3;
      const x = 0.62 * sin(u),
        z = 0.62 * cos(u),
        y = (j - 13) * 0.104;
      pts.push([x, y, z]);
      ball(g, 0.089 + 0.038 * rand(), (j + i) % 4 === 0 ? 8 : i + 2, x, y, z);
      if (j % 2 === 0)
        cable(
          g,
          [
            [x, y, z],
            [x * 0.52, y + 0.054, z * 0.52],
            [0, y, 0],
          ],
          0.019,
          5,
        );
    }
    cable(g, pts, 0.029, 1);
  }
  for (let j = 0; j < 19; j++) {
    const a = rand() * tau;
    ball(root, 0.028 + rand() * 0.066, 3, 1.08 * sin(a), rand() * 2.8 - 1.4, 1.08 * cos(a));
  }
  ring(root, 1.12, 0.008, 9, 0, 0, 0, q * 0.63);
  motor(({ spin, u }) => {
    root.rotation.set(0.1 * sin(u), spin, 0.42 + 0.28 * sin(u * 0.58));
    groups.forEach((g, i) => {
      g.rotation.y = 0.26 * sin(u + i * 2 + v);
      g.position.y = 0.13 * cos(u + i);
    });
  });
}
