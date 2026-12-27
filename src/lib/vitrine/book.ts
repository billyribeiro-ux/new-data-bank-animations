import { worlds, options, two } from "./catalog";
export function copy(r: number, d: number) {
  const room = worlds[r],
    work = room.works[d];
  return [
    room.subject + " from " + work.title + ". Scroll to turn the piece.",
    room.intro,
    work.family + " / " + two(work.v + 1) + ". Move the pointer to tilt the view.",
    ...room.hints,
    "A single hue runs from the dark edge to the brightest plane.",
    "Change the proportions and watch the silhouette.",
    "A wash of reflected colour settles on the studio wall.",
    "A scatter of fine marks describes the depth of the air.",
    "Look closely at the line between light and shadow.",
    "A glint moves around the rim as the lamp turns.",
    "Watch the faces move past one another.",
    "The opening angle changes the first reflection.",
    "A closer lens brings the outer contour into focus.",
    "A second metal picks out the edge of the form.",
    "The piece leans towards the light.",
    "A soft shadow holds the object just above the table.",
    "The centre drifts as the camera circles the piece.",
    "A glossy finish makes the highlight narrower.",
    "The outer ellipses describe the space around the work.",
    "Small points of light catch on the background.",
    "A different cut changes the rhythm of the facets.",
    "The brightest edge turns slowly through the polish.",
    "Follow the oval of the mount around the silhouette.",
    "A second beam falls across the studio wall.",
    "Study the passage of light at a different speed.",
    "Move closer to the surface.",
    "Tilt the piece into the light.",
    "Hold the piece at a single instant.",
    "Choose the first frame of the triptych.",
    "Set a second frame to catch the turn.",
    "Find the closing reflection.",
    "Three moments from the same piece.",
    "A record of the collection and its maker.",
    "Keep the sequence of shots together.",
    "Study the transition between two views.",
    "Follow the same finish through the collection.",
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
  return i >= 6 && i < 26 ? options[i - 6][a[i - 6]] : room.labels[i];
}
