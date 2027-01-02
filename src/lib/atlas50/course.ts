// The course is measured in chapters. At each integer the outgoing and
// incoming runners meet, with one baton interpolated between their hands.
export function course(canvas: HTMLCanvasElement, location: number, still: boolean) {
  const w = canvas.clientWidth,
    h = canvas.clientHeight,
    dpr = Math.min(2, devicePixelRatio);
  if (!w || !h) return;
  if (canvas.width !== Math.round(w * dpr) || canvas.height !== Math.round(h * dpr)) {
    canvas.width = Math.round(w * dpr);
    canvas.height = Math.round(h * dpr);
  }
  const c = canvas.getContext("2d")!;
  c.setTransform(dpr, 0, 0, dpr, 0, 0);
  c.clearRect(0, 0, w, h);
  const start = 25,
    span = w - 50,
    x = start + (span * location) / 5,
    base = h - 7;
  function line(color: string, size: number, ...coords: number[]) {
    c.strokeStyle = color;
    c.lineWidth = size;
    c.beginPath();
    for (let i = 0; i < coords.length; i += 2) c.lineTo(coords[i], coords[i + 1]);
    c.stroke();
  }
  const red = "#ff5427",
    cream = "#fff8e8";
  line("#ffffff50", 1, start, base, w - start, base);
  line(red, 3, start, base, x, base);
  for (let i = 0; i <= 100; i++) {
    const u = start + (span * i) / 100;
    line(
      i / 20 <= location ? red : "#fff7",
      i % 20 ? 1 : 2,
      u,
      base + 4,
      u,
      base - (i % 20 ? (i % 5 ? 1 : 4) : 9),
    );
  }
  c.lineCap = "round";
  c.lineJoin = "round";
  const gate = Math.round(location),
    handover = gate > 0 && gate < 5 && Math.abs(location - gate) < 0.24;
  const phase = still ? 1 : ((location * span) / 5 / 48) * Math.PI * 2;
  function athlete(u: number, angle: number, reach: number, tone: string) {
    const v = base - 21 - Math.abs(Math.sin(angle)) * 2,
      shoulder = u + 5;
    for (const side of [-1, 1]) {
      const cycle = angle + (side === 1 ? 0 : Math.PI),
        s = Math.sin(cycle),
        b = Math.cos(cycle),
        knee = u + 4 + s * 8,
        k = v + 8 - 4 * s,
        foot = knee - 6 + 6 * b,
        f = k + 8 + 3 * b;
      line(side === 1 ? tone : "#99958c", 3, u, v, knee, k, foot, f, foot + 4, f);
    }
    line(tone, 6, u, v, shoulder, v - 12);
    c.fillStyle = tone;
    c.beginPath();
    c.arc(shoulder + 2, v - 18, 4, 0, Math.PI * 2);
    c.fill();
    line(tone, 2.6, shoulder, v - 12, shoulder - 8, v - 6, shoulder - 12, v - 11);
    const grip = u + 11 + 4 * Math.cos(angle),
      gy = v - 10 + 4 * Math.sin(angle);
    const hand = [
      grip * (1 - Math.abs(reach)) + (u + reach * 17) * Math.abs(reach),
      gy * (1 - Math.abs(reach)) + (v - 9) * Math.abs(reach),
    ];
    line(
      tone,
      2.8,
      shoulder,
      v - 12,
      (shoulder + hand[0]) / 2,
      v - 4 - 4 * Math.abs(reach),
      ...hand,
    );
    return hand;
  }
  let hand: number[];
  if (handover) {
    const z = (location - gate) / 0.24,
      extension = 1 - Math.abs(z),
      gap = 17 + z * z * 21;
    const a = athlete(x - gap * (1 + z), phase, extension, z > 0 ? "#aaa" : cream);
    const b = athlete(x + gap * (1 - z), phase + Math.PI, -extension, z < 0 ? "#aaa" : cream);
    const mix = Math.min(1, Math.max(0, 0.5 + z * 4));
    hand = a.map((p, i) => p + (b[i] - p) * mix);
  } else hand = athlete(x, phase, 0, cream);
  line(red, 3.5, hand[0] - 2, hand[1] + 3, hand[0] + 3, hand[1] - 7);
}
