import { type Edition, link, program, row, title, decode } from "./catalog";
import { download, restore, fresh } from "../vista/catalog";
export { download };
export function config(s: Edition, data: string | null = null) {
  const plan = fresh(s.base);
  const state = { plan, speed: 1, gain: 1, tone: 0 };
  try {
    const p = JSON.parse(data || "null");
    if (!p) return state;
    if (Number.isFinite(p.speed) && p.speed >= 0.25 && p.speed <= 2) state.speed = p.speed;
    if (Number.isFinite(p.gain) && p.gain >= 0.5 && p.gain <= 1.3) state.gain = p.gain;
    if ([0, 1, 2, 3].includes(p.tone)) state.tone = p.tone;
    state.plan = restore(s.base, JSON.stringify(p.plan));
  } catch {
    /* default settings */
  }
  return state;
}
export type Settings = ReturnType<typeof config>;
export const read = (key: string) => {
  try {
    return localStorage.getItem("pulse:v1:" + key);
  } catch {
    return null;
  }
};
export const save = (key: string, data: string) => {
  try {
    localStorage.setItem("pulse:v1:" + key, data);
  } catch {
    /* memory only */
  }
};
export function downloadCsv(s: Edition) {
  let data = row(["Edition", "Chapter", "Title", "Solo", "Full"]);
  program(s).forEach((k, i) => {
    data += row([
      s.name,
      i + 1,
      title(s, k),
      new URL(link(s, i, true), location.href).href,
      new URL(link(s, i), location.href).href,
    ]);
  });
  download(s.slug + ".csv", data, "text/csv");
}
export function savedList(data: string | null): string[] {
  try {
    const values: unknown = JSON.parse(data || "null");
    if (Array.isArray(values))
      return [
        ...new Set(values.filter((v): v is string => typeof v === "string" && !!decode(v)?.solo)),
      ];
  } catch {
    /* malformed data */
  }
  return [];
}
export type Preset = { start: string; picks: string[]; records: Record<string, string> };
export function preset(): Preset | undefined {
  try {
    const v = document.getElementById("pulse-start")?.textContent;
    if (v) return JSON.parse(decodeURIComponent(v));
  } catch {
    /* open the index */
  }
}
export async function portable(name: string, state: Preset) {
  let template = document;
  if (!document.getElementById("pulse-engine")) {
    const res = await fetch("../pulse.html");
    if (!res.ok) throw Error("Could not load the offline player");
    template = new DOMParser().parseFromString(await res.text(), "text/html");
  }
  const script = template.getElementById("pulse-engine"),
    style = template.getElementById("pulse-css");
  if (!script || !style) throw Error("Missing player");
  const html =
    '<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"><link rel="icon" href="data:,"><title>Pulse</title>' +
    style.outerHTML +
    '</head><body><script type="application/json" id="pulse-start">' +
    encodeURIComponent(JSON.stringify(state)) +
    "</script>" +
    script.outerHTML +
    "</body></html>";
  download(name + ".html", html, "text/html");
}
export function png(canvas: HTMLCanvasElement, name: string) {
  const a = document.createElement("a");
  a.href = canvas.toDataURL("image/png");
  a.download = name + ".png";
  a.click();
}
export function camera(old: HTMLElement, next: HTMLElement, kind: number, dir: number) {
  const step = kind % 10;
  const time = 2700 + 100 * (kind % 6);
  const mask = [
    ["inset(100% 0 0 round 11%)", "inset(0% 0 0 round 0%)"],
    ["circle(0% at 74% 44%)", "circle(112% at 74% 44%)"],
    ["polygon(0 0,0 0,-25% 100%,0 100%)", "polygon(0 0,130% 0,100% 100%,0 100%)"],
    ["inset(49% 49% round 50%)", "inset(0% 0% round 0%)"],
    ["inset(0 50%)", "inset(0 0%)"],
    ["polygon(40% 60%,40% 60%,40% 60%,40% 60%)", "polygon(50% -70%,170% 50%,50% 170%,-70% 50%)"],
    ["ellipse(0% 0% at 50% 100%)", "ellipse(150% 150% at 50% 100%)"],
    ["inset(0 0 100%)", "inset(0 0 0%)"],
    ["circle(0% at 4% 6%)", "circle(145% at 4% 6%)"],
    ["inset(50% 0 50% 0)", "inset(0% 0 0% 0)"],
  ][step];
  const pose = [
    "translateY(25%)",
    "scale(1.6)",
    "skewX(-12deg) translateX(-16%)",
    "rotate(32deg) scale(.6)",
    "perspective(1100px) rotateY(41deg)",
    "scale(1.55) rotate(24deg)",
    "translateY(42%) scale(1.2)",
    "perspective(900px) rotateX(28deg)",
    "rotate(-19deg) scale(1.3)",
    "scaleY(.65)",
  ][step];
  const timing = { duration: time, fill: "both" as const, easing: "cubic-bezier(.69,0,.19,1)" };
  const tracks = [
    old.animate(
      [
        { transform: "none", opacity: 1 },
        { transform: "translateY(" + -12 * dir + "%) scale(.88)", opacity: 0.15 },
      ],
      timing,
    ),
    next.animate([{ clipPath: mask[0] }, { clipPath: mask[1] }], timing),
  ];
  for (const el of next.querySelectorAll("canvas,.px-print"))
    tracks.push(
      el.animate([{ transform: pose }, { transform: "none" }], {
        ...timing,
        easing: "cubic-bezier(.22,.3,.17,1)",
      }),
    );
  Array.from(next.querySelectorAll(".px-copy>*")).forEach((el, i) =>
    tracks.push(
      el.animate(
        [
          { transform: "translateY(" + dir * 56 + "px)", opacity: 0 },
          { transform: "none", opacity: 1 },
        ],
        {
          ...timing,
          duration: time * 0.41,
          delay: time * (0.34 + 0.035 * Math.min(i, 6)),
          easing: "cubic-bezier(.1,.65,.2,1)",
        },
      ),
    ),
  );
  return tracks;
}
