import { decode } from "./motion";
import { lights } from "./catalog";
export type Frame = {
  id: number;
  seed: number;
  tilt: number;
  chapter: number;
  time: number;
  side?: number;
  zoom?: number;
  beam?: number;
  track?: number;
  focus?: number;
};
const { sin, cos, PI, sqrt } = Math,
  tau = PI * 2;
const fract = (v: number) => v - Math.floor(v);
const noise = (n: number) => fract(Math.sin(n * 32.113 + 1.35) * 4375.8);
export function paint(c: CanvasRenderingContext2D, f: Frame) {
  const [kind, light, form, flow, school, site, depth, cam, rate, beam] = decode(f.id);
  const { glow: g, tip: b, ocean } = lights[light];
  const w = c.canvas.width,
    h = c.canvas.height,
    m = Math.min(w, h),
    mobile = w < h;
  const t = f.time * (0.65 + 0.055 * rate) + 0.3 * f.seed + f.chapter * 0.28,
    phase = t + (cam * PI) / 8;
  const throb = sin(t * 1.7),
    amp = 0.75 + form * 0.028,
    side = f.side ?? 0;
  const cx = w * (0.5 + (mobile ? 0 : side * 0.19) + 0.033 * cos(phase) + f.tilt * 0.16),
    cy = h * (0.5 - (mobile && side ? 0.195 : 0) + 0.035 * sin(phase));
  const col = "#010915";
  function line(path: Path2D, color: string, weight: number) {
    c.lineWidth = weight;
    c.strokeStyle = color;
    c.stroke(path);
  }
  function dot(x: number, y: number, r: number, color: string) {
    c.beginPath();
    c.arc(x, y, r, 0, tau);
    c.fillStyle = color;
    c.fill();
  }
  function halo(x: number, y: number, r: number, color: string) {
    const grad = c.createRadialGradient(x, y, 0, x, y, r);
    grad.addColorStop(0, color);
    grad.addColorStop(1, color.slice(0, 7) + "00");
    c.fillStyle = grad;
    c.fillRect(x - r, y - r, 2 * r, 2 * r);
  }
  function ridge(x: number, k: number) {
    return (
      0.92 -
      0.05 * k +
      0.028 * sin((site + 4) * x + k) +
      0.077 * cos(7 * x + site + k * 2) +
      0.025 * sin(43 * x + site)
    );
  }
  c.save();
  const sea = c.createLinearGradient(0, 0, 0, h);
  sea.addColorStop(0, ocean);
  sea.addColorStop(0.75, col);
  sea.addColorStop(1, "#00040a");
  c.fillStyle = sea;
  c.fillRect(0, 0, w, h);
  halo(cx, cy, m * 0.8, g + "30");
  const shaft = w * (0.15 + 0.058 * beam + 0.03 * sin(t * 0.45));
  const rays = c.createLinearGradient(0, 0, 0, h * 0.82);
  rays.addColorStop(0, g + "18");
  rays.addColorStop(1, g + "00");
  c.fillStyle = rays;
  for (let j = 0; j < 23; j++) {
    const x = shaft + (noise(j) * 0.65 - 0.325) * w;
    c.beginPath();
    c.moveTo(x, 0);
    c.lineTo(x + w * (0.006 + 0.03 * noise(j + 24)), 0);
    c.lineTo(x + (x - shaft) * 1.7 + w * (0.21 + 0.06 * cos(t * 0.33 + j)), h);
    c.lineTo(x + (x - shaft) * 1.7 + w * 0.12, h);
    c.fill();
  }
  c.fillStyle = "#010519";
  c.globalAlpha = 0.024 * depth;
  c.fillRect(0, 0, w, h);
  c.globalAlpha = 1;
  for (let k = 2; k >= 0; k--) {
    c.beginPath();
    c.moveTo(0, h);
    for (let j = 0; j <= 110; j++) {
      const x = j / 110;
      c.lineTo(w * x, h * (ridge(x + 0.015 * sin(phase + k), k) + noise(j + site) * 0.019));
    }
    c.lineTo(w, h);
    c.closePath();
    c.fillStyle = ["#01040a", "#020b15ed", ocean + "66"][k];
    c.fill();
  }
  const wind = (flow * PI) / 10;
  for (let j = 0; j < 360; j++) {
    const a = noise(j + 54),
      d = (0.4 + a) * (0.013 + 0.002 * (flow % 5)) * t;
    const x = fract(noise(j + 71) + sin(wind) * d + 0.01 * sin(t + j)) * w,
      y = fract(noise(j + 12) - cos(wind) * d) * h;
    dot(x, y, m * (0.00045 + 0.00175 * a), j % 6 === 0 ? b + "9f" : g + "65");
  }
  for (let j = 0; j < school + 5; j++) {
    const x = w * fract(noise(j + 27) + t * 0.038),
      y = h * (0.25 + noise(j + 9) * 0.51 + 0.018 * sin(t * 2 + j));
    c.save();
    c.translate(x, y);
    c.rotate(0.22 * cos(t + j));
    c.scale(m * 0.008 * (1 + noise(j)), m * 0.008);
    c.fillStyle = g + "54";
    c.beginPath();
    c.ellipse(0, 0, 1, 0.26, 0, 0, tau);
    c.moveTo(-0.7, 0);
    c.lineTo(-1.52, -0.41);
    c.lineTo(-1.52, 0.41);
    c.fill();
    c.restore();
  }
  c.translate(cx, cy);
  const size =
    m *
    (mobile && side ? 0.0035 : side ? 0.00315 : 0.00345) *
    (f.zoom ?? 1) *
    (1 + 0.06 * sin(phase * 1.5));
  c.scale(size, size);
  c.rotate(0.12 * sin(phase) + 0.08 * cos(t + flow) + f.tilt * 0.45 + (f.track ?? 0));
  halo(0, -10, 165, g + "31");
  c.lineCap = "round";
  c.lineJoin = "round";
  const skin = c.createLinearGradient(-60, -90, 30, 90);
  skin.addColorStop(0, b + "c9");
  skin.addColorStop(0.32, g + "db");
  skin.addColorStop(0.58, ocean + "ec");
  skin.addColorStop(0.82, g + "70");
  skin.addColorStop(1, b + "cc");
  function body(p: Path2D) {
    c.fillStyle = skin;
    c.fill(p);
    line(p, g + "f5", 1);
    line(p, g + "33", 3);
  }
  const v = kind % 4,
    rig = Math.floor(kind / 4),
    count = 16 + f.seed + v * 3;
  // Curved strands sample a travelling wave with a delay down each arm.
  function filament(x: number, y: number, len: number, j: number, splay: number) {
    const p = new Path2D(),
      offset = j * 0.71;
    for (let k = 0; k <= 34; k++) {
      const q = k / 34;
      const xx =
        x +
        q * (splay + 17 * sin(2 * t + offset - q * 6) + 0.7 * flow * cos(wind)) +
        q * 7 * sin(9 * q + offset - t * 3);
      const yy = y + len * q + 3 * sin(offset + q * 6 + t) * q;
      p.lineTo(xx, yy);
      if (k % 5 === 0 && j % 3 === 0) dot(xx, yy, 0.8 + q * 0.68, b + "cb");
    }
    line(p, j % 3 ? g + "81" : b + "bd", j % 4 ? 0.51 : 1.7);
  }
  if (rig === 0) {
    c.translate(0, -19);
    c.scale(amp * (1 + 0.085 * throb), 1 - 0.064 * throb);
    for (let j = 0; j < count; j++) {
      const x = 60 * cos((tau * j) / count);
      filament(x, 0, 62 + noise(j + v) * 95, j, x * 0.2);
    }
    const bell = new Path2D();
    const rim = (u: number) => 6 * sin(PI * u * (4 + v) + t) + 5 * (1 - u * u);
    const top = (u: number) => -(60 + v * 10) * sqrt(Math.max(0, 1 - u * u));
    for (let j = 0; j <= 100; j++) {
      const u = j / 50 - 1;
      bell.lineTo(u * 76, top(u));
    }
    for (let j = 100; j >= 0; j--) {
      const u = j / 50 - 1;
      bell.lineTo(u * 76, rim(u));
    }
    bell.closePath();
    body(bell);
    for (let j = 0; j <= 28; j++) {
      const u = cos((j * PI) / 28),
        p = new Path2D();
      p.moveTo(0, top(0));
      p.bezierCurveTo(56 * u, top(0), 79 * u, -30, 76 * u, rim(u));
      line(p, "#e5ffff66", 0.55);
      dot(76 * u, rim(u), 1.3, b);
    }
    for (let j = 0; j < 170; j++) {
      const u = noise(j + 9) * 1.9 - 0.95;
      dot(u * 76, top(u) * (0.12 + 0.84 * noise(j + 6)), 0.4 + noise(j) * 1.3, "#efffff91");
    }
    halo(-15, -48, 39, g + "a9");
    halo(3, -13, 31, b + "b5");
  } else if (rig === 1) {
    const tail = new Path2D();
    tail.moveTo(0, 11);
    tail.bezierCurveTo(-14, 71, 54 * sin(t), 106, 44 * cos(t), 158);
    line(tail, g, 1.45);
    for (const sign of [-1, 1]) {
      c.save();
      c.scale(sign, 1);
      const wing = (u: number) => -36 + u * 47 + u * u * (43 * sin(t * 1.45 + u * 2) - 16 * v);
      const fin = new Path2D();
      for (let j = 0; j <= 60; j++) fin.lineTo(j * 2 * amp, wing(j / 60));
      for (let j = 60; j >= 0; j--) {
        const u = j / 60;
        fin.lineTo(j * 2 * amp, wing(u) + 77 * (1 - u) ** 2);
      }
      fin.closePath();
      body(fin);
      for (let j = 0; j < 36; j++) {
        const u = j / 36,
          x = u * 120 * amp,
          y = wing(u);
        const r = new Path2D();
        r.moveTo(0, 28);
        r.quadraticCurveTo(x * 0.6, 26, x, y);
        line(r, g + "68", 0.45);
        dot(x, y + noise(j) * 41 * (1 - u) ** 2, 1.2, b);
      }
      c.restore();
    }
    c.beginPath();
    c.ellipse(0, 0, 15, 43, 0, 0, tau);
    c.fillStyle = skin;
    c.fill();
    for (const x of [-9, 9]) dot(x, -29, 2.8, "#faffff");
  } else if (rig === 2) {
    c.scale(0.97, amp);
    const flick = sin(t * 2) * 18;
    const fish = new Path2D();
    fish.moveTo(-84, 0);
    fish.bezierCurveTo(-46, -69 - v * 8, 15, -35, 69, -3);
    fish.lineTo(117, -40 + flick);
    fish.lineTo(104, flick);
    fish.lineTo(117, 39 + flick);
    fish.lineTo(69, 4);
    fish.bezierCurveTo(32, 36, -49, 66, -84, 0);
    body(fish);
    for (let j = 0; j < 36; j++) {
      const u = j / 35,
        x = -53 + u * 96,
        p = new Path2D();
      p.moveTo(x, -28 + u * 8);
      p.quadraticCurveTo(x + 16, -40, x + 35, -63 + u * 41 + sin(j * 0.31 + t) * 9);
      line(p, j % 5 ? g + "95" : b, 1.7);
    }
    for (let j = 0; j < 14; j++)
      for (let k = -4; k < 5; k++) {
        const x = -39 + j * 7,
          y = k * 7 * sqrt(1 - (j / 14) ** 2);
        dot(x + (k % 2) * 3, y, 2 + sin(t + j * 0.6 + k), j % 3 ? g + "9d" : b + "be");
      }
    dot(-55, -7, 9, col);
    dot(-57, -10, 3.6, "#ffffff");
  } else if (rig === 3) {
    c.translate(0, 76);
    for (let j = 0; j < count; j++) {
      const angle = (j / (count - 1) - 0.5) * (1.6 + 0.18 * v),
        len = (88 + noise(j) * 91) * amp;
      const fern = new Path2D();
      for (let k = 0; k <= 25; k++) {
        const q = k / 25,
          a = angle + 0.16 * q * sin(t + angle * 3 + q);
        const x = len * q * sin(a),
          y = -len * q * cos(a);
        fern.lineTo(x, y);
        if (k > 6) {
          const leaf = new Path2D();
          leaf.moveTo(x, y);
          const dx = (k % 2 ? 1 : -1) * 17;
          leaf.quadraticCurveTo(x + dx, y - 4, x + dx + 11 * sin(a), y - 17);
          line(leaf, j % 2 ? b + "86" : g + "a8", 0.95);
        }
        if (k === 25) halo(x, y, 6, b + "dc");
      }
      line(fern, j % 4 ? g + "9e" : b, 1.3);
    }
  } else if (rig === 4) {
    c.rotate(-0.45);
    c.scale(amp, 1);
    for (let j = 0; j < 12; j++)
      filament(18 * cos((j * tau) / 12), 12, 65 + noise(j) * 68, j, 12 * (j - 5));
    const mantle = new Path2D();
    mantle.moveTo(0, -123);
    mantle.quadraticCurveTo(-79, -40, -19, 24);
    mantle.quadraticCurveTo(0, 46, 19, 24);
    mantle.quadraticCurveTo(79, -40, 0, -123);
    body(mantle);
    for (const sign of [-1, 1]) {
      for (let j = 0; j < 40; j++) {
        const u = j / 40,
          p = new Path2D();
        p.moveTo(sign * 18, -96 + u * 68);
        p.lineTo(sign * (34 + 25 * sin(u * PI) + 8 * cos(t * 3 + u * 5) + v * 4), -94 + u * 77);
        line(p, j % 3 ? g + "8a" : b + "da", 1.3);
      }
      dot(18 * sign, 9, 8, ocean);
      dot(19 * sign, 7, 3, "#ffffff");
    }
    for (let j = 0; j < 20; j++) dot(6 * sin(t + j * 0.7), -95 + j * 4, 2, g);
  } else {
    for (let j = 0; j < 12; j++) filament(-45, 27, 74 + noise(j) * 51, j, -29 + 4 * j);
    c.rotate(0.19 * sin(t));
    c.scale(amp, 1);
    const shell = new Path2D();
    for (let j = 0; j <= 480; j++) {
      const a = j * 0.052,
        r = 4 * Math.exp(a * 0.126);
      shell.lineTo(r * cos(a), r * sin(a));
      if (j % 5 === 0) {
        const p = new Path2D();
        p.moveTo(0.45 * r * cos(a), 0.45 * r * sin(a));
        p.quadraticCurveTo(r * cos(a - 0.3), r * sin(a - 0.3), r * cos(a), r * sin(a));
        line(p, j % 3 ? g + "a6" : b, 0.89);
        if (j > 300) dot(r * cos(a), r * sin(a), 1.6 + 0.45 * v, b);
      }
    }
    line(shell, g + "36", 8);
    line(shell, g, 2);
    halo(0, 0, 18, b + "cf");
  }
  halo(-18 + (f.focus ?? 0) * 42, -21, 69, "#ffffff" + ["15", "47", "84"][f.beam ?? 0]);
  c.restore();
}
