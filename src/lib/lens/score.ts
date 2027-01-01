export type Film = {
  id: number;
  group: number;
  variant: number;
  slug: string;
  name: string;
  intro: string;
  colors: string[];
  sections: { title: string; body: string }[];
};
export const clamp = (v: number, a = 0, b = 1) => Math.max(a, Math.min(b, v));
export const pad = (v: number, n = 2) => String(v).padStart(n, "0");
export const count = 24;
export function url(s: Pick<Film, "slug">, n = 0, solo = false) {
  return (
    "/lens/" + s.slug + "/" + (solo ? "?solo=" + pad(n + 1) : n > 0 ? "?chapter=" + (n + 1) : "")
  );
}
export function position(q: URLSearchParams) {
  const solo = q.has("solo"),
    val = q.get(solo ? "solo" : "chapter");
  const valid = val === null || (/^\d{1,2}$/.test(val) && +val > 0 && +val <= count);
  return { solo, valid, index: val && valid ? Number(val) - 1 : 0 };
}
export const tracks = [
  "Truck",
  "Ascent",
  "Revolve",
  "Dive",
  "Rack focus",
  "Parallax",
  "Sway",
  "Traverse",
  "Dolly",
  "Tilt",
];
export const tempos = [
  "Linear",
  "Feather",
  "Sine",
  "Accelerate",
  "Decelerate",
  "Coast",
  "Late rise",
  "Early rise",
  "Cushion",
  "Double beat",
];
export const forms = [
  "Disc",
  "Curtains",
  "Letterbox",
  "Diamond",
  "Venetian",
  "Diagonal",
  "Iris",
  "Cross",
  "Shutters",
  "Split field",
  "Chevron",
  "Crescent",
  "Scallop",
  "Picket",
  "Contour",
  "Pinwheel",
  "Kite",
  "Cascade",
  "Spine",
  "Vortex",
  "Steps",
  "Ripple",
  "Fan",
  "Gates",
  "Braid",
];
export const directions = [
  "Advance",
  "Rise",
  "Fall",
  "East",
  "West",
  "Bank",
  "Counterturn",
  "Shear",
  "Unfold",
  "Hinge",
];
export const typography = [
  "Cut",
  "Fade",
  "Lift",
  "Settle",
  "Orbit",
  "Stretch",
  "Breathe",
  "Scan",
  "Drop",
  "Pivot",
];
export const rhythms = [
  "Line",
  "Words",
  "Letters",
  "Reverse",
  "Centre",
  "Edges",
  "Odd",
  "Thirds",
  "Crest",
  "Ripple",
];
const { sin, cos, PI, abs } = Math;
export function timing(k: number, t: number) {
  switch (k) {
    case 1:
      return t * t * (3 - 2 * t);
    case 2:
      return (1 - cos(PI * t)) * 0.5;
    case 3:
      return t ** 1.62;
    case 4:
      return 1 - (1 - t) ** 1.62;
    case 5:
      return t + 0.095 * sin(PI * 2 * t);
    case 6:
      return t * t * (2 - t);
    case 7:
      return t + t * t * (1 - t);
    case 8:
      return t * t * t * (10 + t * (-15 + 6 * t));
    case 9:
      return t - 0.054 * sin(4 * PI * t);
    default:
      return t;
  }
}
export function plan(s: Pick<Film, "variant" | "group">, n: number) {
  const { variant: v, group: g } = s;
  return {
    track: (g + v + 3 * n) % 10,
    tempo: (Math.floor(g / 2) + 2 * v + 7 * n) % 10,
    form: (v + 7 * n + g * 3) % 25,
    move: (g + n * 3) % 10,
    type: (v + g + n) % 10,
    rhythm: (Math.floor(v / 5) + g + n * 3) % 10,
  };
}
export function sample(k: number, p: number, velocity: number) {
  const turn = sin(PI * p),
    beat = turn * turn,
    swing = sin(p * 2 * PI),
    t = velocity;
  let dx = 0,
    dy = 0,
    z = 1,
    deg = 0,
    blur = 0;
  switch (k) {
    case 0:
      dx = 6 * turn;
      z += 0.17 * beat;
      break;
    case 1:
      dy = -5 * turn;
      z += 0.12 * beat;
      deg = 2 * turn;
      break;
    case 2:
      dx = 2.3 * swing;
      dy = 3.7 * turn;
      deg = 7 * turn;
      break;
    case 3:
      z += 0.36 * beat;
      dy = 6 * beat;
      break;
    case 4:
      blur = 5 * beat;
      z += 0.11 * beat;
      break;
    case 5:
      dx = -5 * turn - 1.8 * t;
      dy = -2 * swing;
      break;
    case 6:
      deg = -5 * turn;
      dx = 2.3 * swing;
      dy = 1.6 * turn;
      break;
    case 7:
      dx = 7 * swing;
      z += 0.09 * beat;
      break;
    case 8:
      z += 0.22 * beat + 0.05 * abs(t);
      deg = 3.5 * swing;
      break;
    case 9:
      dy = 3 * turn;
      dx = 4 * turn;
      deg = -6 * turn;
      break;
  }
  return { dx, dy, blur, deg, z: z + Math.max(abs(dx), abs(dy)) * 0.021 + abs(deg) * 0.028 };
}
export function typeTransform(k: number, u: number) {
  const d = abs(u);
  switch (k) {
    case 0:
      return "translateY(" + u * 85 + "%) skewX(" + -u * 12 + "deg)";
    case 1:
      return "translateX(" + u * 32 + "%)";
    case 2:
      return "translateY(" + u * 104 + "%) rotate(" + u * 5 + "deg)";
    case 3:
      return "perspective(460px) rotateX(" + u * 86 + "deg)";
    case 4:
      return "rotate(" + u * 33 + "deg) translateX(" + 20 * u + "%)";
    case 5:
      return "scale(" + (1 + d * 0.52) + "," + (1 - d * 0.65) + ")";
    case 6:
      return "scale(" + (1 + 0.38 * u) + ")";
    case 7:
      return "skewX(" + 18 * u + "deg) translateX(" + u * 90 + "%)";
    case 8:
      return "translateY(" + -76 * u + "%) scale(" + (1 - 0.28 * d) + ")";
    default:
      return "perspective(400px) rotateY(" + u * 80 + "deg)";
  }
}
export function lag(r: number, i: number, total: number, w: number) {
  const t = i / Math.max(1, total - 1);
  return [
    0,
    (w % 5) / 5,
    t,
    1 - t,
    abs(2 * t - 1),
    1 - abs(2 * t - 1),
    i % 2,
    (i % 3) * 0.5,
    sin(PI * t),
    0.5 + 0.5 * cos(4 * PI * t),
  ][r];
}
export function veil(form: number, move: number, t: number) {
  const v = clamp(t),
    d = 1 - v,
    h = 50 * v,
    b = 50 - h,
    l = 100 - b;
  const poly = (points: string[]) => "polygon(" + points.join(",") + ")";
  const pt = (x: number, y: number) => x.toFixed(2) + "% " + y.toFixed(2) + "%";
  function band(N: number, f: (x: number) => number, vertical = false) {
    const a = [],
      b = [];
    for (let i = 0; i <= N; i++) {
      const x = (i * 100) / N,
        y = f(i / N);
      a.push(vertical ? pt(y - h, x) : pt(x, y - h));
      b.unshift(vertical ? pt(y + h, x) : pt(x, y + h));
    }
    return poly([...a, ...b]);
  }
  function star(N: number, f: (x: number) => number, phase = 0) {
    return poly(
      Array.from({ length: N }, (_, i) => {
        const a = (i * 2 * PI) / N + phase;
        const r = v * (74 + d * f(i / N));
        return pt(50 + cos(a) * r, 50 + sin(a) * r);
      }),
    );
  }
  function stripe(N: number, vertical = false) {
    const out = [];
    for (let i = 0; i < N; i++) {
      const y = (i * 100) / N,
        z = y + (100 / N) * (i % 2 ? v : v ** 0.4);
      for (const [a, j] of [
        [0, y],
        [100 * v, y],
        [100 * v, z],
        [0, z],
      ])
        out.push(vertical ? pt(j, a) : pt(a, j));
    }
    return poly(out);
  }
  let clip = "";
  switch (form) {
    case 0:
      clip = "circle(" + 73 * v + "%)";
      break;
    case 1:
      clip = "inset(0 " + b + "%)";
      break;
    case 2:
      clip = "inset(" + b + "% 0)";
      break;
    case 3:
      clip = poly([
        pt(50, 50 - 102 * v),
        pt(50 + 102 * v, 50),
        pt(50, 50 + 102 * v),
        pt(50 - 102 * v, 50),
      ]);
      break;
    case 4:
      clip = band(12, (x) => 50 + d * 25 * (Math.round(x * 12) % 2 ? -1 : 1));
      break;
    case 5:
      clip = band(1, (x) => 50 + d * (x - 0.5) * 100);
      break;
    case 6:
      clip = "inset(" + b + "% round " + d * 50 + "%)";
      break;
    case 7:
      clip = poly(
        [
          [b, 0],
          [l, 0],
          [l, b],
          [100, b],
          [100, l],
          [l, l],
          [l, 100],
          [b, 100],
          [b, l],
          [0, l],
          [0, b],
          [b, b],
        ].map((a) => pt(a[0], a[1])),
      );
      break;
    case 8:
      clip = stripe(12);
      break;
    case 9:
      clip = "ellipse(" + 90 * v + "% " + 73 * v + "% at 50% 45%)";
      break;
    case 10:
      clip = band(2, (x) => 50 + d * 64 * abs(x - 0.5), true);
      break;
    case 11:
      clip = band(24, (x) => 50 - d * 40 * sin(x * PI), true);
      break;
    case 12:
      clip = band(64, (x) => 50 + d * 18 * abs(sin(5 * PI * x)));
      break;
    case 13:
      clip = band(14, (x) => 50 + d * 31 * (Math.round(14 * x) % 2), true);
      break;
    case 14:
      clip = band(36, (x) => 50 + d * (12 * sin(x * 6 * PI) + 14 * cos(x * PI)));
      break;
    case 15:
      clip = star(48, (x) => -52 * ((x * 8) % 1), d * PI);
      break;
    case 16:
      clip = star(6, (x) => 45 * cos(2 * PI * x), PI / 2);
      break;
    case 17:
      clip = band(50, (x) => 50 + d * 40 * ((x * 5) % 1));
      break;
    case 18:
      clip = band(8, (x) => 50 + d * 17 * cos(x * 4 * PI), true);
      break;
    case 19:
      clip = star(44, (x) => 50 * sin(x * 10 * PI), d * 3);
      break;
    case 20:
      clip = band(20, (x) => 50 + d * 7 * Math.floor(9 * x), true);
      break;
    case 21:
      clip = star(60, (x) => 34 * cos(x * 20 * PI));
      break;
    case 22:
      clip = poly([
        pt(0, 0),
        pt(100, 0),
        pt(100, v * 100),
        pt(50, v * 100 - d * 60),
        pt(0, v * 100),
      ]);
      break;
    case 23:
      clip = stripe(6, true);
      break;
    default:
      clip = band(30, (x) => 50 + d * 27 * sin(6 * x * PI), true);
  }
  const transform = [
    "scale(" + (1 - 0.35 * d) + ")",
    "translateY(" + d * 100 + "%)",
    "translateY(" + -d * 100 + "%)",
    "translateX(" + d * 100 + "%)",
    "translateX(" + -d * 100 + "%)",
    "rotate(" + d * 37 + "deg)",
    "rotate(" + -d * 94 + "deg)",
    "skewX(" + d * 42 + "deg)",
    "scaleX(" + v + ")",
    "perspective(800px) rotateX(" + d * 83 + "deg)",
  ][move];
  return { clip: v === 1 ? "inset(0%)" : clip, transform };
}
export function directory(s: Film, origin: string) {
  const rows = s.sections.map((sec, i) => {
    const h = plan(s, i);
    return [
      s.name,
      sec.title,
      i + 1,
      tracks[h.track],
      tempos[h.tempo],
      forms[h.form],
      directions[h.move],
      typography[h.type],
      rhythms[h.rhythm],
      origin + url(s, i, true),
      origin + url(s, i),
    ];
  });
  return (
    [
      [
        "Project",
        "Title",
        "Section",
        "Track",
        "Tempo",
        "Mask",
        "Motion",
        "Type",
        "Timing",
        "Solo",
        "Full",
      ],
      ...rows,
    ]
      .map((row) => row.map((field) => '"' + String(field).replaceAll('"', '""') + '"').join(","))
      .join("\n") + "\n"
  );
}
