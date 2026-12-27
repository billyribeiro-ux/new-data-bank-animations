import { editions, address } from "./catalog";
import * as atlas from "./atlas/books";
import * as cinema from "./cinema/catalog";
import * as relief from "./relief/catalog";
import * as pleat from "./pleat/collection";
import * as line from "./line/atlas";
import * as prism from "./prism/catalog";
import * as hadal from "./hadal/catalog";
import * as sidera from "./sidera/catalog";
import * as florica from "./florica/catalog";
import * as motif from "./motif/catalog";
import * as wild from "./wildlight/catalog";
import * as jewel from "./vitrine/catalog";
import * as race from "./overdrive/catalog";
import * as town from "./cutaway/catalog";
import * as night from "./nocturne/catalog";
import * as bill from "./playbill/catalog";
import * as after from "./afterlight/catalog";
const originalBanks = [
  { name: "Pleat", key: "pleat", count: pleat.pages, size: pleat.chapters.length },
  { name: "Relief", key: "relief", count: relief.pages, size: relief.chapterNames.length },
  { name: "Kinoscope", key: "cinema", count: cinema.pages, size: cinema.chapters.length },
  { name: "Atlas", key: "atlas", count: atlas.catalog.length, size: atlas.size },
  { name: "Originals", key: "original", count: editions.length, size: 0 },
  { name: "Nightline", key: "line", count: line.pages, size: line.labels.length },
  { name: "Prism", key: "prism", count: prism.pages, size: prism.labels.length },
  { name: "Hadal", key: "hadal", count: hadal.pages, size: hadal.labels.length },
  { name: "Sidera", key: "sidera", count: sidera.pages, size: sidera.labels.length },
  { name: "Florica", key: "florica", count: florica.pages, size: florica.labels.length },
  ...motif.rooms.map(({ name, key, labels }) => ({
    name,
    key,
    count: motif.pages,
    size: labels.length,
  })),
].map((b) => ({
  ...b,
  sections:
    b.size && b.count > Number.MAX_SAFE_INTEGER / b.size
      ? BigInt(b.count) * BigInt(b.size)
      : b.size
        ? b.count * b.size
        : editions.reduce((a, e) => a + e.chapters.length, 0),
}));
export const banks = [
  ...originalBanks,
  ...after.worlds.map((w) => ({
    key: w.key,
    name: w.name,
    count: after.pages,
    size: w.labels.length,
    sections: after.pages * BigInt(w.labels.length),
  })),
  ...[bill, night, town, race, jewel, wild].flatMap((lib) =>
    lib.worlds.map((w) => ({
      key: w.key,
      name: w.name,
      count: lib.pages,
      size: w.labels.length,
      sections: lib.pages * BigInt(w.labels.length),
    })),
  ),
];
export const total = banks.reduce((a, b) => a + BigInt(b.sections), 0n);
export function source(
  bank: number,
  value: number | bigint,
): { url: string; title: string; labels: readonly string[] } {
  if (
    !banks[bank] ||
    (typeof value !== "bigint" && !Number.isSafeInteger(value)) ||
    value < 0 ||
    value >= banks[bank].count
  )
    throw RangeError("Unknown edition");
  const lib = wild.worlds.some((w) => w.key === banks[bank].key)
    ? wild
    : jewel.worlds.some((w) => w.key === banks[bank].key)
      ? jewel
      : race.worlds.some((w) => w.key === banks[bank].key)
        ? race
        : town.worlds.some((w) => w.key === banks[bank].key)
          ? town
          : night.worlds.some((w) => w.key === banks[bank].key)
            ? night
            : bill;
  const event = lib.worlds.findIndex((w) => w.key === banks[bank].key);
  if (event >= 0) {
    const id = BigInt(value);
    return {
      url: lib.link(event, id),
      title: lib.edition(event, id).title,
      labels: lib.worlds[event].labels,
    };
  }
  const j = after.worlds.findIndex((w) => w.key === banks[bank].key);
  if (j >= 0) {
    const id = BigInt(value);
    return {
      url: after.link(j, id),
      title: after.edition(j, id).title,
      labels: after.worlds[j].labels,
    };
  }
  const id = Number(value);
  const r = motif.rooms.findIndex((room) => room.key === banks[bank].key);
  if (r >= 0)
    return {
      url: motif.link(r, id),
      title: motif.edition(r, id).title,
      labels: motif.rooms[r].labels,
    };
  switch (bank) {
    case 0:
      return { url: pleat.link(id), title: pleat.edition(id).title, labels: pleat.chapters };
    case 1:
      return { url: relief.link(id), title: relief.edition(id).title, labels: relief.chapterNames };
    case 2:
      return { url: cinema.link(id), title: cinema.select(id).title, labels: cinema.chapters };
    case 3: {
      const b = atlas.catalog[id];
      return { url: atlas.address(b), title: b.title, labels: atlas.labels(b) };
    }
    case 5:
      return { url: line.link(id), title: line.edition(id).title, labels: line.labels };
    case 6:
      return { url: prism.link(id), title: prism.edition(id).title, labels: prism.labels };
    case 7:
      return { url: hadal.link(id), title: hadal.edition(id).title, labels: hadal.labels };
    case 8:
      return { url: sidera.link(id), title: sidera.edition(id).title, labels: sidera.labels };
    case 9:
      return { url: florica.link(id), title: florica.edition(id).title, labels: florica.labels };
    default: {
      const e = editions[id];
      return { url: address(e), title: e.name, labels: e.chapters };
    }
  }
}
export function entry(bank: number, id: number | bigint, s: number) {
  return sectionFor(source(bank, id), bank, id, s);
}
export function sectionFor(
  e: ReturnType<typeof source>,
  bank: number,
  id: number | bigint,
  s: number,
) {
  if (!Number.isInteger(s) || !e.labels[s]) throw RangeError("Unknown section");
  return {
    bank,
    id: typeof banks[bank].count === "bigint" ? String(id) : Number(id),
    s,
    edition: e.title,
    name: e.labels[s],
    key: [bank, id, s].join("-"),
    url: e.url + (e.url.includes("?") ? "&" : "?") + "section=" + (s + 1),
  };
}
export type Entry = ReturnType<typeof entry>;
export function parse(text: string): Entry[] {
  const result: Entry[] = [];
  for (const key of text.split(",").slice(0, 64)) {
    if (!/^\d{1,2}-\d{1,31}-\d{1,2}$/.test(key)) continue;
    const [b, raw, chapter] = key.split("-"),
      bank = Number(b),
      s = Number(chapter),
      id = BigInt(raw);
    if (!banks[bank] || id >= banks[bank].count || s >= source(bank, id).labels.length) continue;
    result.push(entry(bank, id, s));
  }
  return result;
}
