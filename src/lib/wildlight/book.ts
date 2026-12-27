import { worlds, options, two } from "./catalog";
export function copy(r: number, d: number) {
  const room = worlds[r],
    work = room.works[d];
  return [
    room.subject + " from " + work.title + ". Scroll to cross the landscape.",
    room.intro,
    work.family + " / " + two(work.v + 1) + ". Move the pointer to pan the view.",
    ...room.hints,
    "The palette carries from the distant sky to the nearest ridge.",
    "The highest contour breaks against the sky.",
    "Warm and cool bands meet at the horizon.",
    "Small variations roughen the silhouette.",
    "Follow the overlapping layers into the distance.",
    "The sun moves across the frame.",
    "Watch the air carry the smallest details.",
    "The first cloud bank changes position.",
    "The view closes around the horizon.",
    "The disc expands behind the haze.",
    "One edge climbs more steeply than the other.",
    "The furthest slopes fade first.",
    "The camera follows the valley floor.",
    "Distance turns dark rock into a wash of colour.",
    "Thin clouds stretch above the land.",
    "A gust scatters the foreground.",
    "Trace the broken edge of a hill.",
    "A faint halo surrounds the sun.",
    "The flock changes formation.",
    "A front moves in from the west.",
    "A survey mark floats above the horizon.",
    "A second arc sweeps around the disc.",
    "Study the passage of light at a different speed.",
    "Move closer to the valley.",
    "Pan across the horizon.",
    "Hold the piece at a single instant.",
    "Choose the first frame of the triptych.",
    "Set a second frame to catch the turn.",
    "Find the closing reflection.",
    "Three moments from the same passage.",
    "A record of the collection and its maker.",
    "Keep the sequence of shots together.",
    "Study the transition between two views.",
    "Follow the same trail through the collection.",
    "Look for the same colour in a different form.",
    "Return to the collection to choose another edition.",
  ];
}
export function template(r: number, d: number, s = -1) {
  const room = worlds[r],
    work = room.works[d],
    story = copy(r, d);
  const chapters = room.labels
    .map((name, i) =>
      s >= 0 && i !== s
        ? ""
        : '<section id="s' + (i + 1) + '"><h2>' + name + "</h2><p>" + story[i] + "</p></section>",
    )
    .join("");
  return [
    '<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>' +
      room.name +
      " / " +
      work.title +
      " / ",
    '</title><script defer src="player.js"></script></head><body><main>' +
      chapters +
      "</main></body></html>",
  ] as const;
}
export function headline(r: number, d: number, a: number[], i: number) {
  const room = worlds[r],
    work = room.works[d];
  if (i < 3) return [room.name, work.title, work.family][i];
  return i >= 6 && i < 28 ? options[i - 6][a[i - 6]] : room.labels[i];
}
