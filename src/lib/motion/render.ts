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
import { studioGroup } from "./studio";
import { rig } from "./motionRig";
import { bill, puppet, essays, roundType, layers } from "./press";
import { album, merchandise } from "./goods";
import { bloom, strings, crystal, planets, gears } from "./machine";
import { blocks, birds, gauges, market, exchange } from "./instruments";
const studios = [
  bill,
  puppet,
  essays,
  roundType,
  layers,
  album,
  album,
  merchandise,
  merchandise,
  merchandise,
  bloom,
  strings,
  crystal,
  planets,
  gears,
  blocks,
  birds,
  gauges,
  market,
  exchange,
];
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
  photos?: HTMLImageElement[],
) {
  const c = canvas.getContext("2d")!;
  c.save();
  try {
    const f = frame(c, study, progress, phrase, palette, photos);
    if (study.group >= studioGroup) studios[study.group - studioGroup](rig(f));
    else artists[study.group](f);
  } finally {
    c.restore();
  }
  if (
    palette >= 0 &&
    (study.group === 6 ||
      study.group === 7 ||
      study.group === 16 ||
      study.group === 17 ||
      study.group === 21 ||
      study.group === 29 ||
      study.group === 30)
  ) {
    c.save();
    c.globalCompositeOperation = "color";
    c.globalAlpha = 0.63;
    c.fillStyle = inks(study, palette)[0];
    c.fillRect(0, 0, canvas.width, canvas.height);
    c.restore();
  }
}
