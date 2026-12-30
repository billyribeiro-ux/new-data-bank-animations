import type { Site } from "./catalog";
export type Stroke = [number, number][];
export const defaultSettings = (s: Site) => ({
  color: s.color,
  camera: s.camera,
  cut: s.cut,
  air: s.air,
  rate: 1,
  zoom: 1,
  duration: 3.25,
  note: "",
  ink: [] as Stroke[],
});
export type Settings = ReturnType<typeof defaultSettings>;
export function restore(s: Site, data: string | null) {
  const o = defaultSettings(s);
  try {
    const v = JSON.parse(data ?? "null");
    if (!v) return o;
    for (const [k, cap] of [
      ["color", 11],
      ["camera", 10],
      ["cut", 10],
      ["air", 10],
    ] as const)
      if (Number.isInteger(v[k]) && v[k] >= 0 && v[k] < cap) o[k] = v[k];
    for (const [k, lo, hi] of [
      ["rate", 0.2, 2],
      ["zoom", 0.6, 1.4],
      ["duration", 1.6, 6],
    ] as const)
      if (v[k] >= lo && v[k] <= hi && Number.isFinite(v[k])) o[k] = v[k];
    if (typeof v.note === "string") o.note = v.note.slice(0, 1200);
    if (
      Array.isArray(v.ink) &&
      v.ink.length <= 100 &&
      v.ink.every(
        (line: Stroke) =>
          Array.isArray(line) &&
          line.length <= 1200 &&
          line.every((p) => Array.isArray(p) && p.length === 2 && p.every(Number.isFinite)),
      )
    )
      o.ink = v.ink;
  } catch {
    /* Invalid saved state falls back to the edition. */
  }
  return o;
}
function mask(type: number, f: number, dir: number) {
  const n = (f * 160 - 30) * dir + (dir < 0 ? 100 : 0),
    edge = dir < 0 ? 100 : 0;
  switch (type) {
    case 0:
      return "circle(" + f * 124 + "% at " + (dir > 0 ? 71 : 29) + "% 42%)";
    case 1:
      return "inset(0 " + 50 * (1 - f) + "%)";
    case 2:
      return (
        "polygon(" + edge + "% 0," + (n + 30) + "% 0," + (n - 30) + "% 100%," + edge + "% 100%)"
      );
    case 3:
      return (
        "polygon(50% " +
        (50 - 101 * f) +
        "%," +
        (50 + 101 * f) +
        "% 50%,50% " +
        (50 + 101 * f) +
        "%," +
        (50 - 101 * f) +
        "% 50%)"
      );
    case 4:
      return (
        "polygon(" +
        edge +
        "% 0," +
        n +
        "% 0," +
        (n + dir * 29) +
        "% 50%," +
        n +
        "% 100%," +
        edge +
        "% 100%)"
      );
    case 5:
      return "inset(" + 50 * (1 - f) + "% 0)";
    case 6:
      return (
        "polygon(0 " +
        edge +
        "%,100% " +
        edge +
        "%,100% " +
        n +
        "%,70% " +
        (n - 18) +
        "%,40% " +
        (n + 22) +
        "%,0 " +
        n +
        "%)"
      );
    case 7:
      return (
        "polygon(" +
        Array.from({ length: 12 }, (_, i) => {
          const x = (i * 100) / 12,
            y = ((i + 1) * 100) / 12,
            q = Math.min(100, Math.max(0, 130 * f - i * 2.7));
          return x + "% 0," + x + "% " + q + "%," + y + "% " + q + "%," + y + "% 0";
        }).join(",") +
        ")"
      );
    case 8:
      return "inset(" + 42 * (1 - f) + "% " + 49 * (1 - f) + "% round " + 32 * (1 - f) + "%)";
    default:
      return (
        "inset(" + (dir === 1 ? 100 * (1 - f) : 0) + "% 0 " + (dir === 1 ? 0 : 100 * (1 - f)) + "%)"
      );
  }
}
export function transition(
  from: HTMLElement,
  to: HTMLElement,
  o: Settings,
  index: number,
  dir: number,
) {
  const type = (o.cut + index * 3) % 10;
  const options = {
    duration: o.duration * 1000,
    easing: "cubic-bezier(.54,.02,.12,1)",
    fill: "both" as const,
  };
  const frames = Array.from({ length: 21 }, (_, i) => ({ clipPath: mask(type, i / 20, dir) }));
  const list = [
    to.animate(frames, options),
    from.animate(
      [
        { transform: "none", opacity: 1 },
        { transform: "scale(1.14) translateX(" + dir * -4 + "%)", opacity: 0.45 },
      ],
      options,
    ),
  ];
  const art = to.querySelector(".ki-art"),
    text = to.querySelector(".ki-copy");
  if (art)
    list.push(
      art.animate(
        [{ transform: "scale(1.22) translateX(" + dir * 4 + "%)" }, { transform: "none" }],
        options,
      ),
    );
  if (text)
    list.push(
      text.animate(
        [
          { transform: "translateY(40px)", opacity: 0 },
          { transform: "translateY(40px)", opacity: 0, offset: 0.31 },
          { transform: "none", opacity: 1 },
        ],
        options,
      ),
    );
  return list;
}
