import { inks, type Study } from "./catalog";
import { frame } from "./kit";
import { headlines, characters, reading, paths, variable } from "./headlines";
import { anatomy, cinema, prepare } from "./print";
import { drawing, spatial, particles, data } from "./shapes";

import { cut, optical } from "./sections";
import { journey, verse, matrix } from "./letters";
import { plot, wire } from "./sculpture";
import { field, terrain, modular } from "./fields";
import { atlas } from "./atlas";
export { prepare };
const artists = [
  headlines,
  characters,
  reading,
  paths,
  anatomy,
  variable,
  cinema,
  cinema,
  drawing,
  spatial,
  particles,
  data,
  cut,
  journey,
  verse,
  matrix,
  optical,
  optical,
  plot,
  wire,
  field,
  terrain,
  modular,
  atlas,
];
export function draw(
  canvas: HTMLCanvasElement,
  study: Study,
  progress: number,
  phrase = "",
  palette = -1,
) {
  const c = canvas.getContext("2d")!;
  c.save();
  try {
    artists[study.group](frame(c, study, progress, phrase, palette));
  } finally {
    c.restore();
  }
  if (
    palette >= 0 &&
    (study.group === 6 ||
      study.group === 7 ||
      study.group === 16 ||
      study.group === 17 ||
      study.group === 21)
  ) {
    c.save();
    c.globalCompositeOperation = "color";
    c.globalAlpha = 0.63;
    c.fillStyle = inks(study, palette)[0];
    c.fillRect(0, 0, canvas.width, canvas.height);
    c.restore();
  }
}
