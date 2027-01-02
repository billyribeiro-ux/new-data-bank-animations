// Side-on relay. Distances in the runner's local frame use a 100-unit
// standing figure. The near and far limbs run half a cycle apart.
const tau = Math.PI * 2;
const clamp = (v: number) => Math.min(1, Math.max(0, v));
const ease = (v: number) => {
  const x = clamp(v);
  return x * x * (3 - 2 * x);
};
const wrap = (v: number, n: number) => v - n * Math.floor(v / n);
const cream = "#ffe9c1",
  orange = "#ff5023",
  black = "#141417";
export function sprint(canvas: HTMLCanvasElement, p: number) {
  const w = canvas.clientWidth,
    h = canvas.clientHeight;
  if (!w || !h) return;
  const ratio = Math.min(devicePixelRatio, 1.7);
  if (canvas.width !== Math.round(w * ratio) || canvas.height !== Math.round(h * ratio)) {
    canvas.width = Math.round(w * ratio);
    canvas.height = Math.round(h * ratio);
  }
  const c = canvas.getContext("2d")!;
  c.setTransform(ratio, 0, 0, ratio, 0, 0);
  const portrait = w < h,
    ground = h * (portrait ? 0.48 : 0.73),
    scale = Math.min(w / 205, h / (portrait ? 284 : 187));
  const rect = (x: number, y: number, width: number, height: number, col: string) => {
    c.fillStyle = col;
    c.fillRect(x, y, width, height);
  };
  function oval(x: number, y: number, rx: number, ry: number, color: string) {
    c.fillStyle = color;
    c.beginPath();
    c.ellipse(x, y, rx, ry, 0, 0, tau);
    c.fill();
  }
  function shape(color: string, ...v: number[]) {
    c.beginPath();
    for (let i = 0; i < v.length; i += 2) c.lineTo(v[i], v[i + 1]);
    c.closePath();
    c.fillStyle = color;
    c.fill();
  }
  const segment = (x: number, y: number, a: number, b: number, r: number, color: string) => {
    c.beginPath();
    c.moveTo(x, y);
    c.lineTo(a, b);
    c.strokeStyle = color;
    c.lineWidth = r;
    c.lineCap = "round";
    c.stroke();
  };
  const center = w * (portrait ? 0.5 : 0.693) + scale * 7 * Math.sin(p * 1.5);
  const gate = Math.min(4, Math.max(1, Math.round((p + 0.5) / 4))),
    delta = p - (gate * 4 - 0.5);
  const leg = Math.min(4, Math.floor((p + 0.5) / 4));
  const world = p * scale * 440;
  const sky = [orange, "#91afab", "#ffbc49", "#96c5db", orange][leg];
  rect(0, 0, w, h, sky);
  oval(w * 0.78, h * 0.26, h * 0.19, h * 0.19, cream);
  function repeat(gap: number, parallax: number, paint: (x: number, i: number) => void) {
    const size = gap * scale,
      shift = world * parallax,
      from = Math.floor(shift / size);
    for (let i = from - 1; i <= from + Math.ceil(w / size) + 1; i++) paint(i * size - shift, i);
  }
  repeat(27, 0.08, (x, i) => {
    const height = (11 + Math.sin(i * 9) * 8 + Math.cos(i) * 6) * scale;
    rect(x, ground - height - 18 * scale, 28 * scale, height + 20 * scale, "#2814284d");
    rect(x + 3 * scale, ground - height - 26 * scale, 2 * scale, 10 * scale, "#2814284d");
  });
  c.save();
  c.translate(0, ground);
  c.scale(scale, scale);
  if (leg === 0 || leg === 4) {
    shape("#522928", 0, -10, w / scale, -50, w / scale, 0, 0, 0);
    repeat(79, 0.29, (x) => {
      const u = x / scale;
      rect(u, -106, 1.6, 98, black);
      rect(u - 12, -110, 25, 12, black);
      for (let i = 0; i < 15; i++)
        oval(u - 9 + 4.5 * (i % 5), -108 + 4 * Math.floor(i / 5), 1.35, 1.35, cream);
    });
    for (let i = 0; i < 6; i++) segment(0, -4 * i, w / scale, -20 - 4 * i, 1, "#ffd89380");
  } else if (leg === 1) {
    rect(0, -180, w / scale, 77, black);
    repeat(88, 0.55, (x) => {
      const u = x / scale;
      shape("#27343a", u, -106, u + 26, -106, u + 17, -67, u + 17, 0, u + 6, 0, u + 6, -67);
      shape("#fff9d873", u + 32, -104, u + 51, -104, u - 10, 0, u - 54, 0);
    });
  } else if (leg === 2) {
    repeat(72, 0.46, (x) => {
      const u = x / scale;
      rect(u, -44, 71, 44, "#6a2e28");
      for (let i = 0; i < 8; i++)
        shape(
          i % 2 ? cream : orange,
          u + i * 9,
          -58,
          u + i * 9 + 9,
          -58,
          u + i * 9 + 16,
          -41,
          u + i * 9 + 7,
          -41,
        );
      rect(u + 6, -39, 61, 21, "#211f22");
      for (let i = 0; i < 24; i++)
        oval(
          u + 7 + i * 2.5,
          -18 - Math.abs(Math.sin(i * 11)) * 4,
          2.5,
          2.5,
          i % 2 ? "#ffae29" : "#d13716",
        );
    });
  } else {
    rect(0, -16, w / scale, 17, "#4384a0");
    repeat(120, 0.46, (x) => {
      const u = x / scale;
      segment(u, 0, u + 60, -113, 6, "#3f5359");
      segment(u + 60, -113, u + 120, 0, 6, "#3f5359");
      rect(u, -25, 121, 3, black);
    });
  }
  rect(0, -4, w / scale, 170, leg === 1 ? "#474c51" : "#9e391f");
  for (const y of [0, 7, 19, 39, 66]) rect(0, y, w / scale, 1.1, cream);
  repeat(72, 1, (x) =>
    shape("#ffead588", x / scale, 7, x / scale + 2, 7, x / scale - 44, 66, x / scale - 50, 66),
  );
  c.restore();
  // A passing beam covers the cut behind the runners.
  const shutter = clamp(1 - Math.abs(delta) * 9);
  if (shutter > 0) rect(delta < 0 ? w * (1 - shutter) : 0, 0, w * shutter, h, "#363134");
  const phase = p * 3.25;
  const sample = (angles: number[], t: number) => {
    const s = wrap(t, 1) * angles.length,
      i = Math.floor(s),
      f = s - i;
    const at = (j: number) => angles[wrap(i + j, angles.length)];
    const a = at(-1),
      b = at(0),
      d = at(1),
      e = at(2);
    return (
      ((b + 0.5 * f * (d - a + f * (2 * a - 5 * b + 4 * d - e + f * (3 * (b - d) + e - a)))) *
        Math.PI) /
      180
    );
  };
  // A tapered limb with an illuminated leading edge and two articulated joints.
  function limb(
    x: number,
    y: number,
    angle: number,
    l: number,
    a: number,
    b: number,
    color: string,
  ) {
    c.save();
    c.translate(x, y);
    c.rotate(-angle);
    shape(color, -a, 0, -a * 0.91, l * 0.46, -b, l, b, l, a * 1.08, l * 0.37, a, 0);
    oval(0, 0, a, a, color);
    oval(0, l, b, b, color);
    shape("#ffffff21", a * 0.7, 0, a, 0, b, l, a * 0.48, l * 0.35);
    c.restore();
    return [x + l * Math.sin(angle), y + l * Math.cos(angle)];
  }
  function person(u: number, id: number, cycle: number, reach: number) {
    const kit = [cream, orange, "#e6f163", cream, "#ff8651"][id];
    const skin = ["#593029", "#68362b", "#9e573c", "#6b4239", "#542d26"][id];
    const bob = Math.cos(cycle * tau * 2) * 2.2;
    const hip = -44 + bob;
    c.save();
    c.translate(u, ground);
    c.scale(scale, scale);
    oval(-5, 1, 38 + 2 * bob, 2.5, "#1b101377");
    c.translate(0, hip);
    function legPose(t: number, front: boolean) {
      const a = sample([21, -4, -29, -44, -18, 36, 74, 65], t),
        b = sample([-7, -23, -40, -83, -133, -106, -51, -6], t);
      const tone = front ? skin : "#331e21";
      const [x, y] = limb(0, 0, a, 22, 6.3, 3.8, tone);
      limb(0, 0, a, 10, 7.6, 6.1, front ? black : "#222126");
      const [ax, ay] = limb(x, y, b, 21, 3.7, 1.85, tone);
      c.save();
      c.translate(ax, ay);
      c.rotate(Math.max(-b * 0.72, 0));
      shape(cream, -3, -2, 2, -2, 5, 1, 11, 2, 11, 4, -3, 4);
      rect(-3, 3, 14, 1.3, orange);
      c.restore();
    }
    function arm(t: number, front: boolean, extend: number) {
      const tone = front ? skin : "#321c20";
      const a = sample([-60, -10, 38, 56, 39, -15, -70, -83], t);
      const b = sample([12, 83, 131, 144, 116, 62, 19, -3], t);
      const f = Math.abs(extend),
        dest = Math.sign(extend);
      const [x, y] = limb(9, -24, a * (1 - f) + dest * 1.33 * f, 16, 4.3, 2.65, tone);
      const [px, py] = limb(x, y, b * (1 - f) + dest * 1.65 * f, 15, 2.9, 1.7, tone);
      oval(px, py, 3, 2.65, tone);
      return [u + px * scale, ground + (hip + py) * scale];
    }
    legPose(cycle + 0.5, false);
    arm(cycle + 0.5, false, 0);
    legPose(cycle, true);
    shape(kit, -7, -3, -4, -16, 3, -28, 12, -31, 17, -25, 13, -14, 6, -1);
    shape("#0004", -7, -3, 0, -22, 4, -11, 8, -9, 5, -2);
    shape(black, -7, -3, 7, -2, 6, 4, -6, 5);
    segment(10, -26, 14, -34, 7, skin);
    oval(16, -37, 6, 7.8, skin);
    shape(skin, 20, -40, 23, -35, 21, -35, 20, -30, 16, -30);
    oval(14, -41, 6.6, 4.4, black);
    segment(10, -44, 17, -45, 0.7, cream);
    if (id === 1 || id === 4) {
      oval(8, -41, 5, 5, black);
      segment(8, -42, -3, -43 + bob, 4.7, black);
    }
    segment(17, -39, 21, -39, 1.1, cream);
    const hand = arm(cycle, true, reach);
    c.restore();
    return hand;
  }
  let hand: number[];
  const z = delta / 0.78;
  if (Math.abs(z) < 1) {
    const f = ease(1 - Math.abs(z)),
      spread = (31 + z * z * 26) * scale;
    const a = person(center - spread * (1 + z), gate - 1, phase + (gate - 1) * 0.5, f);
    const b = person(center + spread * (1 - z), gate, phase + gate * 0.5, -f);
    const blend = ease(0.5 + z * 5);
    hand = a.map((v, i) => v + (b[i] - v) * blend);
  } else hand = person(center, leg, phase + leg * 0.5, 0);
  const rotation = Math.abs(z) < 1 ? ease(1 - Math.abs(z)) : 0;
  const dx = (4 + 5 * rotation) * scale,
    dy = 10 * (1 - rotation) * scale;
  for (const [width, color] of [
    [4.6, black],
    [3.5, "#ff5a11"],
    [0.65, cream],
  ] as const)
    segment(hand[0] - dx, hand[1] + dy, hand[0] + dx, hand[1] - dy, width * scale, color);
  if (leg === 4 && p > 17.3) {
    const x = center + scale * (18.65 - p) * 150;
    shape(
      cream,
      x,
      ground - 55 * scale,
      x + 4 * scale,
      ground - 55 * scale,
      x + 45 * scale,
      ground + 45 * scale,
      x + 37 * scale,
      ground + 45 * scale,
    );
  }
}
