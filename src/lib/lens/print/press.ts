export const inks = [
  { name: "Persimmon", paper: "#f4e7c8", sun: "#ed4a29", sea: "#12777b", dark: "#102f36" },
  { name: "Blue hour", paper: "#e8e4ee", sun: "#f49abc", sea: "#4969be", dark: "#101c47" },
  { name: "Kelp", paper: "#f1e8c5", sun: "#eb912c", sea: "#52865b", dark: "#153b33" },
];
type Ink = (typeof inks)[number];
const TAU = Math.PI * 2;
const mod = (v: number, m: number) => ((v % m) + m) % m;
// A line of coupled surface heights. Each impulse travels to its neighbours.
export function surface() {
  const y = new Float32Array(121),
    v = new Float32Array(121);
  return {
    y,
    drop(x: number) {
      const k = Math.round(x * 120);
      for (let i = Math.max(1, k - 5); i <= Math.min(119, k + 5); i++)
        v[i] = Math.min(7, v[i] + 5 * Math.exp(-((i - k) ** 2) / 6));
    },
    tick() {
      for (let i = 1; i < 120; i++)
        v[i] = (v[i] + 0.27 * (y[i - 1] + y[i + 1] - 2 * y[i]) - 0.031 * y[i]) * 0.962;
      for (let i = 1; i < 120; i++) y[i] += v[i];
    },
  };
}
// Eight ink silhouettes, exposed on twos.
const flight = [
  "M-30 -13 Q-11 -15 0 -3 Q10 -18 33 -20 Q10 -12 4 3 L-4 3 Q-13 -8 -30 -13",
  "M-32 -5 Q-15 -9 0 -2 Q12 -12 31 -11 Q14 -8 3 4 L-3 4 Q-14 -4 -32 -5",
  "M-32 1 Q-17 -6 0 -1 Q13 -7 32 -3 Q12 -2 3 4 L-3 4 Q-20 -1 -32 1",
  "M-26 10 Q-15 -5 0 -1 Q16 -4 31 6 Q10 2 4 4 L-5 4 Q-15 2 -26 10",
  "M-19 18 Q-16 0 0 -1 Q13 -2 23 14 Q12 5 4 4 L-4 4 Q-13 4 -19 18",
  "M-23 13 Q-16 -2 0 -1 Q15 -5 29 9 Q15 3 4 4 L-4 4 Q-14 3 -23 13",
  "M-30 -1 Q-16 -7 0 -2 Q16 -9 31 -6 Q13 -4 4 4 L-5 4 Q-17 -2 -30 -1",
  "M-32 -10 Q-11 -10 0 -3 Q9 -15 32 -15 Q13 -10 4 3 L-4 3 Q-15 -6 -32 -10",
];
export function press(canvas: HTMLCanvasElement) {
  const c = canvas.getContext("2d")!;
  const texture = document.createElement("canvas");
  texture.width = texture.height = 320;
  const g = texture.getContext("2d")!,
    grain = g.createImageData(320, 320);
  let seed = 8;
  const rand = () => (seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0) / 4294967296;
  for (let i = 0; i < grain.data.length; i += 4) {
    grain.data.fill(rand() < 0.5 ? 0 : 255, i, i + 3);
    grain.data[i + 3] = rand() ** 2 * 39;
  }
  g.putImageData(grain, 0, 0);
  const pattern = c.createPattern(texture, "repeat")!;
  const birds = flight.map((d) => new Path2D(d));
  function rect(x: number, y: number, w: number, h: number, color: string) {
    c.fillStyle = color;
    c.fillRect(x, y, w, h);
  }
  function disk(x: number, y: number, r: number, color: string) {
    c.fillStyle = color;
    c.beginPath();
    c.arc(x, y, r, 0, TAU);
    c.fill();
  }
  function shape(d: string, color: string) {
    c.fillStyle = color;
    c.fill(new Path2D(d));
  }
  function stroke(x: number, y: number, a: number, b: number, color: string, width = 1) {
    c.strokeStyle = color;
    c.lineWidth = width;
    c.beginPath();
    c.moveTo(x, y);
    c.lineTo(a, b);
    c.stroke();
  }
  function tower(p: Ink) {
    const { paper, dark, sun, sea } = p;
    shape("M-52 7 L-29 -232 H29 L55 7Z", dark);
    shape("M-48 7 L-26 -229 H23 L41 7Z", paper);
    shape("M8 -228 L24 -228 L47 6 L12 6Z", sea);
    for (const y of [-193, -93]) {
      shape(
        "M" +
          (-47 - y * 0.095) +
          " " +
          y +
          " q32 7 " +
          (94 + y * 0.19) +
          " 0 l5 48 q-37 8 " +
          (-104 - y * 0.19) +
          " 0Z",
        sun,
      );
    }
    for (let j = 0; j < 75; j++) {
      const y = -224 + j * 3,
        edge = 27 + j * 0.26;
      stroke(edge - rand() * 24, y, edge, y - 2, dark, 1.2);
    }
    for (const y of [-211, -122, -35]) rect(-12, y, 9, 18, dark);
    rect(-42, -242, 84, 12, dark);
    rect(-33, -230, 66, 7, dark);
    rect(-24, -284, 48, 44, dark);
    rect(-20, -281, 38, 34, paper);
    disk(-2, -264, 12, sun);
    for (let i = -2; i <= 2; i++) rect(i * 9 - 2, -281, 2, 35, dark);
    for (let x = -41; x < 42; x += 10) rect(x, -256, 2, 19, dark);
    rect(-43, -257, 86, 3, dark);
    shape("M-32 -283 Q-28 -302 -4 -311 L0 -331 L3 -311 Q28 -300 32 -283Z", dark);
    disk(0, -311, 5, dark);
    shape("M37 3 V-41 L81 -63 L117 -37 V5Z", paper);
    shape("M31 -39 L79 -70 L125 -42 L116 -39 L80 -60 L35 -33Z", dark);
    rect(96, -66, 11, 26, dark);
    rect(61, -27, 16, 26, sun);
    rect(89, -29, 12, 13, dark);
  }
  return (p: Ink, t: number, progress: number, waves?: Float32Array, plate = 2) => {
    seed = 387;
    const { paper, sun, dark, sea } = p;
    const H = 900,
      W = (H * canvas.width) / canvas.height,
      portrait = W < 900;
    const s = Math.min(1.18, W / (portrait ? 760 : 1250));
    const horizon = portrait ? 686 : 653,
      base = horizon - 91 * s;
    const x = W * (portrait ? 0.71 : 0.767) - progress * W * 0.11;
    c.setTransform(canvas.height / H, 0, 0, canvas.height / H, 0, 0);
    rect(0, 0, W, H, paper);
    const r = 222 * s;
    const sy = base - 177 * s + progress * 213 * s;
    disk(x + 12 * s, sy, r, sun);
    for (let j = 0; j < 92; j++) {
      const y = rand() * r * 1.9 - 0.95 * r;
      const width = Math.sqrt(r * r - y * y);
      rect(
        x + 12 * s + (rand() - 0.5) * 2 * width,
        sy + y,
        rand() * r * 0.48 - 0.24 * r,
        0.35 + rand(),
        paper,
      );
    }
    if (plate > 0) {
      c.globalAlpha = 0.44;
      for (let i = 0; i < 87; i++) {
        const px = mod(rand() * W + t * 3 - progress * 125, W);
        const y = horizon - (i % 4) * s * 52 - rand() * s * 64;
        rect(px, y, s * (15 + rand() * 120), rand() * 2.3 + 1, paper);
      }
      c.globalAlpha = 1;
      for (let i = 0; i < 2; i++) {
        c.fillStyle = i ? sea : dark;
        c.beginPath();
        c.moveTo(-2, horizon + 4);
        for (let j = 0; j <= W + 4; j += 4) {
          const a = j + progress * 84 + i * 270;
          c.lineTo(
            j,
            horizon -
              2 -
              s *
                (15 +
                  9 * Math.sin(a / 124) +
                  6 * Math.cos(a / 45) +
                  3 * Math.sin(a / 10) +
                  rand() * 5) *
                (i ? 1 : 1.76),
          );
        }
        c.lineTo(W, horizon + 6);
        c.fill();
      }
      c.save();
      c.translate(x, base);
      c.scale(s, s);
      if (plate === 2) tower(p);
      c.restore();
      for (let i = 0; i < 5; i++) {
        const k = 0.3 + rand() * 0.47;
        const dx =
          W * (portrait ? 0.11 : 0.46) +
          s * rand() * 180 +
          s * 42 * Math.sin(t * 0.17 * k + i) -
          progress * W * 0.045;
        c.save();
        c.translate(dx, base - s * (165 + rand() * 160) + Math.sin(t + i) * 5);
        c.scale(k * s, k * s);
        c.fillStyle = dark;
        c.fill(birds[(Math.floor(t * 7) + 3 * i) % 8]);
        c.restore();
      }
      c.save();
      c.translate(x, base);
      c.scale(s, s);
      const cliff = new Path2D(
        "M-515 120 L-477 96 L-428 99 L-409 81 L-352 84 L-327 64 L-289 60 L-261 36 L-213 44 L-179 27 L-125 25 L-90 5 L-65 9 L-34 -7 L58 -2 L93 -10 L176 -7 L211 -25 L239 -22 L298 -48 L357 -37 L439 -80 H3500 V164 H-515Z",
      );
      c.fillStyle = dark;
      c.fill(cliff);
      c.clip(cliff);
      for (let i = 0; i < 1180; i++) {
        const a = rand() * 1150 - 510,
          b = rand() * 238 - 102;
        stroke(
          a,
          b,
          a - 6 - rand() * 44,
          b + rand() * 16,
          rand() < 0.18 ? paper : sea,
          0.4 + rand() * 2.3,
        );
      }
      c.restore();
      rect(0, horizon, W, H - horizon, sea);
      for (let j = 0; j < 14; j++) {
        const z = j / 13;
        const line = (a: number) =>
          horizon +
          j * 9 +
          176 * z * z +
          (6 + z * 31) *
            (Math.sin(a * 0.011 + t * 0.62 + j * 0.8 + progress * 7) +
              0.44 * Math.sin(a * 0.033 - t * 0.44 + j)) -
          (waves?.[Math.round(Math.max(0, Math.min(1, a / W)) * 120)] ?? 0) * (z + 0.25);
        c.beginPath();
        c.moveTo(-2, H + 130);
        for (let a = 0; a < W + 8; a += 6) c.lineTo(a, line(a));
        c.lineTo(W + 6, H + 130);
        c.fillStyle = j % 2 ? dark : sea;
        c.fill();
        for (let i = 0; i < 100; i++) {
          const a = rand() * W,
            b = a + rand() * 55 * s;
          const y = rand() ** 3 * 27;
          stroke(
            a,
            line(a) + y,
            b,
            line(b) + y,
            i % 7 ? paper : sun,
            0.65 + rand() * (z + 1) * 1.8,
          );
        }
      }
    }
    c.setTransform(1, 0, 0, 1, 0, 0);
    c.fillStyle = pattern;
    c.fillRect(0, 0, canvas.width, canvas.height);
  };
}
