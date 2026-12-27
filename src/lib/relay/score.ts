export const gates = [
  "Undertow",
  "Oculus",
  "Pleats",
  "Venetian",
  "Circuit",
  "Sundial",
  "Envelope",
  "Ribbon",
  "Harlequin",
  "Curtain",
];
export const moves = [
  "Dolly",
  "Crane",
  "Barrel",
  "Pendulum",
  "Tracking",
  "Bow",
  "Focus",
  "Cant",
  "Swing",
  "Slip",
];
export const takes = moves.flatMap((move, i) =>
  gates.map((gate, j) => String(i * 10 + j + 1).padStart(2, "0") + "   " + gate + " / " + move),
);
export const clamp = (p: number) => Math.max(0, Math.min(1, p));
export const smooth = (p: number) => p * p * p * (10 + p * (-15 + 6 * p));
export function gate(take: number, p: number, w: number, h: number) {
  if (p >= 1) return "none";
  if (p <= 0) return "inset(100%)";
  const x = w * p,
    y = h * p,
    c = w / 2,
    d = h / 2,
    pi = Math.PI;
  let path = "";
  const rect = (a: number, b: number, l: number, r: number) => {
    path += "M" + a + " " + b + "H" + l + "V" + r + "H" + a + "Z";
  };
  switch ((take - 1) % 10) {
    case 0: {
      const b = h - y,
        k = Math.sin(pi * p) * h * 0.37;
      path =
        "M0 " +
        b +
        " C" +
        w * 0.42 +
        " " +
        (b - k) +
        " " +
        w * 0.62 +
        " " +
        (b + k) +
        " " +
        w +
        " " +
        b +
        "V" +
        h +
        "H0Z";
      break;
    }
    case 1:
      return "circle(" + Math.hypot(c, d) * p + "px at 50% 50%)";
    case 2:
      for (let i = 0; i < 9; i++) {
        const v = w / 9,
          a = i * v,
          b = v * clamp(1.6 * p - 0.075 * i);
        rect(a + (i % 2 ? v - b : 0), 0, a + (i % 2 ? v : b) + 0.2, h);
      }
      break;
    case 3:
      for (let i = 0; i < 14; i++) {
        const a = h / 14,
          b = a * clamp(p * 1.5 - (13 - i) / 26),
          m = a * (i + 0.5);
        rect(0, m - b * 0.5, w, m + b * 0.5 + 0.25);
      }
      break;
    case 4:
      for (let i = 0; i < 36; i++) {
        const a = i % 6,
          b = Math.floor(i / 6),
          f = clamp(p * 2 - (a + b) / 10);
        rect((w * a) / 6, (h * b) / 6, (w * (a + f)) / 6 + 0.3, (h * (b + f)) / 6 + 0.3);
      }
      break;
    case 5: {
      const r = Math.hypot(c, d),
        a = p * 2 * pi;
      path =
        "M" +
        c +
        " " +
        d +
        "V" +
        (d - r) +
        "A" +
        r +
        " " +
        r +
        " 0 " +
        (p > 0.5 ? 1 : 0) +
        " 1 " +
        (c + r * Math.sin(a)) +
        " " +
        (d - r * Math.cos(a)) +
        "Z";
      break;
    }
    case 6:
      path =
        "M0 0H" +
        w +
        "L" +
        c +
        " " +
        y +
        "ZM0 " +
        h +
        "L" +
        c +
        " " +
        (h - y) +
        "H" +
        w +
        "ZM0 0L" +
        x +
        " " +
        d +
        "V" +
        d +
        "L0 " +
        h +
        "ZM" +
        w +
        " 0V" +
        h +
        "L" +
        (w - x) +
        " " +
        d +
        "Z";
      break;
    case 7:
      for (let i = 0; i < 7; i++) {
        const a = (i * h) / 7,
          b = ((i + 1) * h) / 7 + 0.4,
          k = w * clamp(p * 1.4 - (0.4 * Math.abs(i - 3)) / 3),
          l = w * 0.11 * Math.sin(p * pi);
        path += "M0 " + a + "H" + (k + l) + "L" + (k - l) + " " + b + "H0Z";
      }
      break;
    case 8:
      for (let i = 0; i < 35; i++) {
        const a = (((i % 7) + 0.5) * w) / 7,
          b = ((Math.floor(i / 7) + 0.5) * h) / 5;
        path +=
          "M" +
          a +
          " " +
          (b - y / 5) +
          "L" +
          (a + x / 7) +
          " " +
          b +
          "L" +
          a +
          " " +
          (b + y / 5) +
          "L" +
          (a - x / 7) +
          " " +
          b +
          "Z";
      }
      break;
    default: {
      const a = c - x * 0.5,
        b = c + x * 0.5,
        k = w * 0.14 * Math.sin(p * pi);
      path =
        "M" +
        a +
        " 0H" +
        b +
        "Q" +
        (b + k) +
        " " +
        d +
        " " +
        b +
        " " +
        h +
        "H" +
        a +
        "Q" +
        (a - k) +
        " " +
        d +
        " " +
        a +
        " 0Z";
    }
  }
  return "path('" + path + "')";
}
export function camera(take: number, u: number) {
  const a = Math.abs(u),
    m = Math.floor((take - 1) / 10);
  const [x, y, rotation, scale, skew, blur] = [
    [0, 0, 0, 0.42, 0, 0],
    [0, -16, 0, 0.36, 0, 0],
    [0, 0, 17, 0.55, 0, 0],
    [-9, 5, 7, 0.48, 0, 0],
    [21, 0, 0, 0.45, 0, 0],
    [0, 12, -3, 0.42, 9, 0],
    [0, 0, 0, 0.2, 0, 18],
    [-3, 2, -12, 0.44, -3, 0],
    [13, -5, -6, 0.54, 5, 0],
    [-17, -3, 0, 0.58, -12, 5],
  ][m];
  return {
    transform:
      "translate(" +
      x * u +
      "%," +
      y * u +
      "%) rotate(" +
      rotation * u +
      "deg) skewX(" +
      skew * u +
      "deg) scale(" +
      (1 + scale * a) +
      ")",
    filter: blur && a ? "blur(" + blur * a + "px)" : "none",
    type:
      "translate(" +
      x * u * 2 +
      "%," +
      (y * 3 + 18) * u +
      "%) rotate(" +
      rotation * u +
      "deg) scale(" +
      (1 + scale * u) +
      ")",
    spacing: (scale * 0.45 + skew * 0.012) * a - 0.06,
  };
}
