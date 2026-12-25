// Mixed radix address. Do not reorder published choices.
export const axes = [
  {
    name: "Artwork",
    options:
      "Headlines|Letterpress|Tickets|Newsprint|Initials|Halos|Iridescence|Kites|Pinwheels|Machinery|Plumes|Venetian|Facets|Pendulums|Cloth|Petals|Transit|Orbits|Barcodes|Liquid".split(
        "|",
      ),
  },
  {
    name: "Motion",
    options:
      "Tide|Skate|Shuttle|Magnet|Spring|Spin|Elevator|Spiral|Ripple|Hinge|Fan|Eclipse|Punch|Scatter|Ribbon|Twist|Cascade|Orbit|Sail|Helix".split(
        "|",
      ),
  },
  {
    name: "Layout",
    options:
      "Lattice|Sun|Arcade|Wings|Spine|Marquee|Vortex|Ribbon|Vault|Cloud|Rays|Crescent|Steps|Bridge".split(
        "|",
      ),
  },
  {
    name: "Sequence",
    options: "Relay|Mirror|Switch|Shuffle|Split|Triplet|Weave|March|Undulate|Spokes".split("|"),
  },
  { name: "Projection", options: "Plane|Drum|Lens|Turntable".split("|") },
];
export const total = axes.reduce((p, v) => p * v.options.length, 1);
export const wrap = (x: number, max = total) => ((x % max) + max) % max;
export function parts(id: number) {
  const values = [];
  for (let i = axes.length - 1; i >= 0; i--) {
    const size = axes[i].options.length;
    values[i] = id % size;
    id = Math.floor(id / size);
  }
  return values;
}
export function compose(values: number[]) {
  return axes.reduce((n, axis, i) => n * axis.options.length + values[i], 0);
}
export const names = (id: number) => parts(id).map((v, i) => axes[i].options[v]);
export const serial = (id: number) => String(id + 1).padStart(6, "0");
export const palettes = [
  ["#fc522c", "#171616", "#fff4d8"],
  ["#1422ac", "#faf4e8", "#ff7553"],
  ["#e2e6d6", "#101d12", "#df4526"],
  ["#f4bdce", "#2e1840", "#fe5323"],
  ["#162c2c", "#d5fd6c", "#ffbdb6"],
  ["#faf3dd", "#241c19", "#157461"],
  ["#242324", "#e5ebfe", "#ff5030"],
  ["#fad54c", "#241525", "#cc2649"],
  ["#5c1530", "#fbd4af", "#ec7965"],
  ["#c9ceff", "#272054", "#f95a2c"],
  ["#b2edce", "#0e4039", "#6353df"],
  ["#242332", "#ffe064", "#e788f0"],
  ["#db3e31", "#fff3cf", "#201922"],
  ["#ebe8d8", "#26221c", "#314bff"],
  ["#194069", "#bde9fb", "#ffa155"],
  ["#121212", "#f4f0e5", "#a6f342"],
  ["#e8f2ff", "#101225", "#df4133"],
  ["#feab51", "#332524", "#fbefd5"],
  ["#402666", "#e4d6f9", "#8bfbc6"],
  ["#f7edde", "#3e321a", "#ef631a"],
];
export function visualLink(id: number, word: string, palette: number) {
  return (
    "/motion/composer/?" +
    new URLSearchParams({ id: String(id + 1), word, palette: String(palette) }).toString()
  );
}
