export const scenes = [
  "Solstice",
  "Tide table",
  "Double helix",
  "Northern lights",
  "Camellia",
  "Slipstream",
  "Orrery",
  "Wayfinder",
  "Snow field",
  "Mercury",
] as const;
export const titles = [
  "High rise",
  "Book fold",
  "Elastic",
  "Ticker",
  "Pendulum",
  "Carbon copy",
  "Scan lines",
  "Roller",
  "Split plate",
  "Converge",
] as const;
export const cues = scenes.flatMap((scene, i) =>
  titles.map((title, j) => ({ scene, title, number: 10 * i + j + 1 })),
);
export const validCue = (s: string) => /^(?:[1-9]\d?|100)$/.test(s);
export function stamp(html: string, cue: number) {
  if (!cue) return html;
  if (!validCue(String(cue)) || !html.includes("data-folio=")) throw Error("Invalid Relay cue");
  return html
    .replace("data-folio=", 'data-cue="' + cue + '" data-folio=')
    .replace("</title>", " / Cue " + cue + "</title>");
}
const palettes = [
  ["#140e26", "#a73830", "#ff9760", "#ffebaa"],
  ["#04171e", "#015363", "#04b8c4", "#b1f5db"],
  ["#100f21", "#453090", "#ff774e", "#e5c3ff"],
  ["#061425", "#20375c", "#31d0a0", "#ddfba1"],
  ["#24051d", "#841d46", "#fc6274", "#ffdaa3"],
  ["#120c09", "#432411", "#ff5617", "#e8ff65"],
  ["#051631", "#103968", "#73aef9", "#ffdc86"],
  ["#14120e", "#695e42", "#efad3e", "#fff0d5"],
  ["#0d1a2a", "#285061", "#75a9bb", "#f3fcff"],
  ["#16161a", "#444650", "#adb6c3", "#fff6da"],
];
const { sin, cos, PI, abs, floor, min, max } = Math,
  tau = 2 * PI;
const random = (i: number) => {
  const a = sin(i * 23.197 + 21.2) * 3107.391;
  return a - floor(a);
};
const unit = (v: number) => min(1, max(0, v));
const ease = (v: number) => {
  const a = unit(v);
  return a * a * (3 - 2 * a);
};
type CTX = CanvasRenderingContext2D;
function disc(c: CTX, x: number, y: number, r: number) {
  c.beginPath();
  c.arc(x, y, r, 0, tau);
  c.fill();
}
function stroke(c: CTX, x: number, y: number, x2: number, y2: number) {
  c.beginPath();
  c.moveTo(x, y);
  c.lineTo(x2, y2);
  c.stroke();
}
function art(c: CTX, i: number, w: number, h: number, t: number, seed: number) {
  const [dark, mid, lit, flash] = palettes[i],
    r = min(w, h),
    x = w * 0.5,
    y = h * 0.5;
  const back = c.createLinearGradient(0, 0, w * 0.35, h);
  back.addColorStop(0, dark);
  back.addColorStop(0.65, mid);
  back.addColorStop(1, dark);
  c.fillStyle = back;
  c.fillRect(0, 0, w, h);
  c.lineWidth = max(0.8, r * 0.0012);
  switch (i) {
    case 0: {
      const sx = w * (0.66 + 0.09 * sin(0.34 * t + seed)),
        sy = h * (0.32 + 0.08 * cos(0.75 * t));
      const halo = c.createRadialGradient(sx, sy, 0, sx, sy, 0.88 * r);
      halo.addColorStop(0, flash);
      halo.addColorStop(0.27, lit);
      halo.addColorStop(0.69, mid + "93");
      halo.addColorStop(1, mid + "00");
      c.fillStyle = halo;
      c.fillRect(0, 0, w, h);
      c.fillStyle = flash;
      disc(c, sx, sy, 0.17 * r);
      for (let k = 0; k < 8; k++) {
        c.fillStyle = dark + (20 + 28 * k).toString(16);
        c.beginPath();
        c.moveTo(-1, h);
        for (let a = 0; a <= w + 5; a += 4) {
          const b = (a / r + t * (k + 1) * 0.018 + seed * 0.007) * 4.7 + k * 19;
          c.lineTo(
            a,
            h * (0.49 + k * 0.064) +
              r *
                (0.095 * sin(b) + 0.047 * sin(b * 2.37) + 0.013 * sin(b * 7) + 0.002 * cos(b * 57)),
          );
        }
        c.lineTo(w, h);
        c.fill();
      }
      c.fillStyle = flash + "99";
      for (let j = 0; j < 100; j++)
        disc(
          c,
          ((random(j + seed) + 0.032 * t) % 1) * w,
          h * random(310 + j) + sin(t + j) * 11,
          random(j * 7) * r * 0.002,
        );
      break;
    }
    case 1: {
      for (let k = 0; k < 90; k++) {
        const z = k / 89,
          depth = h * (0.25 + 0.78 * z);
        c.strokeStyle = k % 9 === 0 ? flash : lit;
        c.globalAlpha = 0.17 + 0.6 * z;
        c.beginPath();
        for (let a = -4; a <= w + 6; a += 5) {
          const b = (a / r) * 4.5 + seed * 0.04;
          const swell =
            sin(b + t * 1.5 + z * 4) +
            0.45 * sin(b * 1.8 - z * 7 - t * 1.05) +
            0.35 * cos(b * 0.7 + t + z * 6);
          c.lineTo(a, depth + r * 0.135 * swell);
        }
        c.stroke();
      }
      break;
    }
    case 2: {
      c.translate(x, y);
      c.rotate(-0.25);
      for (let side = -1; side <= 1; side += 2)
        for (let j = -96; j <= 96; j++) {
          const a = j * 0.113 + t * 2 + seed,
            z = sin(a) * side,
            l = cos(a) * r * 0.36 * side,
            b = j * r * 0.017;
          if (abs(b) > x + r * 0.25) continue;
          c.globalAlpha = 0.5 + 0.42 * z;
          c.fillStyle = side === 1 ? flash : lit;
          if (side === 1) {
            c.strokeStyle = flash + "5e";
            stroke(c, b, l, b, -l);
          }
          disc(c, b, l, r * (0.008 + 0.005 * z));
        }
      break;
    }
    case 3: {
      c.fillStyle = "#efffffb0";
      for (let j = 0; j < 240; j++)
        disc(c, w * random(j + seed), h * random(j + 300), r * 0.0016 * random(j));
      c.globalCompositeOperation = "lighter";
      for (let j = -24; j <= 220; j++) {
        const b = j * 0.031 + t * 0.55 + seed * 0.008,
          m = h * (0.51 + 0.145 * sin(b) + 0.09 * sin(2.7 * b + t));
        c.save();
        c.translate((j * w) / 200, m);
        c.transform(1, 0, -0.28 + 0.17 * sin(b), 0.85 + sin(4 * b) * 0.33, 0, 0);
        const local = c.createLinearGradient(0, -h * 0.6, 0, 0);
        local.addColorStop(0, mid + "00");
        local.addColorStop(0.78, lit + "22");
        local.addColorStop(0.97, flash + "3e");
        local.addColorStop(1, lit + "00");
        c.fillStyle = local;
        c.fillRect(0, -h * 0.6, w * 0.013, h * 0.6);
        c.restore();
      }
      break;
    }
    case 4: {
      c.translate(x + r * 0.15 * cos(t), y);
      c.rotate(t * 0.18 + seed);
      for (let j = 115; j > 0; j--) {
        const k = j / 115,
          l = r * (0.06 + 0.84 * k) * (0.85 + 0.1 * cos(3 * k + t * 2)),
          f = l * (0.16 + 0.08 * sin(j * 0.4 + t));
        c.rotate(2.39996);
        const g = c.createLinearGradient(0, 0, l, f);
        g.addColorStop(0, dark);
        g.addColorStop(0.8, mid);
        g.addColorStop(1, lit);
        c.fillStyle = g;
        c.strokeStyle = flash + "8f";
        c.beginPath();
        c.moveTo(0, 0);
        c.bezierCurveTo(0.33 * l, -f, 1.07 * l, -f, l, 0);
        c.bezierCurveTo(0.95 * l, f, 0.61 * l, f, 0, 0);
        c.fill();
        c.stroke();
      }
      break;
    }
    case 5: {
      const x0 = w * (0.53 + 0.18 * sin(t * 0.87)),
        y0 = h * (0.42 + 0.09 * sin(t * 0.53));
      for (let j = 0; j < 380; j++) {
        const angle = random(j + seed) * tau + t * 0.09;
        const m = (random(j + 80) + t * (0.21 + random(j + 9) * 0.36)) % 1;
        const z = 0.023 + 1.5 * m * m * m;
        c.lineWidth = r * 0.004 * z + 0.3;
        c.strokeStyle = j % 6 === 0 ? flash : lit;
        c.globalAlpha = m;
        const a = cos(angle) * w,
          b = sin(angle) * h;
        stroke(c, x0 + a * z, y0 + b * z, x0 + a * z * (1 + 0.7 * m), y0 + b * z * (1 + 0.7 * m));
      }
      break;
    }
    case 6: {
      c.translate(x, y);
      c.rotate(-0.36);
      for (let j = 1; j <= 12; j++) {
        const a = t * (1.7 / j + 0.04) + j * 2.7 + seed,
          b = j * r * 0.077;
        c.lineWidth = j % 3 ? 1 : 2;
        c.strokeStyle = lit + "80";
        c.beginPath();
        c.ellipse(0, 0, b, b * 0.65, 0, 0, tau);
        c.stroke();
        c.fillStyle = j % 2 ? lit : flash;
        disc(c, b * cos(a), b * 0.65 * sin(a), r * (0.013 + 0.009 * sin(j * 4)));
        if (j % 3 === 0) {
          c.beginPath();
          c.ellipse(0, 0, b, b * 0.65, 0, a - 0.61, a);
          c.strokeStyle = flash;
          c.stroke();
        }
      }
      for (let j = 0; j < 144; j++) {
        c.rotate(tau / 144);
        stroke(c, 0.44 * r, 0, (j % 6 ? 0.448 : 0.473) * r, 0);
      }
      break;
    }
    case 7: {
      const step = r / 12;
      for (let row = -1; row < h / step + 1; row++)
        for (let col = -1; col < w / step + 1; col++) {
          const a = (sin(row * 0.42 + col * 0.25 - t * 2) + cos(col * 0.45 + t + seed)) * 0.5;
          c.save();
          c.translate((col + 0.5) * step, (row + 0.5) * step);
          c.rotate(PI * ease(a + 0.5));
          c.strokeStyle = a > 0.65 ? flash : a > 0 ? lit : mid;
          c.lineWidth = step * 0.14;
          c.beginPath();
          c.moveTo(-step * 0.22, -step * 0.28);
          c.lineTo(step * 0.14, 0);
          c.lineTo(-step * 0.22, step * 0.28);
          c.stroke();
          c.restore();
        }
      break;
    }
    case 8: {
      const glow = c.createRadialGradient(0.28 * w, 0.28 * h, 0, 0.28 * w, 0.28 * h, r * 0.7);
      glow.addColorStop(0, flash + "90");
      glow.addColorStop(1, lit + "00");
      c.fillStyle = glow;
      c.fillRect(0, 0, w, h);
      for (let j = 0; j < 750; j++) {
        const z = random(j * 7 + seed),
          p = (random(160 + j) + t * (0.045 + z * 0.22)) % 1;
        const a = (random(j) + t * 0.03 + sin(p * 6 + j) * 0.055 + 0.1 * p + 1) % 1;
        c.fillStyle = flash;
        c.globalAlpha = (0.18 + z * 0.7) * sin(p * PI);
        disc(c, a * w, p * h, r * (0.001 + 0.007 * z ** 5));
      }
      break;
    }
    case 9: {
      for (let j = 120; j >= 1; j--) {
        const a = j / 120,
          b = a * r * 0.97;
        c.beginPath();
        for (let k = 0; k <= 120; k++) {
          const theta = (k * tau) / 120,
            d =
              b *
              (1 + 0.1 * cos(theta * 4 - t * 2 + a * 7) + 0.07 * sin(3 * theta + a * 3 + seed + t));
          c.lineTo(x + d * cos(theta) * 1.38, y + d * sin(theta) * 0.86);
        }
        const m = 0.5 + 0.5 * sin(18 * a - t * 3 + 2 * sin(a * 9 + t));
        c.fillStyle = m > 0.72 ? lit : dark;
        c.strokeStyle = m > 0.89 ? flash : mid;
        c.globalAlpha = 0.15 + 0.55 * m;
        c.fill();
        c.stroke();
      }
    }
  }
}

function type(
  c: CTX,
  style: number,
  label: string,
  w: number,
  h: number,
  p: number,
  accent: string,
) {
  const fonts = [
    "bold 100px Arial",
    "italic 100px Georgia",
    "bold 100px Arial",
    "bold 100px monospace",
    "100px Georgia",
    "bold 100px Arial",
    "bold 100px Arial",
    "italic 100px Georgia",
    "bold 100px Arial",
    "100px Georgia",
  ];
  const text = style === 1 || style === 4 || style === 7 ? label : label.toUpperCase();
  c.font = fonts[style];
  c.textBaseline = "middle";
  c.textAlign = "center";
  const width = c.measureText(text).width;
  const scale = min((w * 0.79) / Math.max(60, width), (h * 0.21) / 100);
  c.translate(w * 0.5, h * 0.5);
  c.scale(scale, scale);
  c.fillStyle = "#fffbee";
  c.strokeStyle = accent;
  c.lineWidth = 1.2;
  const a = ease((p - 0.1) / 0.36),
    b = ease((p - 0.53) / 0.38),
    m = 1 - a - b;
  const glyphs = Array.from(text),
    step = width / Math.max(glyphs.length, 1);
  if (style === 3) {
    c.save();
    c.translate((p - 0.5) * -width * 0.99, 0);
    c.rotate(-0.075);
    for (let j = -3; j <= 3; j++)
      if (j === 0) c.fillText(text, 0, 0);
      else c.strokeText(text, (width + 105) * j, 0);
    c.restore();
    return;
  }
  if (style === 5) {
    for (let j = 4; j >= 0; j--) {
      c.globalAlpha = 1 - j * 0.17;
      if (j) c.strokeText(text, j * (11 + 20 * m), -j * (12 + 18 * sin(p * PI)));
      else c.fillText(text, 0, 0);
    }
    return;
  }
  if (style === 6 || style === 8) {
    const count = style === 6 ? 13 : 2;
    for (let j = 0; j < count; j++) {
      const side = j % 2 ? -1 : 1;
      c.save();
      c.beginPath();
      c.rect(-width * 2, -70 + (j * 140) / count, width * 4, 140 / count + 0.2);
      c.clip();
      c.translate(side * (m * width * 0.69 + (style === 6 ? 10 * sin(14 * p + 0.85 * j) : 4)), 0);
      c.fillText(text, 0, 0);
      c.restore();
    }
    return;
  }
  let cursor = -width / 2;
  for (const [i, l] of glyphs.entries()) {
    const s = i / Math.max(1, glyphs.length - 1);
    const enter = ease((p - 0.045 - s * 0.18) / 0.255),
      exit = ease((p - 0.51 - s * 0.14) / 0.25),
      shift = 1 - enter - exit;
    const g = c.measureText(l).width;
    c.save();
    c.translate(cursor + g / 2, 0);
    cursor += g;
    switch (style) {
      case 0:
        c.translate(0, shift * 170);
        break;
      case 1:
        c.translate(0, shift * 35);
        c.transform(max(0.03, 1 - abs(shift)), 0.75 * shift, 0, 1, 0, 0);
        break;
      case 2:
        c.translate((i - glyphs.length / 2) * step * (0.85 * shift + 0.22 * sin(15 * p)), 0);
        c.scale(1, 1.18 + 0.13 * cos(13 * p));
        break;
      case 4:
        c.translate(0, -120);
        c.rotate(0.35 * sin(s * 6 + p * 7) + 1.4 * shift);
        c.translate(0, 120);
        break;
      case 7:
        c.translate(0, 65 * sin(shift * 2 + s * 0.92 - 0.46));
        c.scale(1, Math.max(0.08, cos(shift * 1.4 + s * 0.92 - 0.46)));
        break;
      case 9:
        c.translate((s - 0.5) * width * m, 28 * (s - 0.5));
        c.rotate(shift * PI);
        c.scale(1 + 0.33 * m, 1 + 0.33 * m);
        break;
    }
    c.globalAlpha = 0.1 + 0.9 * unit(enter - exit);
    c.fillText(l, 0, 0);
    c.restore();
  }
}
export function paintCue(
  canvas: HTMLCanvasElement,
  n: number,
  p: number,
  label: string,
  chapter: number,
  reverse = false,
) {
  const cue = cues[n - 1];
  if (!cue) return;
  const c = canvas.getContext("2d")!,
    w = canvas.width,
    h = canvas.height;
  const scene = floor((n - 1) / 10),
    style = (n - 1) % 10;
  c.save();
  c.clearRect(0, 0, w, h);
  c.save();
  if (reverse) {
    c.translate(w, 0);
    c.scale(-1, 1);
  }
  art(c, scene, w, h, p * 3.6, chapter * 13);
  c.restore();
  const [dark, , , accent] = palettes[scene];
  const shade = c.createLinearGradient(0, 0, 0, h);
  shade.addColorStop(0, dark + "40");
  shade.addColorStop(0.52, dark + "91");
  shade.addColorStop(1, dark + "88");
  c.fillStyle = shade;
  c.fillRect(0, 0, w, h);
  c.save();
  type(c, style, label, w, h, p, accent);
  c.restore();
  const px = min(h * 0.033, w * 0.029),
    y = h * 0.81,
    x = w * 0.08,
    l = w * 0.84;
  c.font = "bold " + px + "px monospace";
  c.fillStyle = accent;
  c.textBaseline = "bottom";
  c.fillText(String(chapter).padStart(2, "0") + "   /   " + cue.scene.toUpperCase(), x, y);
  c.textAlign = "right";
  c.fillText(cue.title.toUpperCase(), w - x, y);
  c.fillStyle = accent + "55";
  c.fillRect(x, y + px * 0.6, l, 2);
  c.fillStyle = accent;
  c.fillRect(x, y + px * 0.6, l * p, 2);
  c.restore();
}
