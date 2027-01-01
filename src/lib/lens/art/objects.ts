import * as T from "three";
import { cos, sin, q, tau, type Kit } from "./workshop";
export function typepiece(
  { root, v, site, motor, bitmap, part, box, cluster, ring, colors, label }: Kit,
  titles: boolean,
) {
  const initial = site.name.toUpperCase().replace(/[^A-Z0-9]/g, "")[0] || "A";
  const poster = cluster(root);
  const chars = titles ? site.name.toUpperCase().split(" ") : [initial];
  const plates: T.Mesh[] = [];
  for (let i = 0; i < (titles ? 3 : 9); i++) {
    const depth = 0.086 * i;
    const { m } = bitmap(720, 720, (c) => {
      c.textAlign = "center";
      c.textBaseline = "middle";
      c.fillStyle = colors[i === 0 ? 1 : i % 2 === 0 ? 2 : 3];
      c.strokeStyle = colors[1];
      c.lineWidth = 2;
      if (titles) {
        c.font = "italic 96px Georgia, serif";
        for (let j = 0; j < chars.length; j++) {
          const y = 340 + (j - (chars.length - 1) / 2) * 106;
          if (!i) c.fillText(chars[j], 360, y, 614);
          else c.strokeText(chars[j], 360, y, 614);
        }
        c.font = "18px monospace";
        c.fillText("AN ORIGINAL MOTION STUDY", 360, 80);
        c.fillText("M  M  X  X  V  I  I", 360, 624);
      } else {
        c.font = [
          "900 802px Arial",
          "bold 825px Georgia",
          "italic 814px Times New Roman",
          "900 785px monospace",
        ][v % 4];
        c.fillText(initial, 360, 419, 654);
      }
    });
    const plane = part(poster, new T.PlaneGeometry(2.7, 2.7), m, 0, 0, 0.48 - depth);
    plates.push(plane);
  }
  if (titles) {
    for (let i = 0; i < 4; i++) {
      const r = 1.38 - i * 0.047;
      ring(root, r, 0.008, i % 2 === 0 ? 8 : 1);
      for (const a of [-1, 1]) box(root, 0.04, 0.04, 0.06, 1, a * r, 0, 0, 0, 0, 0.785);
    }
  } else {
    ring(root, 1.46, 0.021, 8, 0, 0, -0.29);
    label(root, site.name, 0.14, 1, 0, -1.25, 0.04);
  }
  motor(({ u, spin }) => {
    poster.rotation.set(0.1 * cos(spin), 0.34 * sin(u), 0.12 * sin(spin + 0.1));
    plates.forEach((obj, i) => {
      obj.position.x = i * (titles ? 0.065 : 0.039) * sin(u * 0.48);
      obj.position.y = i * 0.024 * cos(u);
      obj.rotation.z = (titles ? 0.018 : 0.045) * i * sin(u * 0.67);
    });
  });
}
export function records({
  root,
  cluster,
  drum,
  ring,
  box,
  motor,
  v,
  bitmap,
  part,
  colors,
  site,
}: Kit) {
  const albums: T.Group[] = [];
  for (let i = 0; i < 7; i++) {
    const g = cluster(root);
    albums.push(g);
    box(g, 1.37, 1.37, 0.072, ((i + v) % 4) + 1, 0, 0, 0, 0, 0, 0, 0.038);
    const { m } = bitmap(512, 512, (c) => {
      c.fillStyle = colors[((i + v) % 4) + 1];
      c.fillRect(0, 0, 512, 512);
      c.strokeStyle = colors[0];
      c.lineWidth = 9;
      c.beginPath();
      for (let j = 0; j < 13; j++) {
        c.beginPath();
        c.ellipse(256, 256, 124, 199, j * (0.08 + 0.034 * ((i + v) % 5)), 0, tau);
        c.stroke();
      }
      c.fillStyle = colors[0];
      c.font = "bold 32px monospace";
      c.fillText(site.name.toUpperCase(), 20, 46, 444);
      c.fillText(String(i + 1).padStart(2, "0"), 434, 480);
    });
    part(g, new T.PlaneGeometry(1.31, 1.31), m, 0, 0, 0.042);
    drum(g, 0.637, 0.044, 0, 0.51, 0, -0.072);
    for (let k = 0; k < 5; k++) ring(g, 0.38 + k * 0.052, 0.006, 5, 0.51, 0, -0.047);
    drum(g, 0.194, 0.051, 2, 0.51, 0, -0.071);
  }
  motor(({ spin, u }) => {
    for (let i = 0; i < albums.length; i++) {
      const a = (tau * i) / 7 + spin * 0.8,
        g = albums[i];
      g.position.set(1.43 * sin(a), 0.35 * cos(a) + 0.18 * sin(2 * a), 1.15 * cos(a) - 0.38);
      g.rotation.set(0.11, 0.77 * sin(a), 0.16 * sin(a + u * 0.26));
    }
  });
}
export function robot({ root, cluster, ring, ball, box, drum, motor, label, site, v }: Kit) {
  const head = cluster(root, 0, 0.69);
  box(head, 1.39, 0.83, 0.81, 1, 0, 0, 0, 0, 0, 0, 0.18);
  box(head, 1.27, 0.604, 0.36, 6, 0, 0, 0.26, 0, 0, 0, 0.15);
  const eyes = cluster(head, 0, 0.03, 0.468);
  for (const d of [-1, 1]) {
    drum(head, 0.246, 0.17, 7, 0.697 * d, 0, 0, 0, q);
    drum(head, 0.189, 0.18, 2, 0.71 * d, 0, 0, 0, q);
    ball(eyes, 0.093, 8, 0.29 * d).scale.set(0.7, 1.35, 0.45);
  }
  box(head, 0.15, 0.032, 0.04, 1, 0, -0.129, 0.447);
  for (let i = 0; i < (v % 2) + 1; i++) {
    const x = i === 0 ? -0.34 : 0.34;
    drum(head, 0.022, 0.265, 5, x, 0.5, 0, 0);
    ball(head, 0.079, 8, x, 0.64);
  }
  box(root, 1.035, 0.785, 0.627, 2, 0, -0.187, 0, 0, 0, 0, 0.15);
  drum(root, 0.143, 0.18, 6, 0, 0.24, 0, 0);
  box(root, 0.76, 0.29, 0.04, 6, 0, -0.118, 0.318, 0, 0, 0, 0.048);
  label(root, site.name, 0.121, 1, 0, -0.118, 0.348);
  for (let i = -2; i <= 2; i++)
    box(root, 0.062, 0.027, 0.024, i % 2 === 0 ? 9 : 7, i * 0.098, -0.364, 0.323);
  const limbs: { d: number; arm: T.Group; leg: T.Group }[] = [];
  for (const d of [-1, 1]) {
    const arm = cluster(root, 0.614 * d, 0.01),
      leg = cluster(root, 0.255 * d, -0.59);
    limbs.push({ d, arm, leg });
    ball(arm, 0.189, 5);
    drum(arm, 0.129, 0.446, 1, 0, -0.278, 0, 0);
    ring(arm, 0.15, 0.059, 7, 0, -0.642, 0, 0, 0, -0.685, 4.52);
    drum(leg, 0.136, 0.441, 6, 0, -0.201, 0, 0);
    ball(leg, 0.173, 1, 0, -0.268);
    box(leg, 0.42, 0.26, 0.55, 7, 0, -0.506, 0.062, 0, 0, 0, 0.083);
  }
  motor(({ u }) => {
    head.rotation.set(0.12 * cos(u * 1.6), 0.38 * sin(u), 0.15 * cos(u));
    eyes.scale.y = 1 - 0.93 * Math.max(0, sin(u * 3.6)) ** 75;
    root.position.y = 0.066 * sin(u * 3.4);
    for (const { d, arm, leg } of limbs) {
      arm.rotation.z = d * (0.84 + 0.6 * sin(u * 2 + d));
      arm.rotation.x = 0.4 * sin(u * 2 * d);
      leg.rotation.x = -0.39 * sin(u * 2 * d);
    }
  });
}
export function watch({
  root,
  v,
  cluster,
  ring,
  box,
  drum,
  motor,
  dial,
  bitmap,
  part,
  colors,
  site,
}: Kit) {
  const bezel = cluster(root);
  for (const d of [-1, 1]) {
    for (let j = 0; j < 5; j++) {
      const g = cluster(root, 0, d * (0.91 + 0.142 * j), -0.049 * j * j);
      g.rotation.x = -d * j * 0.22;
      box(g, 0.85, 0.141, 0.133, 7, 0, 0, 0, 0, 0, 0, 0.034);
      box(g, 0.49, 0.156, 0.146, 5, 0, 0, 0, 0, 0, 0, 0.031);
      box(g, 0.172, 0.155, 0.169, 7, 0, 0, 0, 0, 0, 0, 0.018);
    }
  }
  drum(bezel, 1, 0.238, 7);
  ring(bezel, 0.954, 0.097, 5, 0, 0, 0.13);
  drum(bezel, 0.893, 0.07, 0, 0, 0, 0.127);
  ring(bezel, 0.86, 0.017, 2, 0, 0, 0.162);
  dial(bezel, 60, 0.778, 0.013, 0.071, 1, 0.169);
  dial(bezel, 12, 0.736, 0.034, 0.156, 8, 0.172);
  drum(bezel, 0.109, 0.16, 5, 1.062, 0, 0, 0, q);
  const { m } = bitmap(768, 768, (c) => {
    c.fillStyle = colors[1];
    c.textAlign = "center";
    c.textBaseline = "middle";
    c.font = "600 32px Georgia";
    c.fillText(site.name.toUpperCase(), 384, 298, 320);
    c.font = "18px monospace";
    c.fillText("AUTOMATIC", 384, 490);
    c.font = "41px Georgia";
    for (let i = 1; i <= 12; i++) {
      const a = (i * tau) / 12;
      c.fillText(String(i), 384 + sin(a) * 249, 384 - cos(a) * 249);
    }
  });
  part(bezel, new T.PlaneGeometry(1.76, 1.76), m, 0, 0, 0.184);
  const hands = [0.416, 0.678, 0.729].map((r, i) => {
    const g = cluster(bezel, 0, 0, 0.21 + i * 0.046);
    box(g, i === 2 ? 0.018 : 0.052, r + 0.108, 0.022, i === 2 ? 8 : 9, 0, (r - 0.108) * 0.5);
    return g;
  });
  drum(bezel, 0.073, 0.186, 2, 0, 0, 0.245);
  motor(({ u, t, p }) => {
    root.rotation.z = 0.12 * sin(u) - 0.26;
    hands[0].rotation.z = 1.05 - p * 0.019 - v * 0.07;
    hands[1].rotation.z = -1.12 - p * 0.21;
    hands[2].rotation.z = (-(p * 5 + t) * tau) / 60;
  });
}
