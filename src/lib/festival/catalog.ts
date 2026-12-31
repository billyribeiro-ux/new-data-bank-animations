import ink from "./ink.ts";
import solid from "./solid.ts";
const categories =
  "Wildlife|Birding|Ocean|Botany|Orchards|Food|Landscapes|Travel|Sport|Culture|Technology|Audio|Instruments|Vehicles|Architecture|Interiors|Kitchen & tools|Wearables|Games|Science".split(
    "|",
  );
const inks = `ff532b fff1d5 331829 a91d28 ffba49
b0befe ffee75 1c2165 5947da ff7147
073d39 f9ffd3 002721 00a978 d4fd49
f1dcdc 981232 410927 f74960 ffab75
f7c53c fff8cc 331730 ff6444 137583
192363 e4effb 090e35 4061ee 61def1
d6edbe 066756 112d28 44955e f8a036
8b2441 f3dfb9 290f24 f44e41 ffb754
ff9575 ffe4c6 421f54 cb2556 cfed71
112234 faefe0 050d20 16668b 66f8ce
faedce 0e42bd 102761 5b85ea ec4723
ee574b fdebc7 2f1826 a41339 fdc55b
d4f147 19332c 101e20 4e8b6d ff603a
7737b3 fee3fc 250f45 c782f4 ffb147
e1e0d5 323235 11171d 777c80 fc3c17
ffb4ce 842291 321742 ef3d81 ffee85
1d3525 ffead3 111b19 608542 fe8e47
ffe2b0 652736 32131d ad5534 e68e23
283037 f3eecb 10191f a1acbb ff4329
249ddd ffe7a0 042841 057ab3 f05e2d`
  .split("\n")
  .map((r) => r.split(" ").map((s) => "#" + s));
export const pad = (v: number) => String(v).padStart(2, "0");
export const formats = [
  "Editorial",
  "Brutalist",
  "Romantic",
  "Industrial",
  "Swiss",
  "Poster",
  "Typewriter",
  "Modern",
  "Couture",
  "Sports",
];
export const effects = [
  "Original",
  "Afterimage",
  "Scope",
  "Slit scan",
  "Contact sheet",
  "Sunburst",
  "Duplex",
  "Kaleidoscope",
  "Ribbons",
  "Blink",
  "Half-tone",
  "Zigzag",
  "Orbit",
  "Louvers",
  "Negative",
  "Mirror",
];
export const titles =
  `Premiere|Logline|Inside the story|Scene guide|Colour script|First movement|Opening credits|Overture
Establishing shot|Echo trail|Keyhole|Line by line|Four frames|Sun rays|Two voices|Radial study
Close focus|Time delay|Magnifier|Wave cut|Proof sheet|Exposure|Split plate|Mandala
Big type|Ghost ink|Roundel|Soft type|Grid type|Star type|Double print|Spin type
Turntable|Speed study|Eye line|Distortion|Frame spacing|Light wheel|Split screen|Pinwheel
Horizon|Repetition|Aperture|Scan lines|Mosaic|Daylight|Reflection|Shards
Clean plate|Motion blur|Viewfinder|Signal drift|Film strip|Light leak|Two tone|Prismatic
Final artwork|Replay trail|Pick a scene|Project notes|Your collection|Print room|Story archive|End titles`
    .split("\n")
    .flatMap((x) => x.split("|"));
export const subjects = [ink, solid].flatMap((raw, batch) =>
  raw.split("\n").map((row, i) => {
    const [name, theme, intro, list] = row.split("|"),
      id = i + 100 * batch;
    const marks = list.split(","),
      slug = name
        .normalize("NFD")
        .replace(/[\u0300-\u036f]/g, "")
        .toLowerCase();
    const skin = (i * 7 + Math.floor(i / 10) * 3 + batch * 5) % 10,
      inkId = (i * 11 + Math.floor(i / 10) * 7 + batch * 14) % 20;
    return {
      id,
      i,
      name,
      theme,
      intro,
      marks,
      slug,
      skin,
      inkId,
      category: categories[Math.floor(id / 10)],
      medium: batch ? "3D" : "2D",
      colors: inks[inkId],
    };
  }),
);
export type Site = (typeof subjects)[number];
export const url = (s: Site, n = -1, solo = true) =>
  "/festival/" + s.slug + "/" + (n < 0 ? "" : solo ? "?solo=" + pad(n + 1) : "?chapter=" + (n + 1));
export function plan(s: Site) {
  const acts = [s.name, ...s.marks, "Finale"];
  const chapters = titles.map((title, index) => {
    const a = Math.floor(index / 8),
      b = index % 8,
      word = acts[a];
    const fx =
      a === 0
        ? [0, 1, 5, 4, 6, 3, 10, 2][b]
        : a === 7
          ? [0, 1, 2, 11, 4, 0, 6, 0][b]
          : [
              [0, 1, 2, 3, 4, 5, 6, 7],
              [8, 9, 2, 11, 4, 13, 6, 7],
              [0, 1, 2, 3, 4, 5, 14, 7],
              [0, 1, 2, 11, 12, 5, 6, 7],
              [8, 1, 2, 3, 4, 5, 15, 7],
              [0, 1, 2, 11, 13, 5, 6, 7],
            ][a - 1][b];
    return { title, word, a, b, fx, index, label: word + " · " + title };
  });
  return { acts, chapters };
}
export type Frame = {
  w: number;
  h: number;
  t: number;
  p: number;
  x: number;
  y: number;
  level: number;
  finish?: number;
  site: Site;
};
export type Art = { draw: (f: Frame) => void; dispose: () => void };
export function locate(text: string, medium: string, category: string, style: string) {
  const q = text.trim().toLowerCase();
  return subjects.filter(
    (s) =>
      (!medium || medium === s.medium) &&
      (!category || category === s.category) &&
      (!style || style === formats[s.skin]) &&
      [s.name, s.theme, s.category, s.slug, ...s.marks].join(" ").toLowerCase().includes(q),
  );
}
export function sheet(s: Site, host: string) {
  return plan(s)
    .chapters.map(
      (ch) =>
        [
          s.name,
          s.medium,
          s.theme,
          ch.index + 1,
          ch.word,
          ch.title,
          effects[ch.fx],
          host + url(s, ch.index),
          host + url(s, ch.index, false),
        ].join(",") + "\n",
    )
    .join("");
}
export const heading = "Site,Medium,Theme,Scene,Act,Shot,Effect,Solo,Full\n";
