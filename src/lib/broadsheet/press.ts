import font from "@fontsource-variable/roboto-flex/files/roboto-flex-latin-full-normal.woff2?url";

export const sections = [
  "Shop window",
  "Pick a gig",
  "Headliner",
  "Box office",
  "Type bed",
  "Billing order",
  "Image plate",
  "Paper stock",
  "Second ink",
  "Registration",
  "Pull a print",
  "Street test",
  "Compare proofs",
  "Preflight",
  "Print room",
  "Colophon",
];
export const stocks = [
  ["Butter", "#ffdb48"],
  ["Salt", "#f4efdf"],
  ["Petal", "#f9a5ca"],
  ["Pool", "#84d9ec"],
  ["Tangerine", "#ff8149"],
  ["Acid", "#d0ee56"],
];
export const inks = [
  ["Poppy", "#f43920"],
  ["Cobalt", "#2453f6"],
  ["Plum", "#812ba5"],
  ["Fern", "#00876b"],
  ["Candy", "#ff3898"],
];
export const plates = ["Horn", "Orbit", "Tide"];
export const pad = (n: number) => String(n).padStart(2, "0");
export const jobs = [
  {
    first: "Low",
    last: "Brass",
    place: "The Foundry",
    city: "Bristol",
    date: "2027-05-07",
    time: "20:30",
    plate: 0,
    stock: 0,
    ink: 0,
    width: 145,
    weight: 960,
    top: 53,
    zoom: 100,
    offset: 6,
  },
  {
    first: "Sub",
    last: "Static",
    place: "Unit 16",
    city: "Sheffield",
    date: "2027-05-14",
    time: "22:00",
    plate: 1,
    stock: 2,
    ink: 1,
    width: 109,
    weight: 860,
    top: 35,
    zoom: 100,
    offset: -5,
  },
  {
    first: "Wave",
    last: "Room",
    place: "The Jetty",
    city: "Margate",
    date: "2027-05-21",
    time: "19:00",
    plate: 2,
    stock: 3,
    ink: 2,
    width: 136,
    weight: 630,
    top: 46,
    zoom: 100,
    offset: 8,
  },
];
export type Job = (typeof jobs)[number];
export function day(s: string) {
  const date = new Date(s + "T12:00:00");
  if (!Number.isFinite(date.getTime())) return "DATE TBC";
  return new Intl.DateTimeFormat("en-GB", {
    weekday: "short",
    day: "2-digit",
    month: "short",
    year: "numeric",
  })
    .format(date)
    .toUpperCase()
    .replace(",", "");
}
export const key = "broadsheet-gig-v1";
export function restore(s: string | null): Job | undefined {
  if (!s) return;
  const obj = JSON.parse(s);
  if (!obj || typeof obj !== "object") return;
  const job = { ...jobs[0] };
  for (const k of Object.keys(job) as (keyof Job)[]) {
    if (typeof obj[k] !== typeof job[k]) return;
    if (typeof obj[k] === "string" && obj[k].length > 48) return;
    Object.assign(job, { [k]: obj[k] });
  }
  if (!stocks[job.stock] || !inks[job.ink] || !plates[job.plate]) return;
  return job;
}
export function watch(root: HTMLElement, setCurrent: (n: number) => void) {
  const reduce = matchMedia("(prefers-reduced-motion: reduce)");
  const nodes = Array.from(root.querySelectorAll<HTMLElement>("section[id]"));
  const cover = root.querySelector<HTMLElement>(".window");
  const sheets = Array.from(root.querySelectorAll<HTMLElement>(".fan .sample")).reverse();
  const rack = Array.from(root.querySelectorAll<HTMLElement>(".rack .gig"));
  const clamp = (value: number) => Math.max(0, Math.min(1, value));
  let id = 0;
  let prior = -1;
  // Measure the untransformed parents. Only the inner prints move.
  function measure() {
    prior = -1;
    if (cover && rack.length) {
      const spread = innerWidth > 760 && !reduce.matches;
      root.classList.toggle("spread", spread);
      for (const [i, sheet] of sheets.entries()) {
        const from = sheet.getBoundingClientRect(),
          to = rack[i].getBoundingClientRect();
        sheet.style.setProperty("--dx", to.left - from.left + "px");
        sheet.style.setProperty("--dy", to.top - from.top + "px");
        sheet.style.setProperty("--ds", String(to.width / from.width - 1));
      }
    }
    schedule();
  }
  function update() {
    id = 0;
    const y = window.innerHeight * 0.34;
    const current = nodes.findLast((node) => node.getBoundingClientRect().top <= y) ?? nodes[0];
    if (current) setCurrent(Number(current.id.slice(1)));
    if (cover) {
      const phase = reduce.matches ? 0 : clamp(scrollY / cover.offsetHeight);
      if (phase === prior) return;
      prior = phase;
      cover.style.setProperty("--phase", phase.toFixed(4));
      const spread = root.classList.contains("spread");
      root.classList.toggle("dealing", spread && phase < 1);
      const slide = clamp((phase - 0.09) / 0.91);
      root.style.setProperty("--deal", spread ? String(slide * slide * (3 - 2 * slide)) : "0");
    }
  }
  function schedule() {
    if (!id) id = requestAnimationFrame(update);
  }
  const observer = new ResizeObserver(measure);
  if (cover) observer.observe(cover);
  if (rack[0]) observer.observe(rack[0]);
  measure();
  window.addEventListener("scroll", schedule, { passive: true });
  window.addEventListener("resize", measure);
  reduce.addEventListener("change", measure);
  return () => {
    window.removeEventListener("scroll", schedule);
    window.removeEventListener("resize", measure);
    reduce.removeEventListener("change", measure);
    observer.disconnect();
    cancelAnimationFrame(id);
  };
}
async function dataURL(url: string): Promise<string> {
  const response = await fetch(url);
  if (!response.ok) throw Error("Missing print resource");
  const blob = await response.blob();
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(String(reader.result));
    reader.onerror = () => reject(reader.error);
    reader.readAsDataURL(blob);
  });
}
export async function exportPoster(source: SVGSVGElement) {
  const svg = source.cloneNode(true) as SVGSVGElement;
  svg.setAttribute("width", "2400");
  svg.setAttribute("height", "3360");
  const img = svg.querySelector("image");
  const [face, picture] = await Promise.all([
    dataURL(font),
    img ? dataURL(img.getAttribute("href")!) : null,
  ]);
  if (img && picture) img.setAttribute("href", picture);
  const style = document.createElementNS("http://www.w3.org/2000/svg", "style");
  style.textContent =
    "@font-face{font-family:Broad;src:url(" +
    face +
    ') format("woff2");font-weight:100 1000;font-stretch:25% 151%}';
  svg.prepend(style);
  const src = URL.createObjectURL(
    new Blob([new XMLSerializer().serializeToString(svg)], { type: "image/svg+xml;charset=utf-8" }),
  );
  try {
    const im = new Image();
    im.src = src;
    await im.decode();
    const c = document.createElement("canvas");
    c.width = 2400;
    c.height = 3360;
    const ctx = c.getContext("2d");
    if (!ctx) throw Error("Canvas unavailable");
    ctx.drawImage(im, 0, 0);
    const png = await new Promise<Blob>((resolve, reject) =>
      c.toBlob((blob) => (blob ? resolve(blob) : reject(new Error("Encode failed")))),
    );
    const link = document.createElement("a");
    link.href = URL.createObjectURL(png);
    link.download = "broadsheet-poster.png";
    link.click();
    setTimeout(() => URL.revokeObjectURL(link.href), 15000);
    c.width = 0;
  } finally {
    URL.revokeObjectURL(src);
  }
}
