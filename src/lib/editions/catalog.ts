export type Subject = {
  name: string;
  slug: string;
  label: string;
  note: string;
  control: string;
  detail: string;
  caption: string;
};
export function parse(raw: string): Subject[] {
  return raw.split("\n").map((row) => {
    const [name, label, note, control, detail, caption] = row.split("|");
    return { name, slug: name.toLowerCase(), label, note, control, detail, caption };
  });
}
export type Collection = {
  key: string;
  title: string;
  tag: string;
  description: string;
  subjects: Subject[];
};
export const palettes = `Persimmon|fff1cd|ffb17c|ed634a|8e3652|281e3b
Petrol|fff1bf|70ccc1|187f8b|184765|09263a
Saffron|fff4cc|ffcd60|ed8526|85403a|311e32
Orchid|ffe3cc|ff9dbe|c067bd|663e9a|241941
Juniper|f8edcd|bcd293|648f64|23594e|102f37
Ultramarine|fffad7|a8ddec|5891e5|3046b8|131f51
Lacquer|fff0df|f7a294|e42832|761e31|280f21
Umber|fff0cf|dab884|ac6c42|5c3830|231e20
Platinum|f5f2e9|cad7d8|8299a7|46526a|181d30
Citron|f4ffca|def44e|54bb90|176977|123049`
  .split("\n")
  .map((row) => {
    const [name, ...colors] = row.split("|");
    return { name, colors: colors.map((c) => "#" + c) };
  });
export const types = [
  "Editorial",
  "Condensed",
  "Monument",
  "Italic",
  "Ledger",
  "Outline",
  "Modern",
  "Stencil",
  "Display",
  "Stack",
];
export const motions = [
  "Iris",
  "Roll",
  "Curtain",
  "Slats",
  "Diamond",
  "Split",
  "Wipe",
  "Louvre",
  "Shutter",
  "Sweep",
];
export const tours = [
  "Compass",
  "Return",
  "Drift",
  "Roam",
  "Crossing",
  "Detour",
  "North",
  "West",
  "Spiral",
  "Relay",
];
export const pad = (n: number, len = 2) => String(n).padStart(len, "0");
export const total = 120000,
  perLead = 10000,
  sections = 48;
export function decode(c: Collection, slug: string) {
  const m = /^([a-z]+)-(\d{4})$/.exec(slug);
  if (!m) return;
  const i = c.subjects.findIndex((s) => s.slug === m[1]);
  return i < 0 ? undefined : i * perLead + Number(m[2]);
}
export function entry(c: Collection, id: number) {
  if (!Number.isInteger(id) || id < 0 || id >= total) throw RangeError("Unknown edition");
  const lead = Math.floor(id / perLead),
    subject = c.subjects[lead],
    tour = Math.floor(id / 1000) % 10,
    ink = Math.floor(id / 100) % 10,
    font = Math.floor(id / 10) % 10,
    motion = id % 10;
  return {
    id,
    lead,
    subject,
    tour,
    ink,
    font,
    motion,
    palette: palettes[ink],
    slug: subject.slug + "-" + pad(id % perLead, 4),
    collection: c.key,
    seed: ((id + 1) * 0.6180339887498949) % 1,
  };
}
export type Entry = ReturnType<typeof entry>;
export function route(c: Collection, id: number) {
  const e = entry(c, id);
  const remaining = Array.from({ length: 11 }, (_, i) => (e.lead + i + 1) % 12);
  // Keep the cover first. Interleave the remaining stops with a reproducible order per edition.
  let rank = ((id % 10000) * 3931 + e.tour * 270001) % 39916800;
  const order = [e.lead];
  while (remaining.length) {
    const n = remaining.length;
    order.push(remaining.splice(rank % n, 1)[0]);
    rank = Math.floor(rank / n);
  }
  const chapters = order.flatMap((world, stop) => {
    const s = c.subjects[world];
    return [s.name, s.label, s.control, s.caption].map((title, beat) => ({
      world,
      stop,
      beat,
      title,
      index: stop * 4 + beat,
    }));
  });
  return { ...e, order, chapters };
}
export type Route = ReturnType<typeof route>;
export const link = (e: Entry, part = -1, solo = true) =>
  "/" +
  e.collection +
  "/" +
  e.slug +
  "/" +
  (part < 0 ? "" : solo ? "?solo=" + pad(part + 1) : "?chapter=" + (part + 1));
export function filter(
  c: Collection,
  lead: number,
  ink: number,
  tour: number,
  font: number,
  motion: number,
  q: string,
  saved: number[] | null,
) {
  const text = q.toLowerCase().trim(),
    exact = decode(c, text);
  const allowed = c.subjects.map((s) =>
    [s.name, s.label, s.control, s.caption].join(" ").toLowerCase().includes(text),
  );
  const out: number[] = [];
  function add(i: number) {
    if (!Number.isInteger(i) || i < 0 || i >= total) return;
    const l = Math.floor(i / perLead);
    if (
      (lead < 0 || lead === l) &&
      (ink < 0 || ink === Math.floor(i / 100) % 10) &&
      (font < 0 || font === Math.floor(i / 10) % 10) &&
      (tour < 0 || tour === Math.floor(i / 1000) % 10) &&
      (motion < 0 || motion === i % 10) &&
      (exact === undefined ? allowed[l] : i === exact)
    )
      out.push(i);
  }
  if (saved) saved.forEach(add);
  else if (exact !== undefined) add(exact);
  else
    for (let i = 0; i < total; i++) {
      // Interleave all twelve covers on every complete page.
      const row = Math.floor(i / 12),
        col = i % 12;
      add(col * perLead + ((row * 3911 + col * 1731) % perLead));
    }
  return out;
}
export type Sample = {
  world: number;
  card?: boolean;
  position: number;
  time: number;
  level: number;
  pan: number;
  tilt: number;
  entry: Entry;
};
export type Renderer = {
  draw: (w: number, h: number, sample: Sample) => void;
  dispose: () => void;
};
export type Factory = (canvas: HTMLCanvasElement) => Promise<Renderer>;
export const csvHeader = "Edition,Section,Subject,Title,Solo,Full\n";
export function csv(c: Collection, s: Route, origin: string) {
  const base = origin + link(s);
  return s.chapters
    .map(
      (x) =>
        [
          s.slug,
          x.index + 1,
          c.subjects[x.world].name,
          '"' + x.title.replaceAll('"', '""') + '"',
          base + "?solo=" + pad(x.index + 1),
          base + "?chapter=" + (x.index + 1),
        ].join(",") + "\n",
    )
    .join("");
}
export function save(name: string, value: Blob | string, type = "application/json") {
  const a = document.createElement("a");
  a.download = name;
  a.href = URL.createObjectURL(typeof value === "string" ? new Blob([value], { type }) : value);
  a.click();
  setTimeout(() => URL.revokeObjectURL(a.href), 5000);
}
