import * as w from "../wildlight/catalog";
import * as v from "../vitrine/catalog";
import * as wb from "../wildlight/book";
import * as vb from "../vitrine/book";
import { paint as land } from "../wildlight/render";
import { paint as jewel } from "../vitrine/render";
import { shot as field } from "../wildlight/motion";
import { shot as piece } from "../vitrine/motion";
export const volumes = {
  wildlight: { ...w, ...wb, paint: land, shot: field },
  vitrine: { ...v, ...vb, paint: jewel, shot: piece },
};
export type Volume = keyof typeof volumes;
export const two = (n: number) => String(n).padStart(2, "0");
export function film(volume: Volume, n: number) {
  const lib = volumes[volume],
    { r, d, id } = lib.folio(n),
    site = lib.edition(r, id);
  const { work, room, a } = site;
  return {
    volume,
    n,
    r,
    d,
    id,
    labels: room.labels,
    title: work.title,
    room: room.name,
    story: lib.copy(r, d),
    headlines: room.labels.map((_, i) => lib.headline(r, d, a, i)),
    ids: room.labels.map((_, i) => lib.shot(r, id, i)),
    seed: work.v,
    paint: lib.paint,
  };
}
export type Film = ReturnType<typeof film>;
export function paper(volume: Volume, r: number, d: number, chapter: number) {
  const [head, foot] = volumes[volume].template(r, d, chapter - 1);
  return (
    head +
    "F@folio@ / Take @take@" +
    foot
      .replace(
        "<body>",
        '<body style="margin:0;background:#121312" data-volume="' +
          volume +
          '" data-folio="@folio@" data-take="@take@" data-chapter="' +
          chapter +
          '"><template>',
      )
      .replace("</body>", "</template></body>")
  );
}
export function print(template: string, n: number, take: number) {
  return template.replaceAll("@folio@", String(n)).replaceAll("@take@", String(take));
}
