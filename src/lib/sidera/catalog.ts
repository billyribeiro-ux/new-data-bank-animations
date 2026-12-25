const list = (v: string) => v.split("|");
export const labels = list(
  "Approach|Flight plan|Star chart|Stellar light|World class|Surface|Horizon|Rotation|Ring system|Moon transit|Debris field|Orbit plane|Tracking|Magnification|Exposure|Time lapse|Spectrum|Survey frame|Observation|Call sign|Flight record|Observatory print|Mission export|Return",
);
export const families = list(
  "Belt giant|Jet stream|Silk bands|Cyclone|Salt pans|Dune sea|Iron dunes|Wind scar|Basalt|Ember core|Lava vents|Fire web|Ice sheet|Glacier|Frost line|Ice shelf|Cloud sea|Atoll|Archipelago|Deep ocean|Jasper|Marble|Opaline|Agate",
);
export const traits = list(
  "Dark belts pass beneath a pale veil.|A fast jet draws out a narrow ribbon.|Watch fine stripes divide and rejoin.|Look for a bend in the cloud deck.|Pale flats break up the highlands.|Dust pools in the lee of each ridge.|Iron-rich sand darkens the troughs.|A long scar cuts through the plains.|Black rock frames the brighter seams.|A thin crust reveals the heat below.|Bright vents follow the longest faults.|Glowing fractures outline the plates.|Watch for hairline seams in the ice.|Long flows carve parallel channels.|The bright edge separates frost from stone.|Look where the exposed bed meets the shelf.|Cloud shadows trail across open water.|A pale reef marks the boundary of a basin.|Follow a chain of scattered islands.|Watch the sun glint along the ocean edge.|Bands of stone trace a buried fold.|Branching veins split the pale ground.|Thin layers shift from light to dark.|A concentric pattern wraps the core.",
);
const roots = list(
  "Vor|Isk|Oph|Hel|Ori|Kav|Eld|Tav|Acr|Nox|Zeph|Rod|Tir|Kry|Bri|Syn|Lyr|Ast|Mor|Ald|Eos|Orr|Jun|Vex",
);
export const works = families.flatMap((family, kind) =>
  list("a|en|is|um|eo|ara|ion|us|eth|ora").map((suffix, variant) => {
    const name = roots[kind] + suffix;
    return { name, slug: name.toLowerCase(), kind, family, variant };
  }),
);
export const two = (i: number) => String(i).padStart(2, "0");
export const stars = list(
  "Saffron f5a462 92361e fff0c3|Azure 68baff 23469e c6fff4|Alpine 87dfdb 0f6772 fbfde7|Oxblood e35641 632035 ffce81|Halogen e1d1fe 6141b0 f6ecfa|Rose fd968b 9c2e64 fff6da|Aurora 61efbf 095675 ffe687|Tungsten fdc17e 74504c f9efd7|Quartz c8c6ba 494450 fffffa|Lilac b698ff 453286 ffd1f6|Dusk e0977d 373365 f8e3b3|Neon 7ea8ff 3e1d97 fd9dea|Ivory fcecd1 835f40 fefdec|Copper ee8141 773829 ffdc8c|Lichen c8df80 2f6151 fcf4c7|Cerulean 6eb6db 1b3656 faf6dc|Crimson fe5f5e 701725 ffc6b2|Dawn f39bbe 713f85 ffe6e0|Mint 83fbdb 235e6c b8fbff|Spectral 80e4ff 3141aa f4b3fc",
).map((s) => {
  const [name, glow, base, high] = s.split(" ");
  return { name, glow: "#" + glow, base: "#" + base, high: "#" + high };
});
export const belts = list("Ribbon|Gap|Echo|Braid").flatMap((s) =>
  Array.from({ length: 8 }, (_, j) => s + " " + (j + 1)),
);
export const moons = list("Tarn|Ilo|Vega|Cairn|Syl|Delta").flatMap((name) =>
  Array.from({ length: 9 }, (_, j) => name + " " + (j + 1)),
);
export const sectors = list(
  "Zenith|Umbra|Cradle|Crux|Lyre|Warden|Needle|Glyph|Vela|Hunter|Beacon|Anchor|Vault|Lantern|Wing|Dagger|Arc|Spear|Veil|Apex",
);
export const briefs = list("Scout|Monitor|Map|Record|Compare|Revisit").flatMap((task, j) =>
  list(
    "Frame the sunrise|Study the shadow line|Trace the outer ring|Follow the moon|Watch the cloud edge|Isolate a ridge|Find the far limb|Look for a gap|Track a rotation|Capture a wide view",
  ).map((cue, k) => ({
    name: task + " " + two(k + 1),
    cue: cue + ".",
    crew: ["Dawn", "Orbit", "Lander", "Halo", "Wisp", "Relay"][j],
    window: 10 + j * 10 + k,
  })),
);
export const sequence = (n: number, label: string) =>
  Array.from({ length: n }, (_, i) => label + " " + (i + 1));
export const options = [
  stars.map((x) => x.name),
  Array.from({ length: 20 }, (_, i) => i * 4 - 38 + "°"),
  sectors,
  sequence(20, "Belt"),
  belts,
  moons,
  briefs.map((x) => x.name),
];
export const keys = ["star", "axis", "sector", "dust", "rings", "moon", "flight"];
export const perWork = options.reduce((n, a) => n * a.length, 1),
  pages = perWork * works.length;
export function address(id: number) {
  const out: number[] = [];
  for (let i = options.length - 1; i >= 0; i--) {
    out[i] = id % options[i].length;
    id = Math.floor(id / options[i].length);
  }
  return out;
}
export const index = (d: number, v: number[]) =>
  v.reduce((id, n, i) => id * options[i].length + n, d);
export const sample = (d: number) =>
  index(d, [
    (d * 11 + Math.floor(d / 10)) % 20,
    (d * 7 + 12) % 20,
    (d * 13) % 20,
    (d * 17) % 20,
    (d * 11 + 5) % 32,
    (d * 19 + 13) % 54,
    (d * 23) % 60,
  ]);
export function edition(id: number) {
  const work = works[Math.floor(id / perWork)],
    [star, axis, sector, dust, rings, moon, flight] = address(id),
    brief = briefs[flight],
    day = 8 + work.kind + axis + work.variant;
  return {
    id,
    work,
    star,
    axis,
    sector,
    dust,
    rings,
    moon,
    flight,
    day,
    brief,
    title: work.name + " · " + sectors[sector] + " · " + (id + 1),
  };
}
export type Site = ReturnType<typeof edition>;
export function link(id: number, s?: number) {
  const v = address(id);
  return (
    "/sidera/" +
    works[Math.floor(id / perWork)].slug +
    "/?" +
    keys.map((k, i) => k + "=" + v[i]).join("&") +
    (s === undefined ? "" : "&section=" + (s + 1))
  );
}
export function read(d: number, q: URLSearchParams) {
  const fallback = address(sample(d));
  return index(
    d,
    keys.map((key, i) => {
      const v = Number(q.get(key));
      return q.has(key) && Number.isInteger(v) && v >= 0 && v < options[i].length ? v : fallback[i];
    }),
  );
}
