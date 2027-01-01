export const features = [
  [
    "breakwater",
    "Breakwater",
    "Animated woodcut",
    ["The shore", "Editions", "The cut", "Print room"],
    ["shore", "prints", "carve", "workshop"],
  ],
  [
    "atlas",
    "Atlas of the Sun",
    "Mechanical astronomy",
    ["The instrument", "The Sun", "Mercury", "Earth", "Saturn", "Colophon"],
  ],
  [
    "axis",
    "Axis",
    "Variable typography",
    ["Cover", "Weight", "Slant", "Glyphs", "Designer", "Credits"],
  ],
].map(([slug, name, discipline, labels, anchors]) => {
  const route = "/lens/" + slug + "/";
  return {
    slug,
    name,
    discipline,
    route,
    source: "src/routes/lens/" + slug + "/+page.svelte",
    sections: labels.map((name, i) => ({
      name,
      position: i + 1,
      anchor: anchors?.[i],
      url: route + (anchors ? "#" + anchors[i] : "?chapter=" + (i + 1)),
    })),
  };
});
