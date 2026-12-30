import { decode, program, url, title, type Site } from "./catalog";
import { download } from "../vista/catalog";
export { download };
export function csv(s: Site) {
  const rows = program(s.id).map((k, i) => [
    s.id,
    i + 1,
    title(k),
    new URL(url(s.id, i, true), location.href).href,
    new URL(url(s.id, i), location.href).href,
  ]);
  download(
    "kino-" + s.id + ".csv",
    "Edition,Chapter,Title,Solo,Full\n" +
      rows
        .map((r) => r.map((v) => '"' + String(v).replaceAll('"', '""') + '"').join(","))
        .join("\n"),
    "text/csv",
  );
}
export const load = (key: string) => {
  try {
    return localStorage.getItem("kino:v1:" + key);
  } catch {
    return null;
  }
};
export function persist(key: string, value: string) {
  try {
    localStorage.setItem("kino:v1:" + key, value);
  } catch {
    /* transient */
  }
}
export function saved(raw: string | null) {
  try {
    const arr = JSON.parse(raw ?? "null");
    if (Array.isArray(arr))
      return [
        ...new Set(arr.filter((x): x is string => typeof x === "string" && !!decode(x)?.solo)),
      ];
  } catch {
    /* ignore bad data */
  }
  return [];
}
export type Bundle = { route: string; reel: string[]; states: Record<string, string> };
export function readBundle(): Bundle | undefined {
  const v = document.body.dataset.kino;
  if (v)
    try {
      return JSON.parse(decodeURIComponent(v));
    } catch {
      return;
    }
}
export async function portable(filename: string, bundle: Bundle) {
  let template = document;
  if (!document.getElementById("kino-engine")) {
    const res = await fetch("../kino.html");
    if (!res.ok) throw Error();
    template = new DOMParser().parseFromString(await res.text(), "text/html");
  }
  const engine = template.getElementById("kino-engine"),
    css = template.getElementById("kino-css");
  if (!engine || !css) throw Error();
  const html =
    '<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><link rel="icon" href="data:,"><title>Kino</title>' +
    css.outerHTML +
    '</head><body data-kino="' +
    encodeURIComponent(JSON.stringify(bundle)) +
    '">' +
    engine.outerHTML +
    "</body></html>";
  download(filename + ".html", html, "text/html");
}
